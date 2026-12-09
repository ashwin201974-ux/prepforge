/**
 * PrepForge — store factory.
 *
 * MVP defaults to the in-memory store so the whole API is runnable and
 * testable with no credentials, no daemon, and no npm install.
 *
 * PostgreSQL is deliberately NOT wired yet. The durable artifacts are the
 * SQL files in db/migrations/ (schema, seed, RLS, retention). A
 * `postgres-store.js` implementing the same method set must be added and
 * verified against a provisioned instance before any cloud deploy — that is
 * owner-gated (plan D-01). Until then, setting DATABASE_URL fails closed
 * instead of silently running on volatile memory.
 *
 * Store interface (see src/db/memory-store.js for the reference impl):
 *   kind, getActiveSetVersion, listQuestions, getQuestionById,
 *   getQuestionBySlot, listOptions, getOptionById, createSession,
 *   getSessionById, getSessionByTokenHash, updateSession, deleteSession,
 *   insertResponse, listResponses, insertProfile, getProfileBySessionId,
 *   sweepRetention, stats
 */
import { createMemoryStore } from "./memory-store.js";

export function createStore({ databaseUrl = process.env.DATABASE_URL } = {}) {
  if (databaseUrl) {
    throw new Error(
      "DATABASE_URL is set but no PostgreSQL store is implemented yet. " +
        "Provision the database, run db/migrations/0001–0004, then add " +
        "src/db/postgres-store.js (plan D-01). Unset DATABASE_URL to run on " +
        "the in-memory store."
    );
  }
  return createMemoryStore();
}
