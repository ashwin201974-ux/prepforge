/**
 * PrepForge — id + token helpers (node:crypto only, no dependencies).
 *
 * Tokens are 256-bit opaque values, returned to the browser once and stored
 * only as SHA-256 hashes (plan §3.2, §8).
 */
import { createHash, randomBytes } from "node:crypto";

/** 256-bit opaque session token, base64url encoded (43 chars). */
export function newAnonToken() {
  return randomBytes(32).toString("base64url");
}

/** SHA-256 hex digest — the only form persisted at rest. */
export function sha256Hex(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

/** Stable UUID (v4-shaped) derived from a seed — used for deterministic seeds. */
export function deterministicUuid(seed) {
  const h = createHash("sha256").update(String(seed)).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    "5" + h.slice(13, 16),
    variant + h.slice(17, 20),
    h.slice(20, 32),
  ].join("-");
}

/** Random session UUID (unpredictable; never derived from learner data). */
export function newSessionId() {
  const h = randomBytes(16).toString("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return [h.slice(0, 8), h.slice(8, 12), "4" + h.slice(13, 16), variant + h.slice(17, 20), h.slice(20, 32)].join("-");
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
