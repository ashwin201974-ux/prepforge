-- =====================================================================
-- PrepForge migration 0004 — retention sweep support + aggregate stub
-- Plan: 07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md §9
--
-- Retention proposal (D-03, owner decision still open):
--   * in_progress sessions with no activity for 30 days  -> delete
--   * completed sessions/profiles older than 90 days      -> delete
--   * token lifetime is enforced in the API (30 days, sliding)
--
-- Sweep must run as prepforge_migrator (app role has no DELETE).
-- =====================================================================

begin;

-- Supports: "delete in_progress sessions idle > 30d" and
--           "delete completed sessions older than 90d"
create index if not exists diagnostic_sessions_status_activity_idx
  on diagnostic_sessions (status, last_activity_at);

create index if not exists diagnostic_sessions_completed_at_idx
  on diagnostic_sessions (completed_at)
  where completed_at is not null;

create index if not exists learner_profiles_generated_at_idx
  on learner_profiles (generated_at);

-- Aggregate stub: no PII, no free text, no AI. Populated later (D-08) by the
-- privileged role only, so product metrics never require reading raw rows.
create table if not exists diagnostic_aggregates (
  id          bigserial primary key,
  day         date not null,
  set_version text not null,
  bucket      text not null,          -- e.g. 'started','completed','abandoned'
  count       int  not null default 0 check (count >= 0),
  created_at  timestamptz not null default now(),
  constraint diagnostic_aggregates_key unique (day, set_version, bucket)
);

alter table diagnostic_aggregates enable row level security;
alter table diagnostic_aggregates force  row level security;
-- No policies for prepforge_app: deny by default. Migrator only.

commit;

-- ---------------------------------------------------------------------
-- Retention sweep SQL (run as prepforge_migrator, e.g. daily cron/pg_cron)
-- ---------------------------------------------------------------------
-- delete from diagnostic_sessions
--  where status = 'in_progress'
--    and last_activity_at < now() - interval '30 days';
-- delete from diagnostic_sessions
--  where status = 'completed'
--    and completed_at < now() - interval '90 days';
-- (responses and learner_profiles cascade from diagnostic_sessions)
