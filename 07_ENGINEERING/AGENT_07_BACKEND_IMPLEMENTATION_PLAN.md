# 07 — Backend Implementation Plan (Stage 1: Plan Only)

**Agent 07 · Blueprint · Technical Architect**
**Status: PLAN ONLY — awaiting explicit owner approval. No implementation until approved.**
**Date:** 2026-12-08 · **Branch:** `arena/631aa889-prepforge` · **Base:** `6a790f1`
**Consumes:** `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md`, `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` (LOCKED v1), `04_VERIFICATION/QUESTION_QA_PROTOCOL.md`, `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md`, `06_UX/UX_PROTOTYPE_NOTES.md` + `06_UX/prototype.html`, `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md`, `08_REDTEAM/SYNTHETIC_LEARNERS_V1.md`
**Governance:** `PROJECT_CONSTITUTION.md`, `CURRENT_STATE.md`, `DECISIONS.md`, `TASK_BOARD.md`, `AGENT_PROTOCOL.md`

> **Stage 1 gate (binding):** This document is a design plan only. It does **not** create application code, migrations, dependencies, or provider configuration. It does **not** request, assume, or store any secrets or credentials. Implementation (Stage 2) begins only after the Product Owners explicitly approve this plan (see §14 decision points and §16 next action).

---

## 0. How to read this plan

| Section | What it answers |
|---|---|
| §1–§2 | Current state (fact) and design principles for the *smallest safe* backend |
| §3–§9 | Proposed design: anonymous sessions, schema, API, deterministic scoring, profile retrieval, access controls/RLS, retention |
| §10 | Migration plan (versioned, reversible, local-first) |
| §11 | What can be built **without** provider credentials vs what **requires owner setup** |
| §12 | Test plan (including Agent 08 synthetic learners P01–P15) |
| §13 | Risks and open Redline findings F-R2…F-R10 |
| §14 | Decision points requiring owner approval (D-01…D-08) |
| §15–§16 | Build sequence, dependencies, and next action |

**Conventions:** *Fact* = stated in a locked repo artifact. *Proposal* = Agent 07 recommendation in this plan, not yet locked. *Decision point* = requires explicit owner approval before Stage 2.

**Non-goals for MVP backend (per Constitution §6 and 07 §5):** practice engine, full question bank, other branches, mobile app, gamification, company-specific library, premium/ads/Stripe, adaptive testing, social, institutional dashboard, certificates, AI-generated content. This plan designs only: anonymous sessions, question/response persistence, deterministic server-side scoring, profile retrieval, retention, and access controls/RLS.

---

## 1. Current state — fact

1. **No application exists yet.** There is no `src/` directory, no database, no API persistence, no auth, and no AI integration configured. The MVP is **local-only**: the only runnable artifact is `06_UX/prototype.html`, a single self-contained HTML file that computes a profile **client-side** in the browser from the locked 15.
2. **The locked instrument is fixed.** `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` is the single source of truth: 15 slots, one candidate per slot (S1-C1 … S15-C1), Sentinel F-01 fix applied to S15-C1, S13-C3 excluded. Confidence is collected on **slots 5, 12, 15 only** (DEC-007). Signal coverage: D1×4, D2×2, D3×4, D4×4, D5×4, D6×3, D7×3, D8×1, D9×2.
3. **The intelligence layer is specified.** `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` defines the deterministic pipeline: raw responses → objective metrics → gap engine (rule-based) → evidence bundle (JSON) → AI interpretation → profile. Core rule (Constitution §4, DEC-004): **the application computes objective metrics; AI interprets; AI never invents scores.**
4. **Thresholds and display are owner-locked (DEC-PENDING-2, resolved).** Time ratios 1.3 / 1.8, calibration adjustments ±0.08 / ±0.03, gap cutoffs (D1<0.5, D1≥0.6 & D3<0.5, speedGap≥2, consistency drop >0.4), evidence floor 0.40 / 12 items. **Readiness number is computed but HIDDEN in MVP** — the result screen shows only strengths / gaps / calibration note / recommended practice. Control Tower risk note stands: thresholds are locked *without pilot data* and must be revisited if Phase 11–13 shows misclassification.
5. **Readiness gating is fixed (F-R1 resolved).** If `answered < 12` OR `accuracy < 0.40`, readiness = `null`. Calibration only modulates *earned* accuracy. Applied in 05 §2.5, 07 §7, and the prototype.
6. **Recommended stack is a recommendation, not a lock.** 07 §2 proposes Next.js App Router + TypeScript, Tailwind, PostgreSQL via Supabase, Supabase Auth, Vercel, Claude/OpenAI for AI interpretation, Plausible/PostHog for analytics. **No provider has been provisioned and no credentials exist.** This plan keeps the design provider-neutral (PostgreSQL + HTTPS API) and treats provider selection as decision point D-01.
7. **Open Redline findings remain:** F-R2 (consistency rests on one hard item), F-R3 (single-diagnostic instability), F-R4 (speed gap vs overthinking), F-R5 (0.5–0.65 threshold blindness), F-R6 (blended score hides aptitude/technical split), F-R7 (AI output needs schema validation), F-R8 (recommendation must distinguish speed vs knowledge gaps), F-R9 (no resume/partial profile), F-R10 (reading-comprehension confound). See §13 for how this plan addresses each without unilaterally changing locked thresholds.

**Implication:** The backend's job is to move scoring and persistence from the browser (prototype) to the server, deterministically and safely, while preserving the locked instrument and engine exactly. Nothing in this plan changes questions, thresholds, or UX copy.

---

## 2. Design principles — smallest safe backend

1. **Server is the source of truth.** The server — never the client — determines `is_correct`, computes metrics, applies gap rules, and generates the profile. Client-submitted correctness, scores, or gap labels are ignored/rejected.
2. **Anonymous-first, account-optional.** A learner completes the full diagnostic without login (07 §9–§10). Accounts, when they arrive, *claim* an existing anonymous session; they are never required to start one.
3. **No PII in MVP.** The diagnostic collects only assessment evidence (answers, confidence, timing). No name, email, phone, or free-text is stored in MVP tables. This keeps the privacy surface minimal and retention simple.
4. **Deterministic before generative.** MVP ships the deterministic profile (strengths / probable gaps / calibration note / recommended practice derived by rules). AI interpretation is **deferred** — no LLM provider dependency in MVP backend (see §7). The evidence bundle is stored so AI can be added later without re-collecting data.
5. **Deny by default.** Every table has RLS enabled with no permissive default. All reads/writes go through server-side authorization checks; RLS is defense-in-depth, not the only control.
6. **Minimal schema, versioned questions.** Five core tables (§4). Question content is versioned (`set_version`) so a future question change never corrupts historical scoring.
7. **Local-first, provider-neutral.** Schema, scoring, and tests must run against a local PostgreSQL with **zero cloud credentials**. Cloud provisioning is a separate, owner-gated step (§11).
8. **Honest claims only.** All gap/profile language uses "probable / suggests." No personality, IQ, clinical, or mastery-confirmed claims anywhere in API responses (Constitution §4).

---

## 3. Anonymous sessions — design

### 3.1 Identity model

