-- Rollback for 0004_retention_indexes — DEVELOPMENT ONLY.
begin;
drop table if exists diagnostic_aggregates;
drop index if exists learner_profiles_generated_at_idx;
drop index if exists diagnostic_sessions_completed_at_idx;
drop index if exists diagnostic_sessions_status_activity_idx;
commit;
