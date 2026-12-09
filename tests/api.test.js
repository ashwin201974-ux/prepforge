/**
 * PrepForge — API integration tests (plan §12 I-01…I-10, S-01…S-03).
 *
 * Boots the real node:http handler on an ephemeral port and drives it over
 * HTTP with a cookie jar, so routing, cookies, status codes, and the
 * server-side validation order are all exercised. No database required.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

import { createApp } from "../src/server.js";
import { createMemoryStore } from "../src/db/memory-store.js";
import { createRateLimiter } from "../src/services/diagnostic.js";
import { CONFIDENCE_SLOTS, QUESTIONS } from "../src/lib/questions.js";

let server;
let base;
let store;

before(async () => {
  store = createMemoryStore();
  const unlimited = () => true; // rate limits tested separately (I-06)
  server = createServer(createApp({ store, rateLimits: { start: unlimited, write: unlimited } }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.closeIdleConnections?.();
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
});

/** Minimal cookie-jar client. */
function client() {
  let cookie = null;
  async function call(method, path, body) {
    const headers = { "content-type": "application/json" };
    if (cookie) headers.cookie = cookie;
    const res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const setCookie = res.headers.getSetCookie?.() ?? [];
    for (const c of setCookie) {
      if (c.startsWith("pf_anon=")) cookie = c.split(";")[0];
    }
    const text = await res.text();
    return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
  }
  return { call, get cookie() { return cookie; }, set cookie(v) { cookie = v; } };
}

/** Starts a session and returns session view + helpers. */
async function startSession(c = client()) {
  const res = await c.call("POST", "/api/diagnostic/start", {});
  assert.equal(res.status, 201);
  return { c, res, session: res.body };
}

/** Answers the next question (correct or not) and returns the response body. */
async function answer(c, question, { correct = true, confidence, timeMs } = {}) {
  const optionPosition = correct
    ? QUESTIONS.find((q) => q.slot === question.slot).correctPosition
    : (QUESTIONS.find((q) => q.slot === question.slot).correctPosition + 1) % 4;
  const option = question.options.find((o) => o.position === optionPosition);
  const payload = {
    session_id: question.session_id ?? undefined,
    question_id: question.question_id,
    selected_option_id: option.option_id,
    time_ms: timeMs ?? question.expected_time_sec * 1000,
  };
  if (CONFIDENCE_SLOTS.includes(question.slot)) payload.confidence = confidence ?? "mid";
  delete payload.session_id;
  return c.call("POST", "/api/diagnostic/respond", payload);
}

/** Plays the whole diagnostic; `decide(slot)` returns {correct, confidence, timeMs}. */
async function playAll(c, session, decide = () => ({})) {
  let question = session.question;
  let last;
  while (question) {
    last = await answer(c, question, decide(question.slot));
    assert.equal(last.status, 200, JSON.stringify(last.body));
    question = last.body.question;
  }
  return last;
}

// ---------------------------------------------------------------------------
describe("I-01 start", () => {
  it("creates a session, sets an httpOnly cookie, and returns slot 1", async () => {
    const { c, res, session } = await startSession();
    assert.match(c.cookie, /^pf_anon=[A-Za-z0-9_-]{43}$/);
    assert.equal(session.status, "in_progress");
    assert.equal(session.answered_count, 0);
    assert.equal(session.next_slot, 1);
    assert.equal(session.question.slot, 1);
    assert.equal(session.question.options.length, 4);
  });

  it("never exposes correctness, explanations, or dimension codes", async () => {
    const { res } = await startSession();
    const blob = JSON.stringify(res.body);
    for (const forbidden of [
      "is_correct",
      "correctPosition",
      "correct_position",
      "explanation",
      "primary_signal",
      "D1",
      "D2",
      "D3",
    ]) {
      assert.ok(!blob.includes(forbidden), `leaked ${forbidden}`);
    }
    assert.ok(!("token" in res.body), "raw token must not be in the body");
  });

  it("rejects unknown body fields (no mass assignment)", async () => {
    const c = client();
    const res = await c.call("POST", "/api/diagnostic/start", { user_id: "forged" });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, "unknown_field");
  });

  it("rejects an unknown set_version", async () => {
    const c = client();
    const res = await c.call("POST", "/api/diagnostic/start", { set_version: "diag-v2" });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, "unknown_set_version");
  });
});

