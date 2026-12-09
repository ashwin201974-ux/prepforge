/**
 * PrepForge — diagnostic service (storage-agnostic business rules).
 *
 * Implements plan §5 (API contract) and §8.3 (authorization checklist) with
 * no knowledge of HTTP or PostgreSQL. The server translates the thrown
 * ApiError into a status code; stores implement the small method set used
 * here (see src/db/memory-store.js).
 *
 * Invariants enforced here (never in the client):
 * - forward-only slots (only the next expected slot is accepted)
 * - is_correct computed server-side from question_options
 * - confidence present iff the slot requires it (5, 12, 15)
 * - no correctness feedback and no explanation before completion
 * - readiness is scored and stored but never returned
 */
import { newAnonToken, sha256Hex, UUID_RE } from "../lib/ids.js";
import { QUESTIONS, SET_VERSION, CONFIDENCE_SLOTS, MODEL_VERSION } from "../lib/questions.js";
import { scoreDiagnostic } from "../lib/scoring.js";

export class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const ANON_COOKIE = "pf_anon";
export const TOKEN_TTL_DAYS = 30;
export const MAX_TIME_MS = 30 * 60 * 1000;
export const SUSPICIOUS_FAST_MS = 500;
export const TOTAL_SLOTS = QUESTIONS.length;
export const CONFIDENCE_VALUES = Object.freeze(["high", "mid", "low"]);
export const ACTIVE_SET_VERSION = SET_VERSION;
const ALLOWED_FIELDS = {
  start: new Set(["set_version"]),
  respond: new Set(["session_id", "question_id", "selected_option_id", "confidence", "time_ms"]),
  complete: new Set(["session_id"]),
};

function rejectUnknownFields(body, allowed) {
  for (const key of Object.keys(body ?? {})) {
    if (!allowed.has(key)) {
      throw new ApiError(400, "unknown_field", `Unexpected field: ${key}`);
    }
  }
}

function requireUuid(value, field) {
  if (typeof value !== "string" || !UUID_RE.test(value)) {
    throw new ApiError(400, "invalid_uuid", `${field} must be a UUID`);
  }
  return value;
}

/** Learner-facing question projection: no correctness, no explanation, no signals. */
export function toPublicQuestion(question) {
  return {
    question_id: question.id,
    set_version: question.set_version,
    slot: question.slot,
    style: question.style,
    subject: question.subject,
    topic: question.topic,
    subtopic: question.subtopic,
    difficulty: question.difficulty,
    expected_time_sec: question.expected_time_sec,
    question_text: question.question_text,
    options: question.options.map((o) => ({
      option_id: o.id,
      position: o.position,
      text: o.option_text,
    })),
    requires_confidence: CONFIDENCE_SLOTS.includes(question.slot),
  };
}

/** Token → session, or a generic 404 (never reveals existence). */
export function authenticate(store, rawToken, { allowMissing = false } = {}) {
  if (!rawToken) {
    if (allowMissing) return null;
    throw new ApiError(404, "not_found", "Session not found");
  }
  const session = store.getSessionByTokenHash(sha256Hex(rawToken));
  if (!session) {
    if (allowMissing) return null;
    throw new ApiError(404, "not_found", "Session not found");
  }
  if (Date.parse(session.last_activity_at) + TOKEN_TTL_DAYS * 86400000 < Date.now()) {
    if (allowMissing) return null;
    throw new ApiError(404, "not_found", "Session not found");
  }
  return session;
}

function nextQuestionFor(store, session) {
  const answeredSlots = new Set(
    store.listResponses(session.id).map((r) => store.getQuestionById(r.question_id)?.slot)
  );
  for (const q of store.listQuestions(session.set_version)) {
    if (!answeredSlots.has(q.slot)) return q;
  }
  return null;
}

function sessionView(store, session) {
  const answered = store.listResponses(session.id).length;
  const next = nextQuestionFor(store, session);
  return {
    session_id: session.id,
    set_version: session.set_version,
    status: session.status,
    answered_count: answered,
    total: TOTAL_SLOTS,
    next_slot: next ? next.slot : null,
    question: next ? toPublicQuestion(next) : null,
  };
}

