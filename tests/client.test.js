/**
 * PrepForge — client view-model tests (Stage 2 UI wiring).
 *
 * The browser client must stay dumb: no scoring, no answer key, no numeric
 * readiness. These tests lock that down by exercising the pure functions and
 * by scanning the shipped assets for leaked answers or client-side scoring.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

import {
  buildAnswerPayload,
  buildResultView,
  canAdvance,
  describeApiError,
  formatTimer,
  progressPercent,
} from "../src/web/app.js";
import { createApp } from "../src/server.js";
import { createMemoryStore } from "../src/db/memory-store.js";
import { QUESTIONS } from "../src/lib/questions.js";
import { scoreDiagnostic } from "../src/lib/scoring.js";

const readAsset = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const APP_HTML = readAsset("src/web/app.html");
const APP_JS = readAsset("src/web/app.js");

/** Comments may explain the rules; only executable code is scanned below. */
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");
const APP_JS_CODE = stripComments(APP_JS);
const APP_HTML_CODE = APP_HTML.replace(/<!--[\s\S]*?-->/g, " ");

// ---------------------------------------------------------------------------
describe("C-01 progress and timer", () => {
  it("maps answered slots to a bounded percentage", () => {
    assert.equal(progressPercent(0, 15), 0);
    assert.equal(progressPercent(7, 15), 47);
    assert.equal(progressPercent(15, 15), 100);
    assert.equal(progressPercent(99, 15), 100);
    assert.equal(progressPercent(-3, 15), 0);
    assert.equal(progressPercent(3, 0), 0);
  });

  it("formats the informational timer without pressure copy", () => {
    assert.equal(formatTimer(0), "⏱ 0s");
    assert.equal(formatTimer(1499), "⏱ 1s");
    assert.equal(formatTimer(61500), "⏱ 61s");
    assert.equal(formatTimer(-5), "⏱ 0s");
  });
});

// ---------------------------------------------------------------------------
describe("C-02 answer gating (confidence only where required)", () => {
  it("requires an option before advancing", () => {
    assert.equal(canAdvance({ optionId: null }), false);
    assert.equal(canAdvance({ optionId: "opt" }), true);
  });

  it("requires confidence on confidence slots only", () => {
    assert.equal(canAdvance({ optionId: "o", requiresConfidence: true }), false);
    assert.equal(canAdvance({ optionId: "o", requiresConfidence: true, confidence: "low" }), true);
    assert.equal(canAdvance({ optionId: "o", requiresConfidence: false, confidence: null }), true);
  });

  it("omits confidence from the payload on non-confidence slots", () => {
    const payload = buildAnswerPayload({
      question: { question_id: "q1", requires_confidence: false },
      optionId: "o1",
      confidence: "high",
      elapsedMs: 4200,
    });
    assert.deepEqual(payload, { question_id: "q1", selected_option_id: "o1", time_ms: 4200 });
  });

  it("includes confidence when the server asks for it", () => {
    const payload = buildAnswerPayload({
      question: { question_id: "q5", requires_confidence: true },
      optionId: "o5",
      confidence: "mid",
      elapsedMs: 55000,
    });
    assert.equal(payload.confidence, "mid");
  });

  it("clamps time_ms to a positive integer under the server cap", () => {
    const build = (elapsedMs) =>
      buildAnswerPayload({
        question: { question_id: "q", requires_confidence: false },
        optionId: "o",
        elapsedMs,
      }).time_ms;
    assert.equal(build(0), 1);
    assert.equal(build(-100), 1);
    assert.equal(build(1234.7), 1235);
    assert.equal(build(99 * 60 * 1000), 30 * 60 * 1000);
  });

  it("rejects a payload without a question or option", () => {
    assert.throws(() => buildAnswerPayload({ question: null, optionId: "o" }));
    assert.throws(() => buildAnswerPayload({ question: { question_id: "q" }, optionId: null }));
  });
});