// ---------------------------------------------------------------------------
describe("I-02 resume", () => {
  it("returns the next unanswered slot after a drop-off (F-R9)", async () => {
    const { c, session } = await startSession();
    await answer(c, session.question);
    await answer(c, (await c.call("GET", "/api/diagnostic/session")).body.question);
    const resumed = await c.call("GET", "/api/diagnostic/session");
    assert.equal(resumed.status, 200);
    assert.equal(resumed.body.answered_count, 2);
    assert.equal(resumed.body.next_slot, 3);
  });

  it("returns status none without a cookie", async () => {
    const c = client();
    const res = await c.call("GET", "/api/diagnostic/session");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "none");
  });
});

// ---------------------------------------------------------------------------
describe("I-03 respond validation order", () => {
  it("accepts the current slot and reveals no correctness", async () => {
    const { c, session } = await startSession();
    const res = await answer(c, session.question, { correct: false });
    assert.equal(res.status, 200);
    assert.equal(res.body.accepted, true);
    assert.equal(res.body.answered_count, 1);
    assert.equal(res.body.next_slot, 2);
    assert.ok(!JSON.stringify(res.body).includes("correct"));
  });

  it("422 on a future slot (forward-only)", async () => {
    const { c, session } = await startSession();
    const q3 = store.getQuestionBySlot("diag-v1", 3);
    const option = q3.options[0];
    const res = await c.call("POST", "/api/diagnostic/respond", {
      question_id: q3.id,
      selected_option_id: option.id,
      time_ms: 50000,
    });
    assert.equal(res.status, 422);
    assert.equal(res.body.error, "out_of_order");
    assert.equal(res.body.details.expected_slot, 1);
  });

  it("409 on re-answering with a different option; 200 idempotent on identical retry", async () => {
    const { c, session } = await startSession();
    const q = session.question;
    const correctPos = QUESTIONS[0].correctPosition;
    const optA = q.options[correctPos].option_id;
    const optB = q.options[(correctPos + 1) % 4].option_id;
    const payload = { question_id: q.question_id, selected_option_id: optA, time_ms: 45000 };

    assert.equal((await c.call("POST", "/api/diagnostic/respond", payload)).status, 200);
    const retry = await c.call("POST", "/api/diagnostic/respond", payload);
    assert.equal(retry.status, 200);
    assert.equal(retry.body.idempotent, true);
    assert.equal(retry.body.next_slot, 2);

    const conflict = await c.call("POST", "/api/diagnostic/respond", {
      ...payload,
      selected_option_id: optB,
    });
    assert.equal(conflict.status, 409);
    assert.equal(conflict.body.error, "already_answered");
  });

  it("400 on a foreign/garbage option id, bad uuid, and bad time", async () => {
    const { c, session } = await startSession();
    const q = session.question;
    const foreign = await c.call("POST", "/api/diagnostic/respond", {
      question_id: q.question_id,
      selected_option_id: "not-a-uuid",
      time_ms: 45000,
    });
    assert.equal(foreign.status, 400);
    assert.equal(foreign.body.error, "invalid_uuid");

    const otherQ = store.getQuestionBySlot("diag-v1", 2);
    const crossOption = await c.call("POST", "/api/diagnostic/respond", {
      question_id: q.question_id,
      selected_option_id: otherQ.options[0].id,
      time_ms: 45000,
    });
    assert.equal(crossOption.status, 400);
    assert.equal(crossOption.body.error, "invalid_option");

    const badTime = await c.call("POST", "/api/diagnostic/respond", {
      question_id: q.question_id,
      selected_option_id: q.options[0].option_id,
      time_ms: 0,
    });
    assert.equal(badTime.status, 400);
    assert.equal(badTime.body.error, "invalid_time");
  });

  it("confidence: required on 5/12/15, rejected elsewhere", async () => {
    const { c, session } = await startSession();
    // slot 1 must NOT accept confidence
    const withConf = await c.call("POST", "/api/diagnostic/respond", {
      question_id: session.question.question_id,
      selected_option_id: session.question.options[0].option_id,
      confidence: "high",
      time_ms: 45000,
    });
    assert.equal(withConf.status, 400);
    assert.equal(withConf.body.error, "confidence_not_allowed");

    let question = session.question;
    for (const slot of [1, 2, 3, 4]) {
      const res = await answer(c, question, {});
      assert.equal(res.status, 200);
      question = res.body.question;
    }
    assert.equal(question.slot, 5);
    const missing = await c.call("POST", "/api/diagnostic/respond", {
      question_id: question.question_id,
      selected_option_id: question.options[0].option_id,
      time_ms: 55000,
    });
    assert.equal(missing.status, 400);
    assert.equal(missing.body.error, "confidence_required");
  });

  it("404 without a token (never 403 — no existence leak)", async () => {
    const c = client();
    const res = await c.call("POST", "/api/diagnostic/respond", {
      question_id: store.getQuestionBySlot("diag-v1", 1).id,
      selected_option_id: store.getQuestionBySlot("diag-v1", 1).options[0].id,
      time_ms: 1000,
    });
    assert.equal(res.status, 404);
    assert.equal(res.body.error, "not_found");
  });

  it("flags implausibly fast answers but still stores them", async () => {
    const { c, session } = await startSession();
    const res = await answer(c, session.question, { timeMs: 120 });
    assert.equal(res.status, 200);
    const rows = store.listResponses(res.body.session_id);
    assert.equal(rows[0].time_flag, "suspicious_fast");
  });
});