- Each diagnostic attempt is a `diagnostic_sessions` row with a server-generated UUID `id` and a **nullable** `user_id` (null = anonymous).
- On first `POST /api/diagnostic/start`, the server generates a **256-bit opaque session token** (cryptographically random), stores only its **SHA-256 hash** (`anon_token_hash`) in the database, and returns the raw token **once** in an `httpOnly; Secure; SameSite=Lax` cookie (`pf_anon`). The raw token is never stored, logged, or returned in response bodies.
- The cookie is the *only* credential for anonymous access. There is no username/password, no email, no device fingerprint in MVP.
- Session token lifetime: **30 days** from issuance, sliding on activity (proposal; see D-03). Expired tokens cannot read or write; the learner starts a new session. Tokens are rotatable (server can issue a fresh token on `start` if the presented token is invalid/expired).

### 3.2 Lifecycle

```
start → in_progress (responses accumulate, forward-only by slot)
      → completed (all 15 answered → scoring runs → profile generated)
      → abandoned/expired (in_progress past retention → purged per §9)
      → claimed (optional, later: user_id set on signup, token retained until claim completes)
```

- **Forward-only (UX contract, 06 §2):** responses must arrive in slot order 1→15. The server enforces this: a response for slot *N* is accepted only if slots 1…N−1 already have responses and slot *N* has none. No "back" edits in MVP. (Decision point D-06 if owners want post-completion review.)
- **Resume (F-R9 mitigation, proposal):** because the anon cookie persists, a learner who closes the tab mid-diagnostic and returns within the token lifetime resumes at the next unanswered slot via `GET /api/diagnostic/session` (see §5). No partial profile is generated until completion; an abandoned session simply expires. This closes F-R9 without changing the forward-only rule.
- **Idempotency:** `POST /api/diagnostic/respond` is idempotent per `(session_id, question_id)`. A retried request with the same payload returns the stored response; a conflicting payload for an already-answered slot returns `409`. This makes double-taps and network retries safe.
- **Retake:** a completed session is immutable. "Retake diagnostic" creates a **new** session (new token + new row). Historical profiles remain retrievable by their own session id + token. No overwriting.

### 3.3 Claim-on-signup (future, not MVP)

When accounts arrive (post-MVP), `POST /api/auth/claim-session` will set `user_id` on the anonymous session after verifying the anon token, then optionally rotate the token. Until then, `user_id` stays null and RLS/API checks rely solely on `anon_token_hash`. This plan reserves the column and the claim endpoint shape but does **not** implement auth in MVP.

### 3.4 Abuse controls (proposal, no provider dependency)

- Per-token and per-IP rate limits on `start` / `respond` / `complete` (e.g., start: 10/hour/IP; respond: 60/minute/token). Limits are enforced in server code with in-memory or DB counters; exact values are D-07.
- `time_ms` is validated server-side: must be a positive integer ≤ 30 minutes, and the server records its own `server_received_at`. Implausibly fast submissions (<500 ms) are stored but flagged `time_flag = 'suspicious_fast'` for analytics; they are not silently dropped (dropping would bias the evidence).
- Session enumeration is prevented: session UUIDs are unguessable, and every session-scoped endpoint requires the anon token (or authenticated `user_id` match). A wrong/missing token returns a generic `404` (not `403`) to avoid leaking existence.

---

## 4. Proposed schema (PostgreSQL)

Provider-neutral PostgreSQL. Types below are the *proposal* for Stage 2 DDL; no migration files are created in Stage 1. All tables use `uuid` primary keys (`gen_random_uuid()`), `timestamptz` timestamps, and `CHECK` constraints. Enums are implemented as `CHECK (col IN (...))` text columns to keep migrations simple and portable (no provider-specific enum types).

### 4.1 `questions` — locked instrument content (versioned)

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid PK` | Stable internal id; also store `candidate_code` (e.g. `S5-C2`) for traceability to 03b |
| `slot` | `int NOT NULL UNIQUE` | 1–15 within a `set_version` |
| `set_version` | `text NOT NULL` | e.g. `'diag-v1'`; part of unique key `(set_version, slot)` |
| `style` | `text NOT NULL` | Genre label shown to learner (e.g. `Technical concept`) — never the measured dimension |
| `subject` | `text NOT NULL` | e.g. `Mechanical`, `Aptitude`, `Reasoning` |
| `topic` | `text NOT NULL` | e.g. `Thermodynamics`, `Time & Work` |
| `subtopic` | `text` | e.g. `First law`, `Carnot` |
| `difficulty` | `text NOT NULL CHECK IN ('E','M','H')` | |
| `expected_time_sec` | `int NOT NULL CHECK > 0` | From 03b (e.g. 45, 50, 60, 20, 90) |
| `question_text` | `text NOT NULL` | Full stem as in 03b/prototype |
| `primary_signal` | `text NOT NULL CHECK IN ('D1'..'D9')` | Q15 is `D3` with secondary `D4` (see note) |
| `secondary_signal` | `text CHECK IN ('D1'..'D9')` | Nullable (Q1, Q9 have none) |
| `concept_tested` | `text` | Short concept label |
| `common_misconception` | `text` | Distractor rationale (from 03 metadata) |
| `explanation` | `text NOT NULL` | Post-completion explanation (never sent pre-completion) |
| `source` | `text` | Candidate provenance |
| `verification_status` | `text NOT NULL` | e.g. `verified` (Sentinel pass) |
| `is_locked` | `bool NOT NULL DEFAULT true` | Only locked rows are served |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | |

**Constraints:** `UNIQUE (set_version, slot)`. Only one `set_version` is `is_active` at a time (enforced by application + partial unique index on a `set_versions` registry table, or by a single-row config — see §10).

### 4.2 `question_options` — four options per question

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid PK` | |
| `question_id` | `uuid NOT NULL FK → questions.id ON DELETE RESTRICT` | |
| `position` | `int NOT NULL CHECK IN (0,1,2,3)` | 0=A, 1=B, 2=C, 3=D |
| `option_text` | `text NOT NULL` | |
| `is_correct` | `bool NOT NULL` | Exactly one `true` per question (enforced by partial unique index) |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | |

**Security note:** `is_correct` and `explanation` are **never** returned by the question-serving API before completion. The API joins options but strips correctness fields.