/**
 * POST /api/diagnostic/start
 * Returns the raw token exactly once; the caller must put it in an
 * httpOnly cookie and never log or echo it in a body.
 */
export function startSession(store, body = {}) {
  rejectUnknownFields(body, ALLOWED_FIELDS.start);
  const version = body.set_version ?? store.getActiveSetVersion();
  if (version !== ACTIVE_SET_VERSION) {
    throw new ApiError(400, "unknown_set_version", "Unsupported set_version");
  }
  const token = newAnonToken();
  const session = store.createSession({ tokenHash: sha256Hex(token), version });
  return { token, ...sessionView(store, session) };
}

/** GET /api/diagnostic/session (resume, F-R9 mitigation) */
export function resumeSession(store, rawToken) {
  const session = authenticate(store, rawToken, { allowMissing: true });
  if (!session) return { status: "none", session: null };
  if (session.status === "completed") {
    return {
      status: "completed",
      session: {
        session_id: session.id,
        status: "completed",
        answered_count: TOTAL_SLOTS,
        total: TOTAL_SLOTS,
        profile_url: `/api/profile/${session.id}`,
      },
    };
  }
  return { status: "in_progress", session: sessionView(store, session) };
}

/**
 * POST /api/diagnostic/respond
 * Validation order follows plan §5.3 exactly.
 */
export function submitResponse(store, rawToken, body = {}) {
  rejectUnknownFields(body, ALLOWED_FIELDS.respond);
  const session = authenticate(store, rawToken);
  if (session.status !== "in_progress") {
    throw new ApiError(409, "session_closed", "Session is no longer accepting answers");
  }

  const questionId = requireUuid(body.question_id, "question_id");
  const optionId = requireUuid(body.selected_option_id, "selected_option_id");
  if (body.session_id !== undefined && body.session_id !== session.id) {
    throw new ApiError(404, "not_found", "Session not found");
  }

  const question = store.getQuestionById(questionId);
  if (!question || question.set_version !== session.set_version) {
    throw new ApiError(400, "unknown_question", "question_id does not belong to this session");
  }

  // Idempotency: same (session, question) with an identical payload returns stored state.
  const existing = store
    .listResponses(session.id)
    .find((r) => r.question_id === questionId);
  const expected = nextQuestionFor(store, session);
  if (existing) {
    const same =
      existing.selected_option_id === optionId &&
      (existing.confidence ?? null) === (body.confidence ?? null);
    if (!same) {
      throw new ApiError(409, "already_answered", "This slot was already answered");
    }
    return { accepted: true, idempotent: true, ...sessionView(store, session) };
  }

  if (!expected || question.slot !== expected.slot) {
    throw new ApiError(422, "out_of_order", "Answer the current question before moving on", {
      expected_slot: expected ? expected.slot : null,
    });
  }

  const option = store.getOptionById(optionId);
  if (!option || option.question_id !== questionId) {
    throw new ApiError(400, "invalid_option", "selected_option_id does not belong to question_id");
  }

  const requiresConfidence = CONFIDENCE_SLOTS.includes(question.slot);
  const confidence = body.confidence ?? null;
  if (requiresConfidence && !CONFIDENCE_VALUES.includes(confidence)) {
    throw new ApiError(400, "confidence_required", "This question requires a confidence answer");
  }
  if (!requiresConfidence && confidence !== null) {
    throw new ApiError(400, "confidence_not_allowed", "Confidence is only collected on some questions");
  }

  const timeMs = body.time_ms;
  if (!Number.isInteger(timeMs) || timeMs <= 0 || timeMs > MAX_TIME_MS) {
    throw new ApiError(400, "invalid_time", "time_ms must be a positive integer under 30 minutes");
  }
  const timeFlag = timeMs < SUSPICIOUS_FAST_MS ? "suspicious_fast" : "ok";

  store.insertResponse({
    session_id: session.id,
    question_id: questionId,
    selected_option_id: optionId,
    selected_position: option.position,
    is_correct: option.is_correct, // server-side truth; client value never read
    confidence: requiresConfidence ? confidence : null,
    time_ms: timeMs,
    time_flag: timeFlag,
  });
  store.updateSession(session.id, { answered_count: store.listResponses(session.id).length });

  return { accepted: true, ...sessionView(store, session) };
}