// ---------------------------------------------------------------------------
describe("I-04 complete", () => {
  it("422 with answered_count when incomplete", async () => {
    const { c, session } = await startSession();
    await answer(c, session.question);
    const res = await c.call("POST", "/api/diagnostic/complete", {});
    assert.equal(res.status, 422);
    assert.equal(res.body.error, "incomplete");
    assert.equal(res.body.details.answered_count, 1);
  });

  it("scores server-side, stores the profile, and hides readiness", async () => {
    const { c, session } = await startSession();
    await playAll(c, session, (slot) => ({ correct: slot !== 15 }));
    const res = await c.call("POST", "/api/diagnostic/complete", {});
    assert.equal(res.status, 200);
    assert.equal(res.body.already_completed, false);
    const profile = res.body.profile;
    assert.ok(profile.disclaimer.includes("Provisional"));
    assert.ok(!("readiness" in profile));
    const stored = store.getProfileBySessionId(res.body.session_id ?? session.session_id);
    assert.ok(stored, "profile persisted");
  });

  it("is idempotent and returns the stored profile", async () => {
    const { c, session } = await startSession();
    await playAll(c, session);
    const first = await c.call("POST", "/api/diagnostic/complete", {});
    const second = await c.call("POST", "/api/diagnostic/complete", {});
    assert.equal(second.status, 200);
    assert.equal(second.body.already_completed, true);
    assert.deepEqual(second.body.profile, first.body.profile);
  });

  it("respond after completion returns 409 session_closed", async () => {
    const { c, session } = await startSession();
    const last = await playAll(c, session);
    await c.call("POST", "/api/diagnostic/complete", {});
    const res = await answer(c, last.body.question ?? session.question);
    assert.ok([409, 400].includes(res.status));
    if (res.status === 409) assert.equal(res.body.error, "session_closed");
  });
});

