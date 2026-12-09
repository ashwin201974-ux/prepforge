-- Rollback for 0001_init_schema — DEVELOPMENT ONLY. Destroys learner data.
-- Order respects foreign keys (children first).
begin;
drop table if exists learner_profiles;
drop table if exists responses;
drop table if exists diagnostic_sessions;
drop table if exists question_options;
drop table if exists questions;
commit;
