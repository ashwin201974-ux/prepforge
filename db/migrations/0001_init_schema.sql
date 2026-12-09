-- =====================================================================
-- PrepForge migration 0001 — initial schema (anonymous diagnostic core)
-- Plan: 07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md §4
-- Target: PostgreSQL 14+ (Supabase-compatible)
-- Rollback: see 0001_rollback.sql (dev only)
-- Status: authored in Stage 2 (credential-free). NOT YET EXECUTED against
--         any server — no PostgreSQL binary/service exists in this
--         environment. Owner must run this in a provisioned database.
-- =====================================================================

begin;

create extension if not exists pgcrypto;  -- gen_random_uuid()

-- ---------------------------------------------------------------------
-- 4.1 questions — locked instrument content (versioned, immutable)
-- ---------------------------------------------------------------------
create table if not exists questions (
  id                  uuid primary key default gen_random_uuid(),
  set_version         text        not null,
  slot                int         not null check (slot between 1 and 15),
  candidate_code      text        not null,
  style               text        not null,
  subject             text        not null,
  topic               text        not null,
  subtopic            text,
  difficulty          text        not null check (difficulty in ('E','M','H')),
  expected_time_sec   int         not null check (expected_time_sec > 0),
  question_text       text        not null,
  primary_signal      text        not null check (primary_signal in ('D1','D2','D3','D4','D5','D6','D7','D8','D9')),
  secondary_signal    text        check (secondary_signal in ('D1','D2','D3','D4','D5','D6','D7','D8','D9')),
  concept_tested      text,
  common_misconception text,
  explanation         text        not null,
  source              text,
  verification_status text        not null default 'verified',
  is_locked           boolean     not null default true,
  created_at          timestamptz not null default now(),
  constraint questions_set_slot_key unique (set_version, slot),
  constraint questions_secondary_ne_primary
    check (secondary_signal is null or secondary_signal <> primary_signal)
);

comment on table questions is
  'Locked diagnostic instrument. Seeded from 03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md. Never mutated after a set_version ships.';

-- ---------------------------------------------------------------------
-- 4.2 question_options — exactly four options, exactly one correct
-- ---------------------------------------------------------------------
create table if not exists question_options (
  id           uuid primary key default gen_random_uuid(),
  question_id  uuid not null references questions(id) on delete restrict,
  position     int  not null check (position between 0 and 3),
  option_text  text not null,
  is_correct   boolean not null default false,
  created_at   timestamptz not null default now(),
  constraint question_options_q_pos_key unique (question_id, position)
);

-- exactly one correct option per question (partial unique index)
create unique index if not exists question_options_one_correct
  on question_options (question_id)
  where is_correct;

comment on column question_options.is_correct is
  'Never exposed by the question-serving API before session completion.';

-- ---------------------------------------------------------------------
-- 4.3 diagnostic_sessions — one row per attempt
-- ---------------------------------------------------------------------
create table if not exists diagnostic_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid,                       -- null = anonymous; no FK in MVP
  anon_token_hash  text not null,              -- sha256 hex of opaque 256-bit token
  set_version      text not null references questions(set_version) on delete restrict,
  status           text not null default 'in_progress'
                     check (status in ('in_progress','completed','abandoned')),
  answered_count   int  not null default 0 check (answered_count between 0 and 15),
  started_at       timestamptz not null default now(),
  completed_at     timestamptz,
  last_activity_at timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  constraint diagnostic_sessions_token_key unique (anon_token_hash),
  constraint diagnostic_sessions_completed_at_consistent
    check ((status = 'completed') = (completed_at is not null))
);

create index if not exists diagnostic_sessions_retention_idx
  on diagnostic_sessions (status, last_activity_at);
create index if not exists diagnostic_sessions_user_idx
  on diagnostic_sessions (user_id) where user_id is not null;

-- ---------------------------------------------------------------------
-- 4.4 responses — one row per answered slot
-- ---------------------------------------------------------------------
create table if not exists responses (
  id                 uuid primary key default gen_random_uuid(),
  session_id         uuid not null references diagnostic_sessions(id) on delete cascade,
  question_id        uuid not null references questions(id) on delete restrict,
  selected_option_id uuid not null references question_options(id) on delete restrict,
  selected_position  int  not null check (selected_position between 0 and 3),
  is_correct         boolean not null,          -- server-computed, never client-supplied
  confidence         text check (confidence in ('high','mid','low')),
  time_ms            int  not null check (time_ms > 0 and time_ms <= 1800000),
  time_flag          text not null default 'ok'
                       check (time_flag in ('ok','suspicious_fast','suspicious_slow')),
  created_at         timestamptz not null default now(),
  constraint responses_session_question_key unique (session_id, question_id)
);

create index if not exists responses_session_created_idx
  on responses (session_id, created_at);

comment on column responses.is_correct is
  'Derived server-side from question_options.is_correct. Client-supplied value is ignored.';

-- ---------------------------------------------------------------------
-- 4.5 learner_profiles — deterministic output, one per completed session
-- ---------------------------------------------------------------------
create table if not exists learner_profiles (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid not null references diagnostic_sessions(id) on delete cascade,
  user_id       uuid,
  evidence_json jsonb not null,
  snapshot_json jsonb not null,
  readiness     int check (readiness between 0 and 100),  -- null when gated out
  model_version text not null default 'engine-v1',
  generated_at  timestamptz not null default now(),
  constraint learner_profiles_session_key unique (session_id)
);

comment on column learner_profiles.readiness is
  'Gated value. Computed server-side but NOT returned by the MVP API (DEC-PENDING-2).';
comment on column learner_profiles.evidence_json is
  'Auditable objective evidence bundle (05 §4). Future AI input; never overwritten by AI output.';

commit;