### 4.3 `diagnostic_sessions` — one row per attempt

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid PK` | Returned to client; unguessable |
| `user_id` | `uuid NULL` | Null = anonymous. No FK to an auth table in MVP (reserved for claim-on-signup) |
| `anon_token_hash` | `text NOT NULL UNIQUE` | SHA-256 hex of the opaque token; raw token never stored |
| `set_version` | `text NOT NULL FK → questions.set_version` | Pins the session to the question set it started with |
| `status` | `text NOT NULL CHECK IN ('in_progress','completed','abandoned') DEFAULT 'in_progress'` | |
| `started_at` | `timestamptz NOT NULL DEFAULT now()` | |
| `completed_at` | `timestamptz NULL` | Set on completion |
| `answered_count` | `int NOT NULL DEFAULT 0 CHECK 0..15` | Denormalized for cheap resume/retention queries; kept in sync transactionally |
| `last_activity_at` | `timestamptz NOT NULL DEFAULT now()` | Updated on each response; drives expiry/retention |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | |

**Indexes:** `UNIQUE (anon_token_hash)`, `INDEX (status, last_activity_at)` for retention sweeps, `INDEX (user_id)` for future claim/history queries.

### 4.4 `responses` — one row per answered slot

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid PK` | |
| `session_id` | `uuid NOT NULL FK → diagnostic_sessions.id ON DELETE CASCADE` | |
| `question_id` | `uuid NOT NULL FK → questions.id ON DELETE RESTRICT` | |
| `selected_option_id` | `uuid NOT NULL FK → question_options.id ON DELETE RESTRICT` | Must belong to `question_id` (validated server-side) |
| `selected_position` | `int NOT NULL CHECK 0..3` | Denormalized snapshot (option order at answer time) |
| `is_correct` | `bool NOT NULL` | **Computed server-side** from `question_options.is_correct`; client value ignored |
| `confidence` | `text NULL CHECK IN ('high','mid','low')` | Non-null **only** for slots 5, 12, 15; null otherwise (server-enforced) |
| `time_ms` | `int NOT NULL CHECK > 0` | Client-measured duration; validated/clamped server-side |
| `time_flag` | `text NOT NULL DEFAULT 'ok' CHECK IN ('ok','suspicious_fast','suspicious_slow')` | Server-set quality flag |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | Server receipt time |

**Constraints:** `UNIQUE (session_id, question_id)`. **Indexes:** `(session_id, created_at)`.

