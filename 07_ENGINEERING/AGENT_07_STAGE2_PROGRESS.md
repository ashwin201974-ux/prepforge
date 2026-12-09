# AGENT 07 — STAGE 2 PROGRESS: Credential-Free Backend Scaffold

**Agent:** 07 — Blueprint (Technical Architect)
**Branch:** `arena/631aa889-prepforge` (from `6a790f1`)
**Date:** 2026-12-08
**Status:** Stage 2 scaffold **implemented and tested locally**. Nothing deployed. No credentials used.
**Updated 2026-12-08 (Stage 2b):** the UX flow is now wired to the API — see `AGENT_07_STAGE2_CLIENT_NOTES.md`.
**Updated 2026-12-08 (Stage 2c):** all 15 synthetic learners are now executable fixtures and are validated against the engine — see `AGENT_07_SCORING_VALIDATION_PACKET.md`. Test count is **124**, all passing.
**Governed by:** `07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md` (Stage 1, 721 lines), `PROJECT_CONSTITUTION.md`, `DECISIONS.md` (DEC-PENDING-2 resolved, DEC-004), `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md`, `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md`.

---

## 1. What was completed

The smallest safe backend from the Stage 1 plan now exists as a **runnable, zero-dependency Node.js service** plus a **complete, reviewable PostgreSQL migration set**. The learner-facing contract (15 slots, forward-only, confidence gate, hidden readiness) is enforced server-side, and the deterministic engine is the single source of scoring.

| Layer | File | State |
|---|---|---|
| Locked instrument (code) | `src/lib/questions.js` | 15 questions, 60 options, confidence only on slots 5/12/15 |
| Deterministic engine | `src/lib/scoring.js` | Time classification, calibration, gated readiness, aggregations, gap rules, evidence bundle, profile |
| Ids / tokens | `src/lib/ids.js` | 256-bit opaque token, SHA-256 at rest, UUID helpers |
| Persistence | `src/db/memory-store.js`, `src/db/store.js` | In-memory store (default); factory fails closed if `DATABASE_URL` is set without a Postgres store |
| Business rules | `src/services/diagnostic.js` | Start / resume / respond / complete / profile / delete + rate limiter, `ApiError` status mapping |
| HTTP API | `src/server.js` | `node:http`, cookie handling, body caps, 7 routes, generic 404s |
| Schema | `db/migrations/0001_init_schema.sql` | 5 tables, constraints, indexes, one-correct-option partial unique index |
| Seed | `db/migrations/0002_seed_locked15.sql` | Generated from `src/lib/questions.js` by `db/scripts/gen-seed.mjs`; self-verifying `DO` block |
| Access control | `db/migrations/0003_rls_policies.sql` | Deny-by-default RLS, `FORCE ROW LEVEL SECURITY`, least-privilege roles |
| Retention | `db/migrations/0004_retention_indexes.sql` | Sweep indexes + `diagnostic_aggregates` stub (deny-all) |
| Rollbacks | `db/migrations/000{1,3,4}_rollback.sql` | Dev-only reversals |
| Client (Stage 2b) | `src/web/app.html`, `src/web/app.js` | 3 screens wired to the API; no answer key, no client-side scoring |
| Learner fixtures (Stage 2c) | `tests/fixtures/synthetic-learners.js`, `scripts/validate-learners.mjs` | P01–P15 + a D-11 probe, executable and re-runnable |
| Validation evidence | `07_ENGINEERING/validation/scoring-validation.json` | Published outcomes; drift-guarded by test V-07 |
| Tests | `tests/scoring.test.js` (42), `tests/api.test.js` (26), `tests/client.test.js` (22), `tests/client.dom.test.js` (2), `tests/validation.test.js` (32) | **124 passing** via `npm test` |

**Commands**

```bash
npm test            # 124 assertions, no install, no database
npm run validate:learners   # re-run Agent 08's P01–P15 through the engine
npm start           # http://0.0.0.0:3000  → API-backed 3-screen app
                    # http://0.0.0.0:3000/prototype → untouched UX contract reference
```

Since Stage 2b, `/` serves an API-backed client (`src/web/`) that renders server-scored profiles. `06_UX/prototype.html` is unchanged and remains the visual contract; the four additive UI decisions it introduces are listed for Agent 06 sign-off in `AGENT_07_STAGE2_CLIENT_NOTES.md` §4.

---

## 2. Key findings

### 2.1 The API contract survived contact with the code (fact)

All Stage 1 §5 semantics are implemented and asserted over real HTTP, including the error taxonomy the plan specified:

| Case | Behaviour | Test |
|---|---|---|
| Start | `201`, `pf_anon` = 43-char base64url, `HttpOnly; SameSite=Lax; Max-Age=30d` | I-01 |
| Question payload | No `is_correct`, no `explanation`, no dimension codes, no token echo | I-01 |
| Unknown body field | `400 unknown_field` | I-01 |
| Resume mid-flow | Next unanswered slot, no partial profile (F-R9) | I-02 |
| Future slot | `422 out_of_order` + `expected_slot` | I-03 |
| Re-answer, same payload | `200 idempotent: true` | I-03 |
| Re-answer, different option | `409 already_answered` | I-03 |
| Foreign option id | `400 invalid_option` | I-03 |
| Confidence on slot 1 | `400 confidence_not_allowed` | I-03 |
| Missing confidence on slot 5 | `400 confidence_required` | I-03 |
| Missing token | `404 not_found` (never `403`) | I-03 |
| Complete at 1/15 | `422 incomplete` + `answered_count` | I-04 |
| Complete twice | `200 already_completed`, identical profile | I-04 |
| Other learner's profile | `404` (IDOR blocked) | I-05 |
| `DELETE` profile | `200 deleted`, session gone | I-05 |

### 2.2 The prototype and the engine disagreed; the engine wins (fact + resolution)

The prototype (`06_UX/prototype.html`) surfaces a strength at topic accuracy ≥ 0.67 and a gap at < 0.5. That is a **topic-level display rule**, not the engine's diagnostic gap rules (D1 < 0.5 knowledge, D1 ≥ 0.6 & D3 < 0.5 application, ≥ 2 `SPEED_GAP`, consistency drop > 0.4). `scoring.js` keeps both: engine gaps drive `probable_gaps`/practice recommendations, the 0.67/0.5 band drives the topic lists, and a **developing band [0.50, 0.67)** was added so borderline topics are neither praised nor flagged (F-R5). No threshold from DEC-PENDING-2 changed.

### 2.3 Signal-count discrepancy is real and documented, not patched (fact)

`03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` states D1×4 and D4×4 signals. Counting **primary + secondary** as the framework instructs yields:

| Dimension | n | Slots |
|---|---|---|
| D1 | **5** | Q1, Q4, Q5, Q9 primary; Q6 secondary |
| D2 | 2 | Q2, Q7-sec |
| D3 | 4 | Q3, Q6, Q11, Q15 primary |
| D4 | **5** | Q4-sec, Q7, Q11-sec, Q13-sec, Q15-sec |
| D5 | 4 | Q3-sec, Q8, Q10, Q14-sec |
| D6 | 3 | Q2-sec, Q10-sec, Q12 |
| D7 | **3** | confidence slots 5, 12, 15 (derived, not primary/secondary) |
| D8 | 1 | Q13 |
| D9 | 2 | Q8-sec, Q14 |

Per **D-04 (follow-up, not a threshold change)** the code follows the framework and the tests assert the computed counts. Consequence to flag to Agent 02/03: D8 rests on a **single item** and D4 carries five, so D4 evidence is ~5× heavier than D8 in any blended view. This is a content-balance question for the question set, not a scoring bug.

### 2.4 F-R2 and F-R1 are neutralised in code, not in prose (fact)

- **F-R2** (consistency gap inferred from one hard item): the consistency gap is now labelled *"based on a single hard item"* whenever H n < 2, and only `probable`.
- **F-R1** (readiness rewards guessers): readiness stays gated at answered ≥ 12 **and** accuracy ≥ 0.40, and is **never** returned by any endpoint. `readiness leaked? → False` verified live against a real HTTP flow, plus a test that scans the profile for the string.

### 2.5 Zero dependencies held (fact)

`package.json` has no `dependencies` block. Tests use `node:test`, the server uses `node:http`, ids use `node:crypto`. Node v22.22.3 runs the whole suite in ~0.8 s.

---

## 3. Decisions recommended

| ID | Recommendation | Why now |
|---|---|---|
| **D-01 (carry)** | Choose the PostgreSQL host **before** writing `src/db/postgres-store.js`. Recommendation: managed Postgres (Supabase or equivalent) with the app connecting as `prepforge_app` under RLS. | The migrations are ready and provider-neutral; the adapter is the only missing durable piece and it cannot be meaningfully written or verified without an instance. `createStore()` fails closed until then. |
| **D-09 (new)** | Keep `readiness` **stored, never returned** until pilot calibration exists. Revisit only with real data. | Control Tower already flagged thresholds as locked-without-validation. Storing it preserves auditability without exposing an unvalidated number. |
| **D-10 (new)** | Approve the **30-day in-progress / 90-day completed** retention defaults as the shipped policy, and ship the `DELETE /api/profile/:sessionId` affordance now. | The affordance is implemented and tested; retention SQL exists but must run as the privileged role. Shipping deletion costs nothing and removes a privacy objection before any pilot. |
| **D-11 (new)** | Accept `mid` confidence as "confident" (current code) **or** exclude `mid` from calibration. | Framework §9 says high/mid = confident. Live flow shows `mid` answers can trigger an overconfidence note, which may read as harsh for genuinely-unsure learners who pick the middle option. Cost of change is one line in `computeCalibration`; needs an owner call, not an agent guess. |
| **D-12 (new)** | Defer AI interpretation (already in plan §7). `evidence_json` is stored and versioned, so AI can be added later without re-scoring. | No provider credential is needed for anything in this delivery. |

---

