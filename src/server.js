/**
 * PrepForge — MVP backend server (node:http, zero dependencies).
 *
 * Implements the five MVP endpoints from
 * 07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md §5:
 *   POST   /api/diagnostic/start
 *   GET    /api/diagnostic/session
 *   POST   /api/diagnostic/respond
 *   POST   /api/diagnostic/complete
 *   GET    /api/profile/:sessionId
 *   DELETE /api/profile/:sessionId      (D-03 privacy affordance)
 *   GET    /api/health
 *
 * Storage defaults to the in-memory store, so the server runs with no
 * credentials. Swap in a PostgreSQL-backed store once an instance is
 * provisioned (D-01) — see src/db/store.js for the required interface.
 *
 * Run: PORT=3000 node src/server.js
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { createStore } from "./db/store.js";
import {
  ApiError,
  ANON_COOKIE,
  TOKEN_TTL_DAYS,
  createRateLimiter,
  startSession,
  resumeSession,
  submitResponse,
  completeSession,
  getProfile,
  deleteProfile,
} from "./services/diagnostic.js";
import { sha256Hex } from "./lib/ids.js";

const MAX_BODY_BYTES = 8 * 1024;

/** Allowlisted static assets only — no directory traversal, no source maps. */
const STATIC_ROUTES = Object.freeze({
  "/": { file: "src/web/app.html", type: "text/html; charset=utf-8" },
  "/index.html": { file: "src/web/app.html", type: "text/html; charset=utf-8" },
  "/app.js": { file: "src/web/app.js", type: "text/javascript; charset=utf-8" },
  "/prototype": { file: "06_UX/prototype.html", type: "text/html; charset=utf-8" },
});

export function createApp({ store = createStore(), rateLimits = {} } = {}) {
  const limitStart = rateLimits.start ?? createRateLimiter({ windowMs: 3600000, max: 20 });
  const limitWrite = rateLimits.write ?? createRateLimiter({ windowMs: 60000, max: 120 });

  const json = (res, status, body, headers = {}) => {
    const payload = JSON.stringify(body);
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "content-length": Buffer.byteLength(payload),
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...headers,
    });
    res.end(payload);
  };

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on("data", (chunk) => {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) {
          reject(new ApiError(413, "payload_too_large", "Request body too large"));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        if (!raw) return resolve({});
        try {
          const parsed = JSON.parse(raw);
          if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
            return reject(new ApiError(400, "invalid_body", "Body must be a JSON object"));
          }
          resolve(parsed);
        } catch {
          reject(new ApiError(400, "invalid_json", "Body is not valid JSON"));
        }
      });
      req.on("error", reject);
    });

  const cookieValue = (req, name) => {
    const header = req.headers.cookie ?? "";
    for (const part of header.split(";")) {
      const [k, ...rest] = part.trim().split("=");
      if (k === name) return decodeURIComponent(rest.join("="));
    }
    return null;
  };

  const anonCookie = (req, token) => {
    // `Secure` is set whenever the request reached us over TLS (directly or
    // via a proxy), and omitted for plain-HTTP local development so the
    // cookie is not silently dropped.
    const proto = (req.headers["x-forwarded-proto"] ?? "").split(",")[0].trim();
    const secure = req.socket.encrypted === true || proto === "https";
    return (
      `${ANON_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; ` +
      `Max-Age=${TOKEN_TTL_DAYS * 86400}${secure ? "; Secure" : ""}`
    );
  };

  const clientKey = (req) => {
    const token = cookieValue(req, ANON_COOKIE);
    if (token) return `t:${sha256Hex(token).slice(0, 16)}`;
    const fwd = (req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
    return `ip:${fwd || req.socket.remoteAddress || "unknown"}`;
  };

  return async function handler(req, res) {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;

    try {
      // API-backed client (Stage 2). The UX contract reference stays available
      // unchanged at /prototype for Agent 06 review.
      if (req.method === "GET" && STATIC_ROUTES[path]) {
        const file = await readFile(
          fileURLToPath(new URL(`../${STATIC_ROUTES[path].file}`, import.meta.url))
        );
        res.writeHead(200, {
          "content-type": STATIC_ROUTES[path].type,
          "cache-control": "no-store",
        });
        return res.end(file);
      }

      if (req.method === "GET" && path === "/api/health") {
        return json(res, 200, {
          status: "ok",
          storage: store.kind,
          model_version: "engine-v1",
          scoring: "deterministic",
        });
      }

      if (path === "/api/diagnostic/start") {
        if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
        if (!limitStart(clientKey(req))) throw new ApiError(429, "rate_limited", "Too many attempts");
        const body = await readBody(req);
        const result = startSession(store, body);
        const { token, ...rest } = result;
        return json(res, 201, rest, { "set-cookie": anonCookie(req, token) });
      }

      if (path === "/api/diagnostic/session") {
        if (req.method !== "GET") return json(res, 405, { error: "method_not_allowed" });
        const result = resumeSession(store, cookieValue(req, ANON_COOKIE));
        return json(res, 200, result.session ?? { status: "none" });
      }

      if (path === "/api/diagnostic/respond") {
        if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
        if (!limitWrite(clientKey(req))) throw new ApiError(429, "rate_limited", "Too many requests");
        const body = await readBody(req);
        return json(res, 200, submitResponse(store, cookieValue(req, ANON_COOKIE), body));
      }

      if (path === "/api/diagnostic/complete") {
        if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
        if (!limitWrite(clientKey(req))) throw new ApiError(429, "rate_limited", "Too many requests");
        const body = await readBody(req);
        return json(res, 200, completeSession(store, cookieValue(req, ANON_COOKIE), body));
      }

      const profileMatch = path.match(/^\/api\/profile\/([^/]+)$/);
      if (profileMatch) {
        const token = cookieValue(req, ANON_COOKIE);
        if (req.method === "GET") return json(res, 200, getProfile(store, token, profileMatch[1]));
        if (req.method === "DELETE") {
          if (!limitWrite(clientKey(req))) throw new ApiError(429, "rate_limited", "Too many requests");
          return json(res, 200, deleteProfile(store, token, profileMatch[1]));
        }
        return json(res, 405, { error: "method_not_allowed" });
      }

      if (path.startsWith("/api/")) {
        return json(res, 404, { error: "not_found" });
      }

      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    } catch (error) {
      if (error instanceof ApiError) {
        return json(res, error.status, {
          error: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        });
      }
      // Never leak stack traces or learner data to the client.
      console.error("[prepforge] unhandled error:", error?.message);
      return json(res, 500, { error: "internal_error" });
    }
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "0.0.0.0";
  const server = createServer(createApp());
  server.listen(port, host, () => {
    console.log(`PrepForge MVP backend listening on http://${host}:${port} (storage: memory)`);
  });
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => server.close(() => process.exit(0)));
  }
}