### 4.5 `learner_profiles` — deterministic output (one per completed session)

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid PK` | |
| `session_id` | `uuid NOT NULL UNIQUE FK → diagnostic_sessions.id ON DELETE CASCADE` | One profile per session |
| `user_id` | `uuid NULL` | Copied from session at completion (for future claim queries) |
| `evidence_json` | `jsonb NOT NULL` | Full objective evidence bundle per 05 §4 (see §6.4) |
| `snapshot_json` | `jsonb NOT NULL` | Deterministic profile: strengths, probable gaps, calibration note, recommended practice, disclaimer |
| `readiness` | `int NULL CHECK 0..100` | Gated value (null when evidence floor fails). **Computed but NOT returned in MVP API** (DEC-PENDING-2) |
| `model_version` | `text NOT NULL` | e.g. `'engine-v1'` — pins the scoring code version for reproducibility |
| `generated_at` | `timestamptz NOT NULL DEFAULT now()` | |

**Why two JSON columns:** `evidence_json` is the auditable objective input (reproducible, AI-ready); `snapshot_json` is the learner-facing deterministic output. Keeping both lets future AI interpretation (F-R7) be validated against evidence without re-scoring.

### 4.6 Seed data — locked 15 (from 03b + prototype)

Stage 2 seeds exactly the 15 rows below (`set_version = 'diag-v1'`). Question text and options are taken verbatim from 03b as rendered in `prototype.html`. Correct positions: Q1 B, Q2 B, Q3 B, Q4 A, Q5 A, Q6 B, Q7 B, Q8 B, Q9 B, Q10 C, Q11 B, Q12 B, Q13 B, Q14 B, Q15 C.

| Slot | Candidate | Style | Subject / Topic | Diff | Exp. (s) | Primary | Secondary | Conf |
|---|---|---|---|---|---|---|---|---|
| 1 | S1-C1 | Technical concept | Mechanical / Thermodynamics (First law) | E | 45 | D1 | — | |
| 2 | S2-C2 | Short numerical | Aptitude / Time & Work | E | 50 | D2 | D6 | |
| 3 | S3-C1 | Real-world scenario | Mechanical / Eng. Mechanics (Kinematics) | M | 60 | D3 | D5 | |
| 4 | S4-C1 | Conceptual distinction | Mechanical / SOM (Stress–Strain) | M | 50 | D1 | D4 | |
| 5 | S5-C2 | Problem + confidence | Mechanical / Thermodynamics (Carnot) | M | 55 | D1 | D7 | ✅ |
| 6 | S6-C1 | Engineering application | Mechanical / TOM (Gear trains) | M | 55 | D3 | D1 | |
| 7 | S7-C3 | Logic / pattern | Reasoning / Syllogism | M | 50 | D4 | D2 | |
| 8 | S8-C1 | What would you do first? | Mechanical / SOM (Beam deflection) | M | 50 | D5 | D9 | |
| 9 | S9-C1 | Technical concept | Mechanical / TOM (Kinematic pairs) | M | 45 | D1 | — | |
| 10 | S10-C2 | Multi-step problem | Aptitude / Compound Interest | M | 60 | D5 | D6 | |
| 11 | S11-C1 | Unfamiliar scenario | Mechanical / Fluid Mechanics (Buoyancy) | M | 55 | D3 | D4 | |
| 12 | S12-C1 | Timed challenge | Aptitude / Percentage | E | 20 | D6 | D7 | ✅ |
| 13 | S13-C1 | Error-analysis | Mechanical / Thermodynamics (Carnot error) | M | 55 | D8 | D4 | |
| 14 | S14-C1 | Learning-behaviour | Learning / Error recovery | E | 40 | D9 | D5 | |
| 15 | S15-C1 | Hard unfamiliar | Mechanical / Eng. Mechanics (Incline+friction) | H | 90 | D3 | D4 | ✅ |

*Q15 note:* 03b lists primary as `D3/D4`. For storage, primary = `D3`, secondary = `D4` (both count toward their dimensions in scoring; see §6). The seed must be verified against 03b text before Stage 2 (Sentinel F-01 fix: μ_s = 0.3, answer C).

### 4.7 What is deliberately NOT in the schema

- No `users` table (auth deferred; `user_id` is a reserved UUID with no FK in MVP).
- No `practice_*` tables (future phase).
- No `ai_*` tables (AI deferred; `evidence_json` is the future AI input).
- No analytics/events tables (deferred to D-08; MVP logs only server-side operational events).
- No free-text or PII columns anywhere.

---

## 5. API design

Base path: `/api`. All endpoints are JSON. All session-scoped endpoints require the `pf_anon` cookie (or, post-MVP, an authenticated session with matching `user_id`). Errors use a consistent envelope: `{ "error": { "code": "…", "message": "…" } }` with no stack traces or internal details.

### 5.1 `POST /api/diagnostic/start`

- **Request:** `{ "set_version"?: "diag-v1" }` (optional; defaults to active set). No body fields are trusted for identity.
- **Behavior:** Creates a `diagnostic_sessions` row (`in_progress`, `answered_count=0`), generates the opaque token, sets the `pf_anon` cookie, returns the first question.
- **Response `201`:** `{ "session_id": "…", "set_version": "diag-v1", "question": { "slot": 1, "style": "…", "subject": "…", "topic": "…", "question_text": "…", "options": [{ "id": "…", "position": 0, "option_text": "…" }, …], "requires_confidence": false, "expected_time_sec": 45 } }`
- **Never returned:** `is_correct`, `explanation`, `primary_signal`, `secondary_signal`, `concept_tested`.
- **Errors:** `429` rate-limited; `400` unknown `set_version`.

### 5.2 `GET /api/diagnostic/session` (resume)

- **Behavior:** Validates the anon token, returns session status + next unanswered slot (or completion state). This powers F-R9 resume.
- **Response `200`:** `{ "session_id": "…", "status": "in_progress", "answered_count": 7, "next_slot": 8, "question": { … } }` or `{ "status": "completed", "profile_url": "/api/profile/…" }`.
- **Errors:** `404` unknown/expired token (generic, no existence leak).

### 5.3 `POST /api/diagnostic/respond`

- **Request:** `{ "session_id": "…", "question_id": "…", "selected_option_id": "…", "confidence"?: "high"|"mid"|"low", "time_ms": 41000 }`
- **Server validation (all enforced, in order):**
  1. Token matches session; session is `in_progress`.
  2. `question_id` belongs to the session's `set_version` and is the **next expected slot** (forward-only).
  3. `selected_option_id` belongs to `question_id`.
  4. `confidence` present **iff** the slot requires it (5, 12, 15); absent otherwise. Invalid confidence on non-confidence slots → `400`.
  5. `time_ms` is a positive integer ≤ 1,800,000; clamped/flagged per §3.4.
- **Behavior:** Looks up `is_correct` server-side, inserts the `responses` row, increments `answered_count` / `last_activity_at` in the same transaction. Returns the next question (or completion signal on slot 15).
- **Response `200`:** `{ "accepted": true, "answered_count": 8, "next_question": { … } }` — **no correctness feedback** (the learner never sees "8/15" mid-flow, per 06 §1).
- **Errors:** `400` validation, `404` bad token/session, `409` already answered (idempotent retry returns stored state), `422` out-of-order slot, `429` rate-limited.

### 5.4 `POST /api/diagnostic/complete`

- **Request:** `{ "session_id": "…" }` (called automatically after slot 15 is accepted; also safe to call idempotently).
- **Behavior:** If `answered_count < 15`, returns `422` with `answered_count` (no partial profile). If complete, runs the deterministic scoring pipeline (§6) **server-side in the same request** (synchronous; 15 rows is trivial compute), inserts `learner_profiles`, flips session to `completed`, returns the profile.
- **Response `200`:** the profile payload (see §5.5). Idempotent: a second call returns the stored profile without re-scoring.
- **Errors:** `404`, `422` incomplete, `409` already completed (returns stored profile).

### 5.5 `GET /api/profile/[sessionId]`

- **Authorization:** Anon token must match the session's `anon_token_hash`, OR (post-MVP) authenticated `user_id` must match. Otherwise generic `404`.
- **Response `200` (MVP, deterministic only):**
  ```json
  {
    "session_id": "…",
    "set_version": "diag-v1",
    "model_version": "engine-v1",
    "disclaimer": "Provisional. Based on one short diagnostic; more evidence needed.",
    "strengths": [{ "area": "Thermodynamics", "evidence": "D1 acc 0.75 on 4 items" }],
    "probable_gaps": [{ "type": "application_gap", "area": "SOM application", "why": "…", "priority": "medium-high" }],
    "calibration_note": "…",
    "recommended_practice": [{ "area": "…", "count": 3, "mode": "practice", "reason": "…" }],
    "progression": "After practice set, re-take to confirm gaps."
  }
  ```
- **Explicitly absent in MVP:** `readiness` (computed server-side, stripped from the response per DEC-PENDING-2). No dimension labels (D1…D9) are exposed to the learner; `area` uses topic names. All gap language uses "probable."
- **Errors:** `404` not found / not authorized / not completed.

### 5.6 Future endpoints (reserved, not implemented in MVP)

- `POST /api/auth/claim-session` — claim anonymous session on signup (D-02).
- `POST /api/practice/start` — personalized practice (out of MVP scope).
- `DELETE /api/profile/[sessionId]` — learner-initiated deletion (retention §9; recommended even in MVP as a privacy affordance — see D-03).

### 5.7 Cross-cutting API rules

- **No client-trusted fields:** `is_correct`, scores, gaps, and profile text are never accepted from the client.
- **Content-Type / size limits:** JSON only, 32 KB body cap.
- **CORS:** same-origin only in MVP (no cross-origin API consumers).
- **Logging:** server logs `session_id`, `slot`, `status`, `latency` — never raw tokens, never full answer payloads at info level.

---

## 6. Deterministic server-side scoring — specification

This section is the normative port of `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` §§2–3 + `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` §7, with the DEC-PENDING-2 locked constants. **No threshold changes are proposed in this plan.** Where Redline findings suggest refinements (F-R2, F-R4, F-R5), they are implemented as *additional evidence fields and conservative labeling*, not as threshold changes, unless owners approve via D-04.

### 6.1 Inputs (server-read, never client-supplied)

For each of the 15 responses joined to its question: `slot`, `topic`, `difficulty`, `expected_time_sec`, `primary_signal`, `secondary_signal`, `is_correct` (server-computed), `confidence` (slots 5/12/15), `time_ms`.

### 6.2 Per-question time classification (locked)

```
ratio = time_ms / (expected_time_sec * 1000)
if skipped (no response):            NO_EVIDENCE
elif ratio <= 1.3 and correct:       EFFICIENT
elif 1.3 < ratio <= 1.8 and correct: NORMAL
elif ratio > 1.8 and difficulty in (E,M) and correct: SPEED_GAP
elif ratio > 1.8 and difficulty == H and correct:     CAREFUL_HARD
elif ratio > 1.8 and wrong:          SLOW_WRONG
else (wrong, ratio <= 1.8):          WRONG_NORMAL   (prototype-equivalent; counted in accuracy, not time gaps)
```

### 6.3 Aggregations

- `topic_accuracy`: per-topic `correct / answered` (topics from §4.6; e.g. Thermodynamics, SOM, TOM, Aptitude subtopics, Reasoning, Fluid Mechanics, Learning Strategy).
- `dimension`: for each D1…D9, `{ n, correct, acc }` counting **both** primary and secondary signals (Q15 counts toward D3 and D4). Dimensions with `n = 0` are omitted (never emitted as 0).
- `difficulty_perf`: `{ E, M, H }` accuracy.
- `time`: counts of `EFFICIENT / NORMAL / SPEED_GAP / CAREFUL_HARD / SLOW_WRONG`, plus `slow_easy` (SPEED_GAP on difficulty E) tracked separately (F-R4 mitigation — see §13).
- `completion = answered / 15`.

### 6.4 Evidence bundle (`evidence_json`, per 05 §4)

```json
{
  "schema_version": "1.0",
  "model_version": "engine-v1",
  "set_version": "diag-v1",
  "session_id": "…",
  "objective": {
    "topic_accuracy": { "Thermodynamics": 0.67, "SOM": 0.5 },
    "dimension": { "D1": { "n": 4, "correct": 3, "acc": 0.75 }, "D3": { "n": 4, "correct": 2, "acc": 0.5 } },
    "difficulty_perf": { "E": 1.0, "M": 0.6, "H": 0.2 },
    "time": { "SPEED_GAP": 2, "CAREFUL_HARD": 1, "EFFICIENT": 5, "slow_easy": 0 },
    "calibration": { "flag": "overconfidence_pattern", "overconf_wrong": 2, "underconf_correct": 0 },
    "gaps": [{ "type": "application_gap", "evidence": { "D1_acc": 0.75, "D3_acc": 0.4 }, "confidence": "probable" }]
  },
  "constraints": { "must_not_claim": ["personality", "IQ", "clinical", "mastery_confirmed"], "language": "en-IN", "tone": "coaching" }
}
```

### 6.5 Calibration (locked, 3 items only)

```
cell = (correct, confidence)  for slots 5, 12, 15
Correct + high → calibrated_ok | Correct + low → underconfident
Wrong + high → OVERCONFIDENT   | Wrong + low → honest_uncertain
flag = overconf_wrong >= 2 ? "overconfidence_pattern"
     : underconf_correct >= 2 ? "underconfidence_pattern"
     : "mixed/insufficient"
