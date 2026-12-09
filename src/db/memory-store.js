/**
 * PrepForge — in-memory store (Stage 2 default, zero dependencies).
 *
 * Mirrors the five tables in db/migrations/0001_init_schema.sql closely
 * enough that src/services/diagnostic.js is storage-agnostic. Used by the
 * dev server and by all integration tests; state dies with the process, so
 * there is nothing to provision and nothing to leak.
 *
 * Not for production: no durability, no multi-process sharing, and the
 * RLS-equivalent boundary is enforced only by the service layer.
 */
import { deterministicUuid, newSessionId } from "../lib/ids.js";
import { QUESTIONS, SET_VERSION } from "../lib/questions.js";

export function createMemoryStore({ setVersion = SET_VERSION } = {}) {
  /** @type {Map<string, any>} */
  const questions = new Map(); // questionId -> question row
  /** @type {Map<string, any>} */
  const options = new Map(); // optionId -> option row
  /** @type {Map<string, any>} */
  const sessions = new Map(); // sessionId -> session row
  /** @type {Map<string, string>} */
  const tokenIndex = new Map(); // tokenHash -> sessionId
  /** @type {any[]} */
  let responses = [];
  /** @type {Map<string, any>} */
  const profiles = new Map(); // sessionId -> profile row

  for (const item of QUESTIONS) {
    const id = deterministicUuid(`${setVersion}:${item.slot}`);
    questions.set(id, {
      id,
      set_version: setVersion,
      slot: item.slot,
      candidate_code: item.candidateCode,
      style: item.style,
      subject: item.subject,
      topic: item.topic,
      subtopic: item.subtopic,
      difficulty: item.difficulty,
      expected_time_sec: item.expectedTimeSec,
      question_text: item.questionText,
      primary_signal: item.primarySignal,
      secondary_signal: item.secondarySignal,
      concept_tested: item.conceptTested,
      explanation: item.explanation,
      is_locked: true,
    });
    item.options.forEach((text, position) => {
      const optionId = deterministicUuid(`${setVersion}:${item.slot}:option:${position}`);
      options.set(optionId, {
        id: optionId,
        question_id: id,
        position,
        option_text: text,
        is_correct: position === item.correctPosition,
      });
    });
  }

  const now = () => new Date().toISOString();

  return {
    kind: "memory",

    getActiveSetVersion() {
      return setVersion;
    },

    listQuestions(version = setVersion) {
      return [...questions.values()]
        .filter((q) => q.set_version === version && q.is_locked)
        .sort((a, b) => a.slot - b.slot)
        .map((q) => ({ ...q, options: this.listOptions(q.id) }));
    },

    getQuestionById(questionId) {
      const q = questions.get(questionId);
      return q ? { ...q, options: this.listOptions(q.id) } : null;
    },

    getQuestionBySlot(version, slot) {
      const q = [...questions.values()].find(
        (item) => item.set_version === version && item.slot === slot
      );
      return q ? { ...q, options: this.listOptions(q.id) } : null;
    },

    listOptions(questionId) {
      return [...options.values()]
        .filter((o) => o.question_id === questionId)
        .sort((a, b) => a.position - b.position);
    },

    getOptionById(optionId) {
      return options.get(optionId) ?? null;
    },

    createSession({ tokenHash, version = setVersion, userId = null }) {
      const session = {
        id: newSessionId(),
        user_id: userId,
        anon_token_hash: tokenHash,
        set_version: version,
        status: "in_progress",
        answered_count: 0,
        started_at: now(),
        completed_at: null,
        last_activity_at: now(),
        created_at: now(),
      };
      sessions.set(session.id, session);
      tokenIndex.set(tokenHash, session.id);
      return session;
    },

    getSessionById(sessionId) {
      return sessions.get(sessionId) ?? null;
    },

    getSessionByTokenHash(tokenHash) {
      const id = tokenIndex.get(tokenHash);
      return id ? sessions.get(id) ?? null : null;
    },

    updateSession(sessionId, patch) {
      const session = sessions.get(sessionId);
      if (!session) return null;
      Object.assign(session, patch, { last_activity_at: now() });
      return session;
    },

    deleteSession(sessionId) {
      const session = sessions.get(sessionId);
      if (!session) return false;
      tokenIndex.delete(session.anon_token_hash);
      sessions.delete(sessionId);
      responses = responses.filter((r) => r.session_id !== sessionId);
      profiles.delete(sessionId);
      return true;
    },

    insertResponse(row) {
      const existing = responses.find(
        (r) => r.session_id === row.session_id && r.question_id === row.question_id
      );
      if (existing) return { inserted: false, row: existing };
      const stored = {
        id: deterministicUuid(`${row.session_id}:${row.question_id}`),
        created_at: now(),
        ...row,
      };
      responses.push(stored);
      return { inserted: true, row: stored };
    },

    listResponses(sessionId) {
      return responses
        .filter((r) => r.session_id === sessionId)
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
    },

    insertProfile(row) {
      if (profiles.has(row.session_id)) return { inserted: false, row: profiles.get(row.session_id) };
      const stored = { id: deterministicUuid(`profile:${row.session_id}`), generated_at: now(), ...row };
      profiles.set(row.session_id, stored);
      return { inserted: true, row: stored };
    },

    getProfileBySessionId(sessionId) {
      return profiles.get(sessionId) ?? null;
    },

    /** Retention sweep (plan §9). Returns count removed. */
    sweepRetention({ activeDays = 30, completedDays = 90, nowMs = Date.now() } = {}) {
      const day = 24 * 60 * 60 * 1000;
      let removed = 0;
      for (const session of [...sessions.values()]) {
        const idle = nowMs - Date.parse(session.last_activity_at);
        const done = session.completed_at ? nowMs - Date.parse(session.completed_at) : null;
        const expired =
          (session.status === "in_progress" && idle > activeDays * day) ||
          (session.status === "completed" && done !== null && done > completedDays * day);
        if (expired) {
          this.deleteSession(session.id);
          removed += 1;
        }
      }
      return removed;
    },

    stats() {
      return { sessions: sessions.size, responses: responses.length, profiles: profiles.size };
    },
  };
}
