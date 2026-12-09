-- =====================================================================
-- PrepForge migration 0003 — row level security (deny by default)
-- Plan: 07_ENGINEERING/AGENT_07_BACKEND_IMPLEMENTATION_PLAN.md §8.2
--
-- Model:
--   prepforge_migrator  — owns schema, runs migrations/seeds/retention sweep
--   prepforge_app       — the API runtime role, least privilege, FORCE RLS
--   (no anon database role: browsers never touch PostgreSQL)
--
-- Per request the API sets, transaction-locally:
--   select set_config('app.anon_token_hash', $1, true);
--   select set_config('app.user_id', $2, true);   -- null in MVP
--
-- Status: authored Stage 2, NOT YET EXECUTED. Roles must exist before this
-- runs (owner-provisioned); see 0003 comments at the bottom for the exact
-- owner commands.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Roles (idempotent; passwords are supplied by the owner out-of-band,
-- never committed here)
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'prepforge_app') then
    create role prepforge_app nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'prepforge_migrator') then
    create role prepforge_migrator nologin;
  end if;
end $$;

grant usage on schema public to prepforge_app;
grant select on questions, question_options to prepforge_app;
grant select, insert, update on diagnostic_sessions to prepforge_app;
grant select, insert on responses to prepforge_app;
grant select, insert on learner_profiles to prepforge_app;

-- App role must not be able to alter content or delete learner data.
revoke insert, update, delete on questions from prepforge_app;
revoke insert, update, delete on question_options from prepforge_app;
revoke delete on diagnostic_sessions from prepforge_app;
revoke update, delete on responses from prepforge_app;
revoke update, delete on learner_profiles from prepforge_app;

-- ---------------------------------------------------------------------
-- Enable RLS everywhere (default deny, forced even for the table owner)
-- ---------------------------------------------------------------------
alter table questions            enable row level security;
alter table questions            force  row level security;
alter table question_options     enable row level security;
alter table question_options     force  row level security;
alter table diagnostic_sessions  enable row level security;
alter table diagnostic_sessions  force  row level security;
alter table responses            enable row level security;
alter table responses            force  row level security;
alter table learner_profiles     enable row level security;
alter table learner_profiles     force  row level security;

-- ---------------------------------------------------------------------
-- questions / question_options — read-only locked content
-- ---------------------------------------------------------------------
drop policy if exists questions_read_locked on questions;
create policy questions_read_locked on questions
  for select to prepforge_app
  using (is_locked = true and set_version = current_setting('app.set_version', true));

drop policy if exists question_options_read_locked on question_options;
create policy question_options_read_locked on question_options
  for select to prepforge_app
  using (
    exists (
      select 1 from questions q
       where q.id = question_options.question_id
         and q.is_locked = true
         and q.set_version = current_setting('app.set_version', true)
    )
  );

-- ---------------------------------------------------------------------
-- diagnostic_sessions — owner by token hash (or future user_id)
-- ---------------------------------------------------------------------
drop policy if exists sessions_select_own on diagnostic_sessions;
create policy sessions_select_own on diagnostic_sessions
  for select to prepforge_app
  using (
    anon_token_hash = current_setting('app.anon_token_hash', true)
    or (user_id is not null and user_id::text = current_setting('app.user_id', true))
  );

drop policy if exists sessions_insert_own on diagnostic_sessions;
create policy sessions_insert_own on diagnostic_sessions
  for insert to prepforge_app
  with check (anon_token_hash = current_setting('app.anon_token_hash', true));

drop policy if exists sessions_update_own on diagnostic_sessions;
create policy sessions_update_own on diagnostic_sessions
  for update to prepforge_app
  using (anon_token_hash = current_setting('app.anon_token_hash', true))
  with check (anon_token_hash = current_setting('app.anon_token_hash', true));

-- ---------------------------------------------------------------------
-- responses — reachable only through an owned session
-- ---------------------------------------------------------------------
drop policy if exists responses_own_session on responses;
create policy responses_own_session on responses
  for select to prepforge_app
  using (
    exists (
      select 1 from diagnostic_sessions s
       where s.id = responses.session_id
         and (
           s.anon_token_hash = current_setting('app.anon_token_hash', true)
           or (s.user_id is not null and s.user_id::text = current_setting('app.user_id', true))
         )
    )
  );

drop policy if exists responses_insert_own_session on responses;
create policy responses_insert_own_session on responses
  for insert to prepforge_app
  with check (
    exists (
      select 1 from diagnostic_sessions s
       where s.id = responses.session_id
         and s.anon_token_hash = current_setting('app.anon_token_hash', true)
         and s.status = 'in_progress'
    )
  );

-- ---------------------------------------------------------------------
-- learner_profiles — read/insert only through an owned session
-- ---------------------------------------------------------------------
drop policy if exists profiles_own_session on learner_profiles;
create policy profiles_own_session on learner_profiles
  for select to prepforge_app
  using (
    exists (
      select 1 from diagnostic_sessions s
       where s.id = learner_profiles.session_id
         and (
           s.anon_token_hash = current_setting('app.anon_token_hash', true)
           or (s.user_id is not null and s.user_id::text = current_setting('app.user_id', true))
         )
    )
  );

drop policy if exists profiles_insert_own_session on learner_profiles;
create policy profiles_insert_own_session on learner_profiles
  for insert to prepforge_app
  with check (
    exists (
      select 1 from diagnostic_sessions s
       where s.id = learner_profiles.session_id
         and s.anon_token_hash = current_setting('app.anon_token_hash', true)
    )
  );

commit;

-- ---------------------------------------------------------------------
-- OWNER ACTIONS REQUIRED (not automatable without credentials)
-- ---------------------------------------------------------------------
-- 1) Create login roles with passwords generated by the owner (never committed):
--      create role prepforge_app_login login password '<owner-generated>';
--      grant prepforge_app to prepforge_app_login;
--      create role prepforge_migrator_login login password '<owner-generated>';
--      grant prepforge_migrator to prepforge_migrator_login;
-- 2) Run migrations 0001–0004 as prepforge_migrator (table owner).
-- 3) The API connects as prepforge_app_login with:
--      set role prepforge_app;
--    and sets app.set_version / app.anon_token_hash per transaction.
-- 4) Retention sweep and any DELETE run as prepforge_migrator only.