```

Note: the prototype counts `mid` as high-confidence for overconfidence (`high||mid`). Stage 2 must pick **one** definition and test it (proposal: `high` only counts as overconfident; `mid` is neutral — see D-04). The locked ±0.08/±0.03 adjustments are unaffected by this choice except through the flag.

### 6.6 Readiness — gated, computed, hidden (F-R1 + DEC-PENDING-2)

```
EVIDENCE_OK = (answered >= 12) AND (accuracy >= 0.40)
if NOT EVIDENCE_OK: readiness = null
else:
  calAdj = -0.08 if overconfidence_pattern
         = +0.03 if underconfidence_pattern
         =  0.00 otherwise
  readiness = round(clamp(accuracy + calAdj, 0, 1) * 100)
```

- Stored in `learner_profiles.readiness` for future/analytics use.
- **Stripped from all MVP API responses.** The learner never sees it. Any future display requires a new owner decision (D-05).
- Unit tests must prove P06/P15 (random/humble guessers) yield `null` (see §12).

### 6.7 Gap engine (locked rules, all labeled "probable")

| Gap | Rule (locked) | Conservative labeling (proposal, no threshold change) |
|---|---|---|
| Knowledge | `D1.acc < 0.5` OR any direct-topic accuracy < 0.5 | Emit with evidence `{ D1_acc, n }` |
| Application | `D1.acc >= 0.6 AND D3.acc < 0.5` | Emit with evidence `{ D1_acc, D3_acc }` |
| Speed/Efficiency | `SPEED_GAP count >= 2` | Emit with `slow_easy` count; if `slow_easy >= 2` add note "slow even on easy items — consider overthinking vs speed (F-R4)" |
| Consistency | `(E_acc − H/M_acc) > 0.4` | **F-R2 guard:** require ≥2 hard/unfamiliar signals before emitting as a *strong* gap; with only Q15 as H, emit as `probable (single-item evidence)` or suppress to "developing" (D-04) |

- **F-R5 (threshold blindness):** learners in the 0.5–0.65 band get a `developing` note ("developing — lowest areas surfaced") rather than silence. This is a labeling addition, not a cutoff change.
- **F-R6 (blended split):** the profile always surfaces topic-level strengths/gaps separately (never a single blended claim), so aptitude-vs-technical splits (P04/P05) remain visible even though readiness is hidden.
- **F-R8:** recommended practice distinguishes speed gaps (timed practice) from knowledge gaps (concept-first practice) — see §6.8.

### 6.8 Deterministic profile (`snapshot_json`, MVP — no AI)

Generated by rules from the evidence bundle (mirrors prototype `finish()` logic, server-side):

- **Strengths:** topics with accuracy ≥ 0.67 (sorted desc), each with `c/n` evidence and "probable strength" wording. If none: "No clear strength yet — practise fundamentals and retake."
- **Probable gaps:** topics with accuracy < 0.5 (sorted asc) + gap-engine types from §6.7. If none: "No major gaps flagged — keep light mixed practice."
- **Calibration note:** templated from the flag (overconfidence → "verify steps"; underconfidence → "trust your preparation"; mixed → "confidence tracked accuracy well").
- **Recommended practice:** from gaps (3 questions, practice mode, per gap, max 3 gaps) or light mixed refresher if none. Speed gaps → `mode: "timed"`; knowledge gaps → `mode: "practice"` with explanations (F-R8).
- **Disclaimer (always):** "Provisional. Based on one short diagnostic; more evidence needed." + progression note ("After practice set, re-take to confirm gaps.") — F-R3 stability language.

### 6.9 Partial / abandoned sessions

No profile is generated for `answered < 15`. `complete` returns `422`. Abandoned sessions expire per §9. This is intentional: a partial profile would violate the evidence floor and F-R3.

---

## 7. Profile retrieval and the AI boundary

- **MVP retrieval is deterministic only.** `GET /api/profile/[sessionId]` returns the `snapshot_json` generated in §6.8. There is **no LLM call, no AI provider, no AI-generated text** in MVP backend.
- **Why defer AI:** Constitution §4 requires AI to interpret *structured objective evidence* and never invent scores. The deterministic pipeline + stored `evidence_json` already satisfy the "application computes" half. Adding an LLM now would introduce a provider dependency, cost, latency, and F-R7 validation burden before the deterministic core is proven against real pilot data. Deferral is the smallest safe choice.
- **Future AI contract (reserved):** when owners approve AI (D-02/D-08), the server will send `evidence_json` to the model, receive output matching 05 §5, and **validate server-side** before storing (F-R7): reject any output containing invented numbers not in evidence, mastery-confirmed claims, or personality/IQ/clinical language. Validation failure → fall back to the deterministic snapshot. AI output would be stored as a separate versioned field, never overwriting `evidence_json`.

---

## 8. Access controls and RLS

### 8.1 Threat model (MVP)

| Threat | Control |
|---|---|
| Learner A reads Learner B's profile (IDOR) | Token/`user_id` check on every session-scoped endpoint + RLS owner policies; generic `404` on mismatch |
| Client forges `is_correct` / scores | Server recomputes from `question_options`; client correctness fields ignored |
| Answer harvesting (scraping correct answers) | `is_correct`/`explanation` never served pre-completion; forward-only order; rate limits |
| Token theft / replay | Opaque token, hash-at-rest, `httpOnly` cookie, 30-day expiry, idempotent respond |
| Session enumeration | Unguessable UUIDs + token requirement + generic `404` |
| SQL injection / mass assignment | Parameterized queries only; allowlisted request fields; unknown fields rejected |
| Direct DB access bypassing API | RLS deny-by-default; app role has least privilege; no anon DB role access to session/response/profile tables |

### 8.2 RLS policies (proposal — defense in depth behind API checks)

RLS is **enabled on all five tables** with `FORCE ROW LEVEL SECURITY`. The application connects as a non-owner role; a separate privileged role is used only for migrations and the retention sweep. Policies:

- **`questions` / `question_options`:** `SELECT` allowed for the app role **only where** `is_locked = true` AND `set_version` is the active set. No `INSERT/UPDATE/DELETE` for the app role (content changes go through migrations/seeds only).
- **`diagnostic_sessions`:** `SELECT/UPDATE` only where `anon_token_hash = current_setting('app.anon_token_hash')` (set per-request by the server after validating the cookie) OR `user_id = current_setting('app.user_id')` (post-MVP). `INSERT` allowed only via the server's `start` handler (which sets the hash). No `DELETE` for the app role (retention sweep uses the privileged role).
- **`responses`:** `INSERT/SELECT` only where the parent session passes the session policy (checked via `EXISTS` subquery on `diagnostic_sessions`). No `UPDATE/DELETE` for the app role.
- **`learner_profiles`:** `SELECT` only where the parent session passes the session policy. `INSERT` only via the server's `complete` handler. No `UPDATE/DELETE` for the app role.

**Key point:** even if an API authorization check were missed, RLS still denies cross-session access. Conversely, RLS alone is not sufficient (it cannot validate forward-only order or confidence rules) — both layers are required.

### 8.3 Server-side authorization checklist (every session-scoped handler)

1. Resolve anon token → hash → session row. Fail → `404`.
2. Verify session ownership (hash match or `user_id` match). Fail → `404`.
3. Verify session status allows the operation (`in_progress` for respond, any for profile read if completed).
4. Set `app.anon_token_hash` / `app.user_id` transaction-local settings so RLS enforces the same boundary at the DB layer.

### 8.4 Input validation summary

- `session_id` / `question_id` / `selected_option_id`: UUID format; existence + belonging checks.
- `confidence`: enum only; presence rule per slot.
- `time_ms`: integer, range-checked, flagged if implausible.
- `set_version`: allowlist (`diag-v1` in MVP).
- All other fields: rejected if present (no mass assignment).

---

## 9. Data retention, privacy, and deletion

### 9.1 What is stored (and what is not)

Stored: session UUID, token hash, set version, timestamps, answers (option id + position), server-computed correctness, confidence (3 slots), timing, evidence bundle, deterministic profile. **Not stored:** name, email, phone, IP address (beyond transient rate-limit counters), device fingerprint, free-text, or any PII. This is the complete MVP data inventory.

### 9.2 Proposed retention (decision point D-03 — owner must approve)

| Data class | Proposed retention | Action on expiry |
|---|---|---|
| In-progress anonymous sessions | 30 days from `last_activity_at` | Delete session + responses (no profile exists) |
| Completed anonymous sessions + profiles | 90 days from `completed_at` | Delete responses + profile + session; retain **anonymized aggregates only** (counts per slot/topic/dimension, no session linkage) |
| Authenticated sessions (post-MVP) | Until learner deletes account or requests deletion | Full deletion on request; aggregates retained |
| Operational logs | 30 days | Rolling purge; no tokens or full payloads |

**Rationale:** 30/90 days balances resume usefulness (F-R9) against data minimization. Anonymous data that is never claimed has no ongoing purpose after the learner has seen their profile. Aggregates (e.g., "Q5 accuracy 62% over N sessions") support threshold calibration (Phase 11–13) without retaining personal evidence.

**Legal note (proposal, not legal advice):** India’s DPDP Act 2023 treats assessment evidence as personal data when linked to an individual. The MVP's no-PII + short-retention + learner-deletion design is intended to align with DPDP data-minimization and purpose-limitation principles. Owners should confirm with counsel before public launch; this plan does not constitute legal advice.

### 9.3 Retention mechanism

- A scheduled sweep (daily) deletes expired rows in FK order (`responses` → `learner_profiles` → `diagnostic_sessions`) using the privileged role, in batches (e.g., 500 rows) to avoid long locks.
- Aggregates are computed **before** deletion and stored in a separate `retention_aggregates` table (or exported file) with no session linkage. (Table design deferred to Stage 2; the requirement is recorded here.)
- **Learner-initiated deletion:** `DELETE /api/profile/[sessionId]` (see §5.6) deletes the session + responses + profile immediately on token-authenticated request. Recommended for MVP even before accounts exist (D-03).

### 9.4 Backups

Backups (if any) inherit the same retention: expired data must not persist indefinitely in backups. Backup retention must be ≤ 30 days beyond the primary retention window, or backups must be encrypted with a documented purge process. Exact backup tooling is provider-dependent (D-01).

---

## 10. Migration plan

### 10.1 Principles

- **Versioned, ordered, reversible.** Every schema change is a numbered migration file (`0001_…`, `0002_…`). Migrations are idempotent where possible and each ships with a documented rollback (or a forward-fix note if rollback is unsafe).
- **Local-first.** Migrations run against a local PostgreSQL (Docker Compose or equivalent) with **no cloud credentials**. Cloud environments run the *same* files.
- **Seed is a migration, not manual data.** The locked 15 (§4.6) is inserted by `0002_seed_locked15` with `ON CONFLICT (set_version, slot) DO NOTHING` + verification queries. Re-running the seed is safe.
- **No provider SDK required for migrations.** Plain SQL files + a minimal migration runner (or `psql`) suffice. No Supabase/ORM dependency is introduced in Stage 1.

### 10.2 Proposed migration sequence (Stage 2)

| # | File | Contents | Rollback |
|---|---|---|---|
| 0001 | `0001_init_schema` | Five tables (§4), constraints, indexes, `gen_random_uuid()` extension | `DROP TABLE` in FK order (dev only) |
| 0002 | `0002_seed_locked15` | 15 questions + 60 options (`diag-v1`), verification counts | `DELETE WHERE set_version='diag-v1'` (dev only) |
| 0003 | `0003_rls_policies` | Enable RLS + policies (§8.2), app/privileged roles | `DROP POLICY` / `DISABLE RLS` |
| 0004 | `0004_retention_indexes` | Retention sweep indexes (`status, last_activity_at`), aggregate table stub | `DROP INDEX` |

Future migrations (question set v2, auth claim, practice, AI) append as `0005_…` — never edit a shipped migration.

### 10.3 Environment promotion

```
local (Docker Postgres, seeded, tested)
  → staging (owner-provisioned, same migrations, synthetic-learner tests)
    → production (owner-provisioned, same migrations, backups + retention sweep enabled)