// ---------------------------------------------------------------------------
describe("C-03 error copy", () => {
  it("translates known API codes into learner-facing sentences", () => {
    assert.match(describeApiError(404, { error: "not_found" }).message, /lost this session/i);
    assert.match(describeApiError(422, { error: "out_of_order" }).message, /out of order/i);
    assert.match(describeApiError(409, { error: "already_answered" }).message, /already saved/i);
    assert.match(describeApiError(429, { error: "rate_limited" }).message, /Slow down/i);
  });

  it("falls back sensibly for unknown codes, 5xx, and network failure", () => {
    assert.equal(describeApiError(400, { error: "brand_new" }).recoverable, true);
    assert.match(describeApiError(500, {}).message, /our side/i);
    assert.match(describeApiError(0, null).message, /Can't reach the server/i);
  });

  it("never claims the learner did something wrong for a server error", () => {
    for (const status of [500, 502, 503]) {
      const { message } = describeApiError(status, {});
      assert.ok(!/incorrect|wrong answer/i.test(message));
    }
  });
});

// ---------------------------------------------------------------------------
describe("C-04 result view model", () => {
  const profile = {
    disclaimer: "Provisional. Based on one short diagnostic; more evidence needed.",
    strengths: [{ area: "Thermodynamics", evidence: "3/3 correct — probable strength." }],
    probable_gaps: [
      { type: "knowledge_gap", area: "Aptitude · Compound Interest", why: "0/1 correct — probable gap.", priority: "high" },
    ],
    developing: [{ area: "Strength of Materials", evidence: "1/2 correct — developing." }],
    calibration_note: "Your confidence tracked your accuracy well — a healthy signal.",
    recommended_practice: [{ area: "Aptitude · Compound Interest", count: 3, mode: "practice", reason: "highest-priority gap" }],
    progression: "After practice set, re-take to confirm gaps.",
  };

  it("maps the server profile into cards without inventing data", () => {
    const view = buildResultView(profile);
    assert.equal(view.strengths[0].title, "Thermodynamics");
    assert.match(view.strengths[0].detail, /probable strength/);
    assert.equal(view.gaps[0].title, "Aptitude · Compound Interest");
    assert.equal(view.gaps[0].priority, "high");
    assert.equal(view.developing[0].title, "Strength of Materials");
    assert.equal(view.practice[0].detail, "3 questions, practice mode — highest-priority gap");
    assert.equal(view.progression, profile.progression);
  });

  it("exposes no numeric score, readiness, or dimension codes", () => {
    const blob = JSON.stringify(buildResultView(profile));
    assert.ok(!/readiness/i.test(blob));
    assert.ok(!/\bD[1-9]\b/.test(blob));
    assert.ok(!/"score"/i.test(blob));
  });

  it("survives an empty profile without throwing", () => {
    const view = buildResultView({ disclaimer: "x", progression: "y" });
    assert.deepEqual(view.strengths, []);
    assert.deepEqual(view.gaps, []);
    assert.deepEqual(view.practice, []);
  });

  it("renders a real server profile end to end", () => {
    const responses = QUESTIONS.map((q) => ({
      slot: q.slot,
      correct: q.slot !== 13 && q.slot !== 15,
      timeMs: q.expectedTimeSec * 1000,
      confidence: q.requiresConfidence ? "mid" : null,
    }));
    const result = scoreDiagnostic({ sessionId: "c-04", setVersion: "diag-v1", responses });
    const view = buildResultView(result.profile);
    assert.ok(view.strengths.length > 0);
    assert.ok(view.gaps.length > 0);
    assert.match(view.disclaimer, /Provisional/);
    assert.ok(!JSON.stringify(view).includes("readiness"));
  });
});

// ---------------------------------------------------------------------------
describe("C-05 shipped assets carry no answer key and no scoring", () => {
  it("the HTML has no embedded questions, options, or answers", () => {
    for (const question of QUESTIONS) {
      assert.ok(!APP_HTML.includes(question.questionText.slice(0, 40)), `leaked stem for slot ${question.slot}`);
    }
    assert.ok(!/correctPosition|correct_position|is_correct/.test(APP_HTML + APP_JS));
    assert.ok(!/\banswers?\s*:\s*\[/.test(APP_JS));
  });

  it("the client computes no scores or readiness", () => {
    assert.ok(!/readiness/i.test(APP_HTML_CODE + APP_JS_CODE), "client must not handle readiness");
    assert.ok(!/accuracy\s*[/=]|calibration\s*=|is_correct|correctPosition/.test(APP_JS_CODE));
    assert.ok(!/byTopic|strengths\.push|gaps\.push/.test(APP_JS_CODE), "client must not aggregate");
  });

  it("the client talks only to the documented endpoints", () => {
    const calls = [...APP_JS.matchAll(/"(\/api\/[a-z/]+)"/g)].map((m) => m[1]);
    const allowed = new Set([
      "/api/diagnostic/start",
      "/api/diagnostic/session",
      "/api/diagnostic/respond",
      "/api/diagnostic/complete",
    ]);
    assert.ok(calls.length > 0);
    for (const call of calls) assert.ok(allowed.has(call), `unexpected endpoint ${call}`);
  });

  it("forward-only: the UI offers no back control", () => {
    assert.ok(!/backBtn|Previous question|← Back/.test(APP_HTML));
  });
});

// ---------------------------------------------------------------------------
describe("C-06 static routing", () => {
  let server;
  let base;

  before(async () => {
    server = createServer(createApp({ store: createMemoryStore() }));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) {
      server.closeIdleConnections?.();
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("serves the app at / and the client at /app.js", async () => {
    const root = await fetch(`${base}/`);
    assert.equal(root.status, 200);
    assert.match(root.headers.get("content-type"), /text\/html/);
    assert.match(await root.text(), /Discover My Learning Profile/);

    const js = await fetch(`${base}/app.js`);
    assert.equal(js.status, 200);
    assert.match(js.headers.get("content-type"), /javascript/);
    assert.match(await js.text(), /mountApp/);
  });

  it("keeps the untouched UX contract at /prototype", async () => {
    const proto = await fetch(`${base}/prototype`);
    assert.equal(proto.status, 200);
    assert.match(await proto.text(), /computed live from your answers/);
  });

  it("does not serve source files or directories", async () => {
    for (const path of ["/src/web/app.html", "/package.json", "/db/migrations/0001_init_schema.sql"]) {
      const res = await fetch(`${base}${path}`);
      assert.equal(res.status, 404, `${path} should not be served`);
    }
  });
});
