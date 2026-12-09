-- Rollback for 0003_rls_policies — DEVELOPMENT ONLY.
begin;
drop policy if exists questions_read_locked on questions;
drop policy if exists question_options_read_locked on question_options;
drop policy if exists sessions_select_own on diagnostic_sessions;
drop policy if exists sessions_insert_own on diagnostic_sessions;
drop policy if exists sessions_update_own on diagnostic_sessions;
drop policy if exists responses_own_session on responses;
drop policy if exists responses_insert_own_session on responses;
drop policy if exists profiles_own_session on learner_profiles;
drop policy if exists profiles_insert_own_session on learner_profiles;

alter table questions           disable row level security;
alter table question_options    disable row level security;
alter table diagnostic_sessions disable row level security;
alter table responses           disable row level security;
alter table learner_profiles    disable row level security;

revoke all on questions, question_options, diagnostic_sessions, responses, learner_profiles
  from prepforge_app;
commit;