```

Each promotion re-runs the full test suite (§12) against a fresh database built from migrations + seed. No manual SQL is ever run in production.

### 10.4 Question-set versioning

- `set_version = 'diag-v1'` is the only active set in MVP.
- A future set (e.g., `diag-v2`) is seeded as new rows; sessions pin to the set they started with; scoring always joins on the session's `set_version`. Historical profiles remain reproducible.
- Activating a new set is a one-row config change (active-set pointer), never an in-place edit of locked rows.

---

## 11. Credential-free vs owner-setup — what can be built when

### 11.1 Can be implemented WITHOUT any provider credentials (Stage 2, local-only)

| Work item | Why no credentials needed |
|---|---|
| PostgreSQL schema + RLS policies as SQL files (§4, §8.2, §10) | Runs on local Docker Postgres |
| Locked-15 seed data + verification queries (§4.6) | Static data from 03b |
| Deterministic scoring module (pure functions: time classification, aggregations, calibration, readiness gate, gap engine, profile builder) | No DB or network required; unit-testable in isolation |
| API route handlers + validation + session-token logic (against local DB) | Local Postgres + local HTTP server only |
| Full test suite (§12) including synthetic learners P01–P15 | Local DB + fixtures |
| Retention sweep SQL + aggregate computation | Local DB only |
| API contract tests / OpenAPI-style request-response specs | No external calls |

**Explicitly not introduced in Stage 2:** no LLM provider, no auth provider, no analytics provider, no payment/ads providers, no new npm/Python dependencies beyond what the local stack already requires. The scoring module must be dependency-free (pure functions) so it can be tested without installing anything.

### 11.2 Requires owner setup (provider provisioning — owner-gated, not assumed)

| Work item | Owner action required |
|---|---|
| Cloud PostgreSQL (e.g., Supabase project per 07 §2, or alternative) | Create project, provide connection string via environment variables (never in chat/repo) |
| App hosting (e.g., Vercel per 07 §2) | Create project, configure env vars, deploy |
| Auth provider (post-MVP claim-on-signup) | Configure provider, redirect URLs, secrets |
| LLM provider (post-MVP AI interpretation) | API key, model selection, cost limits (D-08) |
| Analytics (Plausible/PostHog per 07 §2) | Account + keys (D-08) |
| Backups, monitoring, domain, TLS | Provider console configuration |
| Production secrets management | Owner-managed secret store; agents never handle raw secrets |

**Rule for Stage 2:** agents implement against local Postgres and environment-variable *names* (e.g., `DATABASE_URL`) without ever seeing real values. If a task requires a real credential, it stops and asks the owner to configure it — it never asks for the secret in chat.

---

## 12. Test plan

All tests run locally against a fresh migration-built database. No test requires cloud credentials. Target: **100% of P01–P15 synthetic learners pass** before any staging deployment.

### 12.1 Unit tests — scoring module (pure functions, no DB)

| # | Test | Expected |
|---|---|---|
| U-01 | Time classification boundaries (ratio = 1.3, 1.8, just above/below; E/M vs H; correct vs wrong) | Matches §6.2 exactly |
| U-02 | Readiness gate: 11 answered → null; 12 answered + acc 0.39 → null; 12 + acc 0.40 → number; overconfidence −0.08; underconfidence +0.03 | F-R1 enforced |
| U-03 | Calibration matrix (all 4 cells × 3 slots) + flag thresholds (≥2) | Matches §6.5 |
| U-04 | Gap rules: D1<0.5, D1≥0.6&D3<0.5, speedGap≥2, consistency drop >0.4 | Each fires / does not fire on boundary inputs |
| U-05 | Dimension counting with dual signals (Q15 → D3+D4) | n/correct/acc correct |
| U-06 | Profile builder: strengths ≥0.67, gaps <0.5, empty cases, disclaimer always present, no readiness in output | Matches §6.8 |
| U-07 | "Probable" language + forbidden-claims scan (no personality/IQ/clinical/mastery-confirmed strings) | Pass |

### 12.2 Integration tests — API + DB (local Postgres)

| # | Test | Expected |
|---|---|---|
| I-01 | Full happy path: start → 15× respond → complete → profile | Profile matches unit-test oracle for same inputs |
| I-02 | Forward-only enforcement: skip slot, repeat slot, out-of-order | `422` / `409` as specified |
| I-03 | Confidence rules: missing on 5/12/15 → `400`; present on other slots → `400` | Enforced |
| I-04 | Idempotent respond retry (same payload) | Single row, `200` with stored state |
| I-05 | Resume: start, answer 7, re-GET session | Returns slot 8 question |
| I-06 | Complete with <15 → `422`; double-complete → stored profile | No partial profile |
| I-07 | Retake creates new session; old profile still retrievable | Immutability |
| I-08 | Seed verification: 15 questions, 60 options, exactly one correct each, slots 5/12/15 flagged | Counts + correctness match §4.6 |
| I-09 | `is_correct` server-computed: submit wrong option with forged client correctness | Stored `is_correct=false`; client value ignored |
| I-10 | Question API never leaks `is_correct`/`explanation`/signals pre-completion | Response scan |

### 12.3 Security tests

| # | Test | Expected |
|---|---|---|
| S-01 | IDOR: token A requests profile of session B | Generic `404` |
| S-02 | Missing / forged / expired token on all session endpoints | Generic `404`, no data |
| S-03 | RLS: app role attempts cross-session SELECT/UPDATE/DELETE | Denied by policy |
| S-04 | SQL injection payloads in all fields | No error leak, no data change |
| S-05 | Mass assignment: extra fields (`is_correct`, `readiness`, `user_id`) in respond body | Rejected/ignored, no effect |
| S-06 | Rate limits: burst start/respond | `429` after threshold |
| S-07 | Token hash at rest: DB contains no raw token | Hash only |

### 12.4 Synthetic-learner acceptance (Agent 08 P01–P15)

Each learner is encoded as a fixture (correctness vector + time/confidence pattern) and run through the full API. Expected outcomes:

| Learner | Expected backend behavior |
|---|---|
| P01 Strong/low-conf | Underconfidence flag; strengths surfaced; no false weakness |
| P02 Weak/high-conf | Overconfidence flag + knowledge gap |
| P03 Strong/slow | Speed gap (not knowledge gap); timed practice recommended (F-R8) |
| P04 Aptitude-strong/tech-weak | Topic split visible; no blended claim (F-R6) |
| P05 Tech-strong/reasoning-weak | Dimension-level evidence distinguishes from generic weakness |
| P06 Random/honest | Readiness `null`; broad foundational recommendation |
| P07 Inconsistent | "Probable" + stability disclaimer; no confirmed claims (F-R3) |
| P08 Overthinker | `slow_easy` tracked; speed note distinguishes overthinking (F-R4) |
| P09 Fast/careless | Accuracy/checking recommendation, not speed training |
| P10 Application-gap extreme | Application gap fires correctly |
| P11 Confidence spammer | No false calibration conclusion from zero-variance confidence |
| P12 Abandoner (9/15) | No profile; resume works; session expires per retention (F-R9) |
| P13 Borderline (~50%) | "Developing" note; lowest areas surfaced (F-R5) |
| P14 Reading struggler | Documented limitation; no mis-prescription beyond evidence |
| P15 Always-unsure guesser | Readiness `null` (F-R1) |

### 12.5 Non-functional

- **Performance:** `complete` (scoring + profile insert) p95 < 500 ms on local hardware; `respond` p95 < 200 ms.
- **Concurrency:** 20 concurrent sessions completing simultaneously → no lost responses, no duplicate profiles (unique constraints hold).
- **Migration tests:** fresh DB → migrate → seed → verify counts; rollback → re-migrate → verify again.

### 12.6 Exit criteria for Stage 2

All U/I/S tests green, all P01–P15 acceptance outcomes met, seed verification green, and a Control Tower review confirming no locked threshold or question was altered.

---

## 13. Risks and open findings

| ID | Risk / finding | Severity | Mitigation in this plan | Residual risk |
|---|---|---|---|---|
| R-01 | Thresholds locked without pilot data (DEC-PENDING-2 override) | High | Aggregates retained (§9) to enable Phase 11–13 recalibration; `model_version` pins reproducibility | Misclassification possible until pilot data arrives |
| F-R2 | Consistency gap rests on one hard item (Q15 only) | High | Conservative labeling: single-item evidence → "probable (single-item)" or "developing" (D-04) | Still fragile; practice loop must corroborate |
| F-R3 | Single diagnostic unstable across retakes | High | "Probable" language + disclaimer + progression note on every profile (§6.8) | Learners may over-read one snapshot |
| F-R4 | Speed gap confused with overthinking | Medium | `slow_easy` tracked separately; distinct note (§6.7) | Cannot fully distinguish without process data |
| F-R5 | 0.5–0.65 band yields bland profiles | Medium | "Developing" band + lowest-areas surfacing (§6.7) | Still coarse with n=15 |
| F-R6 | Blended score hides aptitude/technical split | Medium | Readiness hidden; topic-level split always surfaced (§6.7) | Future display must preserve split (D-05) |
| F-R7 | AI invents numbers / claims mastery | Medium | AI deferred; future server-side validation + deterministic fallback (§7) | Returns when AI is added |
| F-R8 | Speed gap triggers concept review | Medium | Mode-specific recommendations (§6.8) | Needs practice-loop validation |
| F-R9 | Abandonment loses progress | Medium | Cookie resume + 30-day in-progress retention (§3.2) | Expired sessions still lost |
| F-R10 | Reading-comprehension confound | Low–Med | Plain wording (03b); limitation documented | Cannot be removed by backend |
| R-02 | Answer harvesting / gaming | Medium | No correctness leak, forward-only, rate limits (§8) | Determined users can still share answers |
| R-03 | Timing data gamed (tab-switching, bots) | Medium | Server receipt time + `time_flag` + plausibility checks (§3.4) | Timing remains a noisy signal |
| R-04 | Provider lock-in / credential sprawl | Low | Provider-neutral schema; env-var names only; no SDK in Stage 2 (§11) | Re-emerges at provisioning (D-01) |

---

## 14. Decision points — owner approval required

No Stage 2 work begins until the owners approve this plan. The following decisions are explicitly reserved to the owners (Agent 07 recommends; owners lock):

| ID | Decision | Agent 07 recommendation | Blocks |
|---|---|---|---|
| D-01 | Database + hosting provider (Supabase + Vercel per 07 §2, or alternative) | Approve Supabase/Vercel *or* name an alternative; agents implement provider-neutral SQL regardless | Cloud provisioning only (local work unblocked) |
| D-02 | Auth timing: defer claim-on-signup until post-MVP, or build accounts now? | Defer; ship anonymous-first MVP (§3.3) | Auth implementation |
| D-03 | Retention periods (30-day in-progress / 90-day completed) + learner deletion endpoint in MVP? | Approve 30/90 + `DELETE /api/profile/[sessionId]` | Retention sweep + deletion endpoint |
| D-04 | Calibration `mid` handling (neutral vs high) + F-R2 single-item consistency labeling | `mid` = neutral; single-item consistency → "developing" | Scoring finalization |
| D-05 | Readiness API exposure: keep stripped in MVP, or return gated value for analytics clients? | Keep stripped; analytics via server-side aggregates only | Profile API shape |
| D-06 | Back navigation / post-completion review: keep forward-only, or allow review after completion? | Keep forward-only for MVP (06 contract) | Respond endpoint rules |
| D-07 | Rate-limit thresholds + token lifetime (30 days) | Approve §3.4 values as starting point | Abuse controls |
| D-08 | AI provider + analytics provider timing (both deferred from MVP?) | Defer both; deterministic MVP only (§7) | Any AI/analytics work |

**Approval means:** owners confirm this plan (with any amendments to D-01…D-08) and authorize Stage 2 implementation on the current branch. Silence or partial approval does not authorize implementation.

---

## 15. Build sequence (Stage 2, after approval)

1. **Local scaffold:** Docker Postgres + migration runner + seed (§10). No cloud, no new provider dependencies.
2. **Scoring module:** pure-function port of §6 + unit tests U-01…U-07.
3. **API + persistence:** start / session / respond / complete / profile (§5) + integration tests I-01…I-10.
4. **Access controls:** RLS policies + server checks (§8) + security tests S-01…S-07.
5. **Retention:** sweep + aggregates + deletion endpoint (§9) (pending D-03).
6. **Acceptance:** P01–P15 fixtures (§12.4) + non-functional tests (§12.5).
7. **Review gate:** Agent 10 (Control Tower) + Agent 08 (Redline) review; owners confirm no locked artifact changed.
8. **Owner provisioning (separate step):** cloud DB/hosting per D-01; staging promotion with identical migrations.

Steps 1–6 are credential-free. Step 8 requires owner setup (§11.2).

---

## 16. Dependencies and next action

### Dependencies

| Depends on | Status |
|---|---|
| 03b locked 15 (`DIAGNOSTIC_FINAL_15_LOCKED.md`) | ✅ Locked — seed source (§4.6) |
| 05 learner engine (`LEARNER_PROFILE_ENGINE_V1.md`) | ✅ Locked — scoring spec (§6) |
| 06 UX contract (3 screens, forward-only, hidden readiness) | ✅ Locked — API shape (§5) |
| DEC-PENDING-2 (thresholds locked, readiness hidden) | ✅ Resolved — §6 constants |
| F-R1 readiness gate | ✅ Resolved — §6.6 |
| F-R2…F-R10 | ⚠️ Open — mitigations proposed in §13; D-04 covers F-R2/F-R4/F-R5 labeling |
| Owner approval of this plan (D-01…D-08) | ❌ **Pending — required before any implementation** |
| Cloud provider provisioning (D-01) | ❌ Pending — required only for staging/production, not for local Stage 2 |

### Next action

**STOP — awaiting explicit owner approval.** Agent 07 will not create application code, migrations, dependencies, or provider configuration until the Product Owners explicitly approve this plan (including D-01…D-08). On approval, Agent 07 proceeds to Stage 2 in the §15 sequence, starting with the credential-free local scaffold (Step 1). If owners request changes, Agent 07 will revise this plan first and re-submit for approval.

---

## Appendix A — Evidence bundle → profile traceability

Every `learner_profiles` row must be reproducible: `evidence_json` (objective inputs) + `model_version` + `set_version` fully determine `snapshot_json`. Stage 2 tests must include a replay test: given a stored `evidence_json`, re-running the scoring module reproduces the stored `snapshot_json` byte-for-byte (modulo timestamps).

## Appendix B — Error catalogue (MVP)

| Code | HTTP | Meaning |
|---|---|---|
| `SESSION_NOT_FOUND` | 404 | Unknown/expired token or session (generic; no existence leak) |
| `PROFILE_NOT_FOUND` | 404 | Unknown session, not completed, or not authorized |
| `VALIDATION_ERROR` | 400 | Malformed body, bad enum, confidence rule violation, unknown `set_version` |
| `ALREADY_ANSWERED` | 409 | Slot already answered (idempotent retry returns stored state) |
| `OUT_OF_ORDER` | 422 | Slot is not the next expected slot |
| `INCOMPLETE` | 422 | Complete requested with <15 answers |
| `RATE_LIMITED` | 429 | Per-IP / per-token limit exceeded |

---

*End of plan. Agent 07 · Blueprint · Stage 1 (plan only). No application code was changed to produce this document. Awaiting explicit owner approval before implementation.*
