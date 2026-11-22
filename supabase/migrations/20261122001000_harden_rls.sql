-- Harden RLS and replace the security-definer view with column-level grants.
-- Also adds covering indexes for foreign keys reported by the performance advisor.

-- Question bank: clients may read safe columns of verified questions only.
drop view if exists public.question_bank_public;

revoke all on public.question_bank from anon, authenticated;
grant select (
  id, subject_id, topic_id, subtopic_id, question_text,
  option_a, option_b, option_c, option_d,
  difficulty, source_type, exam_year
) on public.question_bank to anon, authenticated;

drop policy if exists "verified questions are readable" on public.question_bank;
create policy "verified questions are readable" on public.question_bank
  for select to anon, authenticated
  using (verification_status = 'verified');

-- Trigger-only functions must not be callable through PostgREST.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.enforce_subject_selection() from public, anon, authenticated;

-- Cache auth.uid() once per query instead of re-evaluating per row.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "own subjects" on public.student_subjects;
create policy "own subjects" on public.student_subjects
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own assessments" on public.student_assessments;
create policy "own assessments" on public.student_assessments
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own analyses" on public.ai_analyses;
create policy "own analyses" on public.ai_analyses
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own plans" on public.study_plans;
create policy "own plans" on public.study_plans
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own sessions" on public.study_sessions;
create policy "own sessions" on public.study_sessions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own mocks" on public.mock_examinations;
create policy "own mocks" on public.mock_examinations
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own mock questions" on public.mock_questions;
create policy "own mock questions" on public.mock_questions
  for select to authenticated
  using (
    exists (
      select 1 from public.mock_examinations m
      where m.id = mock_id and m.user_id = (select auth.uid())
    )
  );

drop policy if exists "own answers" on public.student_answers;
create policy "own answers" on public.student_answers
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own results" on public.examination_results;
create policy "own results" on public.examination_results
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Covering indexes for foreign keys.
create index if not exists learning_resources_topic_idx on public.learning_resources (topic_id);
create index if not exists mock_questions_question_idx on public.mock_questions (question_id);
create index if not exists mock_questions_subject_idx on public.mock_questions (subject_id);
create index if not exists question_bank_subtopic_idx on public.question_bank (subtopic_id);
create index if not exists question_bank_topic_idx on public.question_bank (topic_id);
create index if not exists question_bank_verified_by_idx on public.question_bank (verified_by);
create index if not exists student_answers_question_idx on public.student_answers (question_id);
create index if not exists student_answers_subject_idx on public.student_answers (subject_id);
create index if not exists student_answers_user_idx on public.student_answers (user_id);
create index if not exists student_assessments_topic_idx on public.student_assessments (topic_id);
create index if not exists student_subjects_subject_idx on public.student_subjects (subject_id);
create index if not exists study_sessions_plan_idx on public.study_sessions (plan_id);
create index if not exists study_sessions_subject_idx on public.study_sessions (subject_id);
create index if not exists study_sessions_topic_idx on public.study_sessions (topic_id);
create index if not exists topic_prerequisites_prereq_idx on public.topic_prerequisites (prerequisite_topic_id);