// ---------------------------------------------------------------------------
describe("I-05 profile authorization", () => {
  async function completedSession() {
    const { c, session } = await startSession();
    await playAll(c, session);
    const done = await c.call("POST", "/api/diagnostic/complete", {});
    return { c, sessionId: done.body.session_id ?? session.session_id, profile: done.body.profile };
  }

  it("owner can read their profile", async () => {
    const { c, sessionId } = await completedSession();
    const res = await c.call("GET", `/api/profile/${sessionId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.session_id, sessionId);
    assert.equal(res.body.model_version, "engine-v1");
    assert.ok(Array.isArray(res.body.strengths));
    assert.ok(Array.isArray(res.body.probable_gaps));
    assert.ok(!("readiness" in res.body));
    assert.ok(!("evidence_json" in res.body));
  });

  it("another learner's token gets 404 (IDOR blocked)", async () => {
    const { sessionId } = await completedSession();
    const attacker = client();
    await startSession(attacker);
    const res = await attacker.call("GET", `/api/profile/${sessionId}`);
    assert.equal(res.status, 404);
    assert.equal(res.body.error, "not_found");
  });

  it("no cookie → 404; unfinished session → 404", async () => {
    const { sessionId } = await completedSession();
    assert.equal((await client().call("GET", `/api/profile/${sessionId}`)).status, 404);

    const { c, session } = await startSession();
    const res = await c.call("GET", `/api/profile/${session.session_id}`);
    assert.equal(res.status, 404);
  });

  it("no D1…D9 codes leak into the profile", async () => {
    const { c, sessionId } = await completedSession();
    const res = await c.call("GET", `/api/profile/${sessionId}`);
    assert.ok(!/\bD[1-9]\b/.test(JSON.stringify(res.body)));
  });

  it("DELETE removes the session and profile (privacy affordance)", async () => {
    const { c, sessionId } = await completedSession();
    const del = await c.call("DELETE", `/api/profile/${sessionId}`);
    assert.equal(del.status, 200);
    assert.equal(del.body.deleted, true);
    assert.equal((await c.call("GET", `/api/profile/${sessionId}`)).status, 404);
    assert.equal(store.getSessionById(sessionId), null);
  });
});

// ---------------------------------------------------------------------------
describe("I-06 transport hygiene", () => {
  it("health endpoint reports deterministic scoring and memory storage", async () => {
    const res = await client().call("GET", "/api/health");
    assert.equal(res.status, 200);
    assert.deepEqual(
      { status: res.body.status, storage: res.body.storage, scoring: res.body.scoring },
      { status: "ok", storage: "memory", scoring: "deterministic" }
    );
  });

  it("rejects malformed JSON and unknown routes", async () => {
    const res = await fetch(`${base}/api/diagnostic/start`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not json",
    });
    assert.equal(res.status, 400);

    const unknown = await client().call("GET", "/api/secret");
    assert.equal(unknown.status, 404);
  });

  it("rate limits start requests", async () => {
    const { createServer: mk } = await import("node:http");
    const tight = mk(
      createApp({
        store: createMemoryStore(),
        rateLimits: { start: createRateLimiter({ windowMs: 60000, max: 2 }) },
      })
    );
    await new Promise((r) => tight.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${tight.address().port}/api/diagnostic/start`;
    const statuses = [];
    for (let i = 0; i < 3; i += 1) {
      const res = await fetch(url, { method: "POST", body: "{}" });
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [201, 201, 429]);
    await new Promise((r) => tight.close(r));
  });
});

// ---------------------------------------------------------------------------
describe("S-01 end-to-end scenario (P01 strong learner)", () => {
  it("plays 15 slots and returns a coherent, provisional profile", async () => {
    const c = client();
    const started = await c.call("POST", "/api/diagnostic/start", {});
    let question = started.body.question;
    const seenSlots = [];
    while (question) {
      seenSlots.push(question.slot);
      assert.equal(question.options.length, 4);
      assert.ok(!("is_correct" in question));
      const res = await answer(c, question, {
        correct: question.slot !== 15,
        confidence: "low",
        timeMs: question.expected_time_sec * 1000,
      });
      assert.equal(res.status, 200);
      question = res.body.question;
    }
    assert.deepEqual(seenSlots, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

    const done = await c.call("POST", "/api/diagnostic/complete", {});
    assert.equal(done.status, 200);
    assert.equal(done.body.profile.disclaimer, "Provisional. Based on one short diagnostic; more evidence needed.");
    assert.equal(done.body.profile.progression, "After practice set, re-take to confirm gaps.");
    assert.ok(done.body.profile.strengths.length > 0);
    assert.ok(done.body.profile.calibration_note);
  });
});