/** Deterministic scoring of a completed session (plan §6). */
export function scoreSession(store, session) {
  const rows = store.listResponses(session.id).map((r) => {
    const q = store.getQuestionById(r.question_id);
    return {
      slot: q.slot,
      correct: r.is_correct,
      timeMs: r.time_ms,
      confidence: r.confidence,
    };
  });
  return scoreDiagnostic({ sessionId: session.id, setVersion: session.set_version, responses: rows });
}

/** POST /api/diagnostic/complete — idempotent, no partial profiles. */
export function completeSession(store, rawToken, body = {}) {
  rejectUnknownFields(body, ALLOWED_FIELDS.complete);
  const session = authenticate(store, rawToken);
  if (body.session_id !== undefined && body.session_id !== session.id) {
    throw new ApiError(404, "not_found", "Session not found");
  }

  const stored = store.getProfileBySessionId(session.id);
  if (stored) {
    return { already_completed: true, profile: stored.snapshot_json };
  }

  const answered = store.listResponses(session.id).length;
  if (answered < TOTAL_SLOTS) {
    throw new ApiError(422, "incomplete", "Diagnostic is not complete yet", {
      answered_count: answered,
      total: TOTAL_SLOTS,
    });
  }

  const result = scoreSession(store, session);
  const profileRow = {
    session_id: session.id,
    user_id: session.user_id ?? null,
    evidence_json: result.evidence,
    snapshot_json: result.profile,
    readiness: result.readiness, // stored only; never returned
    model_version: MODEL_VERSION,
  };
  store.insertProfile(profileRow);
  store.updateSession(session.id, {
    status: "completed",
    completed_at: new Date().toISOString(),
    answered_count: TOTAL_SLOTS,
  });

  return { already_completed: false, profile: profileRow.snapshot_json };
}

/** GET /api/profile/:sessionId — token must own the session, else 404. */
export function getProfile(store, rawToken, sessionId) {
  requireUuid(sessionId, "sessionId");
  const session = authenticate(store, rawToken);
  if (session.id !== sessionId) throw new ApiError(404, "not_found", "Profile not found");

  const stored = store.getProfileBySessionId(session.id);
  if (!stored) throw new ApiError(404, "not_found", "Profile not found");

  // Rebuild the response explicitly: readiness and dimension codes are dropped
  // here even if a future snapshot_json accidentally contains them.
  const p = stored.snapshot_json;
  return {
    session_id: session.id,
    set_version: session.set_version,
    model_version: stored.model_version,
    disclaimer: p.disclaimer,
    strengths: p.strengths ?? [],
    probable_gaps: p.probable_gaps ?? [],
    calibration_note: p.calibration_note ?? null,
    developing: p.developing ?? [],
    recommended_practice: p.recommended_practice ?? [],
    progression: p.progression,
  };
}

/** DELETE /api/profile/:sessionId — learner-initiated deletion (D-03). */
export function deleteProfile(store, rawToken, sessionId) {
  requireUuid(sessionId, "sessionId");
  const session = authenticate(store, rawToken);
  if (session.id !== sessionId) throw new ApiError(404, "not_found", "Profile not found");
  store.deleteSession(session.id);
  return { deleted: true };
}

/**
 * Simple fixed-window rate limiter (D-07 values are proposals).
 * In-memory by design: MVP is single-process; a DB/shared store replaces it
 * if the API ever scales horizontally.
 */
export function createRateLimiter({ windowMs = 60000, max = 60 } = {}) {
  const hits = new Map();
  return function check(key) {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.start >= windowMs) {
      hits.set(key, { start: now, count: 1 });
      return true;
    }
    entry.count += 1;
    if (hits.size > 10000) hits.clear(); // crude bound; see D-07
    return entry.count <= max;
  };
}

export { CONFIDENCE_SLOTS };