## 4. Conflicts, risks, and open gaps

| Risk | Severity | Mitigation in this delivery | Still needed |
|---|---|---|---|
| **No database adapter exists** — the API runs on memory only | **High for deploy, none for demo** | `createStore()` throws a clear error if `DATABASE_URL` is set, so a cloud deploy cannot silently lose learner data | Owner-provisioned instance + `postgres-store.js` (D-01) |
| **Migrations never executed** — no PostgreSQL binary in this environment | **High** | SQL is standard PG 14+, idempotent, with a self-verifying seed `DO` block | Run `0001`–`0004` on a scratch instance; report the first-run result before pilot |
| **RLS requires `set_config` per transaction** — the memory store mirrors the rule in code, not in the database | Medium | Service layer enforces ownership on every call; RLS is defense-in-depth behind it | Adapter must set `app.anon_token_hash` / `app.set_version` per transaction, and needs a negative test (wrong token cannot read rows even when the API check is bypassed) |
| **Rate limits are in-memory, single process** | Medium | Fixed-window limiter with a hard cap on map size; `429` tested | Move to shared counters if the API scales horizontally (D-07 values still unapproved) |
| **Thresholds unvalidated** (Control Tower note) | Medium | Readiness hidden; every gap says "probable"; disclaimer on every profile | Pilot data before publication of any number |
| **D4 five-signal weight vs D8 single item** | Medium | Documented §2.3; no threshold changed | Agent 02/03 to rebalance or explicitly accept |
| **Cookie-only identity is unrecoverable** on a cleared browser | Low-Medium | Resume works within the token lifetime; retake creates a new session | Account claim (`POST /api/auth/claim-session`) stays reserved, unimplemented |
| **Prototype not wired to API** | Low | `/` serves the UX reference unchanged | A thin client (or Next.js port) is later work, tracked separately |

**Not claimed:** this is not a deployed product, it has no real learners, and no threshold has been validated. It is a tested reference implementation plus a reviewable schema.

---

## 5. Files produced

```
package.json
src/lib/questions.js          src/lib/scoring.js         src/lib/ids.js
src/db/memory-store.js        src/db/store.js
src/services/diagnostic.js    src/server.js
src/web/app.html              src/web/app.js
tests/scoring.test.js         tests/api.test.js
tests/client.test.js          tests/client.dom.test.js      tests/validation.test.js
tests/fixtures/synthetic-learners.js         scripts/validate-learners.mjs
07_ENGINEERING/validation/scoring-validation.json
07_ENGINEERING/AGENT_07_SCORING_VALIDATION_PACKET.md
db/scripts/gen-seed.mjs
db/migrations/0001_init_schema.sql        0001_rollback.sql
db/migrations/0002_seed_locked15.sql
db/migrations/0003_rls_policies.sql       0003_rollback.sql
db/migrations/0004_retention_indexes.sql  0004_rollback.sql
07_ENGINEERING/AGENT_07_STAGE2_PROGRESS.md   (this file)
```

Carried from Stage 1: `07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md` (the approved sequence; unchanged).

---

## 6. Dependencies (owner action required, in order)

1. **PostgreSQL instance** (local Docker or managed) — nothing else can be verified until it exists. No credentials in chat; the owner provisions and places them in the deployment environment.
2. **Run `db/migrations/0001`–`0004`** as `prepforge_migrator`; confirm the seed `DO` block reports 15 questions / 60 options / 15 correct.
3. **Choose runtime roles** and grant `prepforge_app` to a login role; keep DELETE with the migrator (see comments at the end of `0003`).
4. **Approve D-09, D-10, D-11** (readiness exposure, retention defaults, `mid` confidence) — all are one-line changes if the owner chooses differently.
5. **Decide D-01** (host) so `postgres-store.js` can be written against a real instance.
6. **Agent 02/03 input** on the D4-heavy / D8-single-item imbalance (§2.3).

No step above requires a secret in this conversation, and no provider SDK is needed for any of the delivered code.

---

## 7. Next action

**Blocked-on-owner for real database work; not blocked for everything else.**

Stages 2b (API wiring) and 2c (learner validation) are **done**. Three tracks remain:

1. **Agent 08 + Agent 05 + owners:** answer the six questions and the four findings in `AGENT_07_SCORING_VALIDATION_PACKET.md` §6/§4 — especially D-11 (mid = confident?), D-13 (mute interpretive copy when the gate fails), F-2 (consistency gap on one item) and F-3 (single-item strengths). Each is a small conditional plus a fixture re-run.
2. **Agent 06 sign-off** on the four additive UI decisions (A-1 resume, A-2 developing band, A-3 loading/retry, A-4 server disclaimer) — `AGENT_07_STAGE2_CLIENT_NOTES.md` §4 — then one human browser pass.
3. **Owner-gated backend completion:** provision PostgreSQL (D-01), run `db/migrations/0001–0004`, implement and verify `src/db/postgres-store.js`, then move rate limits to shared counters.

No step needs a secret in chat, and nothing in the current build requires a provider credential.
