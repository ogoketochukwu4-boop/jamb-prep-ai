-- Add the self-report / evidence columns written by syncStudyContext
-- (src/lib/cloud.js). They are intentionally absent from the original schema
-- in 20261122000000_init.sql; adding them keeps the client upsert valid.

alter table public.student_assessments
  add column if not exists self_status text,
  add column if not exists verified_mastered boolean not null default false;
