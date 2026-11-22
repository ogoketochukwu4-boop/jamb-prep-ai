-- ============================================================================
-- JAMB Prep AI — Supabase foundation
-- Schema, constraints, RLS, and server-side exam grading.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── Enums ───────────────────────────────────────────────────────────────────
do $$ begin
  create type public.subject_category as enum ('compulsory', 'science', 'commercial', 'arts', 'language');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.assessment_status as enum ('learnt', 'needs_work', 'yet_to_learn');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.prerequisite_importance as enum ('critical', 'recommended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.resource_type as enum ('youtube', 'article', 'interactive_simulation', 'textbook_reference');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.question_source as enum ('official_past_question', 'ai_generated');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.question_difficulty as enum ('easy', 'medium', 'hard');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.verification_status as enum ('verified', 'unverified', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.session_type as enum ('new_topic', 'revision', 'practice_drill', 'mock_exam');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.session_status as enum ('pending', 'completed', 'missed', 'rescheduled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.exam_type as enum ('full_utme_4_subjects', 'single_subject');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.exam_status as enum ('in_progress', 'submitted', 'timed_out');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.answer_option as enum ('A', 'B', 'C', 'D');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lesson_source as enum ('curated', 'ai');
exception when duplicate_object then null; end $$;

-- ── Reference / syllabus content ────────────────────────────────────────────
create table public.jamb_subjects (
  id text primary key,
  code text not null unique,
  name text not null,
  category public.subject_category not null,
  default_question_count int not null default 40 check (default_question_count > 0),
  color_token text not null default 'slate',
  description text not null default '',
  is_active boolean not null default true,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table public.syllabus_topics (
  id text primary key,
  subject_id text not null references public.jamb_subjects(id) on delete cascade,
  section_id text,
  section_name text not null,
  title text not null,
  order_index int not null default 0,
  difficulty_weight numeric(2,1) not null default 3.0 check (difficulty_weight between 1.0 and 5.0),
  estimated_minutes int not null default 45 check (estimated_minutes > 0),
  summary text not null default '',
  syllabus_year int not null default 2026,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, order_index)
);

create table public.syllabus_subtopics (
  id text primary key,
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  order_index int not null default 0,
  title text not null,
  content_notes text not null default '',
  created_at timestamptz not null default now(),
  unique (topic_id, order_index)
);

create table public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  objective_text text not null,
  order_index int not null default 0,
  unique (topic_id, order_index)
);

create table public.topic_prerequisites (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  prerequisite_topic_id text not null references public.syllabus_topics(id) on delete cascade,
  importance public.prerequisite_importance not null default 'recommended',
  unique (topic_id, prerequisite_topic_id),
  check (topic_id <> prerequisite_topic_id)
);

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  title text not null,
  resource_type public.resource_type not null,
  url text not null,
  duration_minutes int check (duration_minutes is null or duration_minutes > 0),
  is_verified boolean not null default true,
  provider text,
  created_at timestamptz not null default now()
);

-- Cached lesson content, either curated in-repo or generated by the AI tutor.
create table public.topic_lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null unique references public.syllabus_topics(id) on delete cascade,
  title text not null,
  introduction text not null default '',
  key_definitions jsonb not null default '[]'::jsonb,
  formulas jsonb not null default '[]'::jsonb,
  worked_examples jsonb not null default '[]'::jsonb,
  common_mistakes jsonb not null default '[]'::jsonb,
  knowledge_check jsonb not null default '[]'::jsonb,
  resources jsonb not null default '[]'::jsonb,
  source public.lesson_source not null default 'curated',
  model text,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Candidate data ──────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Candidate',
  target_score int not null default 300 check (target_score between 0 and 400),
  target_course text not null default '',
  target_institution text not null default '',
  daily_study_hours numeric(4,1) not null default 2.5 check (daily_study_hours between 0.5 and 16),
  current_streak_days int not null default 0 check (current_streak_days >= 0),
  exam_date date,
  start_date date,
  rest_days int[] not null default '{0}',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null references public.jamb_subjects(id) on delete restrict,
  is_compulsory boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, subject_id)
);

create table public.student_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  status public.assessment_status not null,
  mastery_score int not null default 0 check (mastery_score between 0 and 100),
  attempts int not null default 0 check (attempts >= 0),
  last_score int not null default 0 check (last_score between 0 and 100),
  total_questions int not null default 0 check (total_questions >= 0),
  total_correct int not null default 0 check (total_correct >= 0),
  last_studied_at timestamptz,
  next_review_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, topic_id)
);

create table public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  total_topics_assessed int not null default 0,
  learnt_count int not null default 0,
  needs_work_count int not null default 0,
  yet_to_learn_count int not null default 0,
  weak_subjects jsonb not null default '[]'::jsonb,
  knowledge_gap_clusters jsonb not null default '[]'::jsonb,
  prerequisite_blockers jsonb not null default '[]'::jsonb,
  study_recommendations jsonb not null default '[]'::jsonb,
  provider text,
  model text,
  generated_at timestamptz not null default now()
);

create table public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  daily_allocated_minutes int not null default 120 check (daily_allocated_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create unique index study_plans_one_active_per_user
  on public.study_plans (user_id)
  where is_active;

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.study_plans(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_key text not null,
  week_number int not null check (week_number between 1 and 6),
  day_number int not null check (day_number between 1 and 42),
  scheduled_date date not null,
  subject_id text not null references public.jamb_subjects(id) on delete restrict,
  topic_id text references public.syllabus_topics(id) on delete set null,
  duration_minutes int not null default 45 check (duration_minutes > 0),
  session_type public.session_type not null default 'new_topic',
  status public.session_status not null default 'pending',
  completed_at timestamptz,
  target_questions int not null default 0 check (target_questions >= 0),
  learning_objectives jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_key)
);

-- ── Question bank ───────────────────────────────────────────────────────────
create table public.question_bank (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null references public.jamb_subjects(id) on delete cascade,
  topic_id text not null references public.syllabus_topics(id) on delete cascade,
  subtopic_id text references public.syllabus_subtopics(id) on delete set null,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option public.answer_option not null,
  explanation text not null default '',
  difficulty public.question_difficulty not null default 'medium',
  source_type public.question_source not null,
  exam_year int check (exam_year is null or exam_year between 1978 and 2100),
  verification_status public.verification_status not null default 'unverified',
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index question_bank_subject_topic_idx on public.question_bank (subject_id, topic_id);
create index question_bank_verified_idx on public.question_bank (verification_status) where verification_status = 'verified';

-- ── CBT mocks ───────────────────────────────────────────────────────────────
create table public.mock_examinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_key text not null,
  title text not null default 'UTME Mock',
  exam_type public.exam_type not null,
  subject_ids text[] not null default '{}',
  total_questions int not null default 180 check (total_questions >= 0),
  total_duration_seconds int not null default 7200 check (total_duration_seconds > 0),
  status public.exam_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_key)
);

create table public.mock_questions (
  id uuid primary key default gen_random_uuid(),
  mock_id uuid not null references public.mock_examinations(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  subject_id text not null references public.jamb_subjects(id) on delete restrict,
  order_index int not null default 0,
  unique (mock_id, question_id)
);

create table public.student_answers (
  id uuid primary key default gen_random_uuid(),
  mock_id uuid not null references public.mock_examinations(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null references public.jamb_subjects(id) on delete restrict,
  selected_option public.answer_option,
  is_marked_for_review boolean not null default false,
  is_correct boolean not null default false,
  time_spent_seconds int not null default 0 check (time_spent_seconds >= 0),
  answered_at timestamptz not null default now(),
  unique (mock_id, question_id)
);

create table public.examination_results (
  id uuid primary key default gen_random_uuid(),
  mock_id uuid not null unique references public.mock_examinations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  total_score numeric(6,2) not null default 0 check (total_score >= 0),
  percentage numeric(5,2) not null default 0 check (percentage between 0 and 100),
  subject_scores jsonb not null default '{}'::jsonb,
  topic_breakdown jsonb not null default '{}'::jsonb,
  time_breakdown jsonb not null default '{}'::jsonb,
  weak_areas jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ── Indexes ─────────────────────────────────────────────────────────────────
create index student_assessments_user_idx on public.student_assessments (user_id);
create index student_subjects_user_idx on public.student_subjects (user_id);
create index study_sessions_user_date_idx on public.study_sessions (user_id, scheduled_date);
create index ai_analyses_user_generated_idx on public.ai_analyses (user_id, generated_at desc);
create index mock_examinations_user_started_idx on public.mock_examinations (user_id, started_at desc);
create index student_answers_mock_idx on public.student_answers (mock_id);
create index examination_results_user_idx on public.examination_results (user_id, created_at desc);

-- ── updated_at helper ───────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'syllabus_topics', 'topic_lessons', 'profiles', 'student_assessments',
    'study_plans', 'study_sessions', 'question_bank', 'mock_examinations'
  ]
  loop
    execute format(
      'create trigger set_%I_updated_at before update on public.%I for each row execute function public.touch_updated_at()',
      t, t
    );
  end loop;
end $$;

-- ── New auth user → profile ─────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), 'Candidate'))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Subject-selection integrity ─────────────────────────────────────────────
-- Max 4 subjects, and Use of English must be present once a candidate has 4.
-- The app writes the full set inside one transaction; this trigger permits
-- intermediate states (e.g. delete then re-insert) while still blocking >4.
create or replace function public.enforce_subject_selection()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_count int;
  v_english int;
begin
  if tg_op = 'DELETE' then
    v_user := old.user_id;
  else
    v_user := new.user_id;
  end if;

  select count(*), count(*) filter (where subject_id = 'english')
    into v_count, v_english
  from public.student_subjects
  where user_id = v_user;

  if v_count > 4 then
    raise exception 'A candidate can select at most 4 UTME subjects (found %)', v_count;
  end if;

  if v_count = 4 and v_english = 0 then
    raise exception 'Use of English is compulsory and must be one of the 4 subjects';
  end if;

  return null;
end;
$$;

create constraint trigger enforce_subject_selection
  after insert or update or delete on public.student_subjects
  deferrable initially deferred
  for each row execute function public.enforce_subject_selection();

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.jamb_subjects enable row level security;
alter table public.syllabus_topics enable row level security;
alter table public.syllabus_subtopics enable row level security;
alter table public.learning_objectives enable row level security;
alter table public.topic_prerequisites enable row level security;
alter table public.learning_resources enable row level security;
alter table public.topic_lessons enable row level security;
alter table public.profiles enable row level security;
alter table public.student_subjects enable row level security;
alter table public.student_assessments enable row level security;
alter table public.ai_analyses enable row level security;
alter table public.study_plans enable row level security;
alter table public.study_sessions enable row level security;
alter table public.question_bank enable row level security;
alter table public.mock_examinations enable row level security;
alter table public.mock_questions enable row level security;
alter table public.student_answers enable row level security;
alter table public.examination_results enable row level security;

-- Public curriculum content
create policy "subjects are readable" on public.jamb_subjects
  for select to anon, authenticated using (true);
create policy "topics are readable" on public.syllabus_topics
  for select to anon, authenticated using (true);
create policy "subtopics are readable" on public.syllabus_subtopics
  for select to anon, authenticated using (true);
create policy "objectives are readable" on public.learning_objectives
  for select to anon, authenticated using (true);
create policy "prerequisites are readable" on public.topic_prerequisites
  for select to anon, authenticated using (true);
create policy "resources are readable" on public.learning_resources
  for select to anon, authenticated using (true);
create policy "lessons are readable" on public.topic_lessons
  for select to anon, authenticated using (true);

-- Candidate-owned rows
create policy "own profile" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "own subjects" on public.student_subjects
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own assessments" on public.student_assessments
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own analyses" on public.ai_analyses
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own plans" on public.study_plans
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sessions" on public.study_sessions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own mocks" on public.mock_examinations
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own mock questions" on public.mock_questions
  for select to authenticated using (
    exists (
      select 1 from public.mock_examinations m
      where m.id = mock_id and m.user_id = auth.uid()
    )
  );
create policy "own answers" on public.student_answers
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own results" on public.examination_results
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Question bank protection ────────────────────────────────────────────────
-- Answers and explanations must never be selectable directly by clients.
revoke all on public.question_bank from anon, authenticated;

create or replace view public.question_bank_public
with (security_invoker = false)
as
select id, subject_id, topic_id, subtopic_id, question_text,
       option_a, option_b, option_c, option_d,
       difficulty, source_type, exam_year
from public.question_bank
where verification_status = 'verified';

grant select on public.question_bank_public to anon, authenticated;

create or replace function public.grade_answer(
  p_question_id uuid,
  p_selected_option public.answer_option
)
returns table (correct_option public.answer_option, is_correct boolean, explanation text)
language sql
stable
security definer
set search_path = public
as $$
  select q.correct_option,
         q.correct_option = p_selected_option,
         q.explanation
  from public.question_bank q
  where q.id = p_question_id
    and q.verification_status = 'verified';
$$;

revoke all on function public.grade_answer(uuid, public.answer_option) from public, anon;
grant execute on function public.grade_answer(uuid, public.answer_option) to authenticated;

-- ── Server-side CBT ─────────────────────────────────────────────────────────
create or replace function public.start_mock_exam(
  p_exam_type public.exam_type,
  p_subject_ids text[],
  p_question_count int default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_mock_id uuid;
  v_subject text;
  v_quota int;
  v_total int := 0;
  v_questions jsonb;
begin
  if v_user is null then
    raise exception 'Not authenticated';
  end if;
  if p_subject_ids is null or array_length(p_subject_ids, 1) is null then
    raise exception 'At least one subject is required';
  end if;
  if p_exam_type = 'full_utme_4_subjects' and array_length(p_subject_ids, 1) <> 4 then
    raise exception 'A full UTME mock requires exactly 4 subjects';
  end if;

  insert into public.mock_examinations (
    user_id, client_key, title, exam_type, subject_ids,
    total_questions, total_duration_seconds, status, started_at
  ) values (
    v_user, 'server-' || gen_random_uuid()::text, 'UTME Mock', p_exam_type, p_subject_ids,
    0, 7200, 'in_progress', now()
  ) returning id into v_mock_id;

  foreach v_subject in array p_subject_ids
  loop
    v_quota := coalesce(
      p_question_count,
      case when v_subject = 'english' then 60 else 40 end
    );

    insert into public.mock_questions (mock_id, question_id, subject_id, order_index)
    select v_mock_id, q.id, q.subject_id, v_total + (row_number() over ())::int
    from (
      select id, subject_id
      from public.question_bank
      where subject_id = v_subject
        and verification_status = 'verified'
      order by random()
      limit v_quota
    ) q;

    v_total := v_total + (
      select count(*) from public.mock_questions
      where mock_id = v_mock_id and subject_id = v_subject
    );
  end loop;

  update public.mock_examinations
    set total_questions = v_total
  where id = v_mock_id;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.id,
    'subjectId', q.subject_id,
    'topicId', q.topic_id,
    'question', q.question_text,
    'optionA', q.option_a,
    'optionB', q.option_b,
    'optionC', q.option_c,
    'optionD', q.option_d,
    'difficulty', q.difficulty,
    'sourceType', q.source_type,
    'examYear', q.exam_year
  ) order by mq.order_index), '[]'::jsonb)
  into v_questions
  from public.mock_questions mq
  join public.question_bank q on q.id = mq.question_id
  where mq.mock_id = v_mock_id;

  return jsonb_build_object(
    'mockId', v_mock_id,
    'totalQuestions', v_total,
    'durationSeconds', 7200,
    'questions', v_questions
  );
end;
$$;

revoke all on function public.start_mock_exam(public.exam_type, text[], int) from public, anon;
grant execute on function public.start_mock_exam(public.exam_type, text[], int) to authenticated;

create or replace function public.get_mock_exam(p_mock_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_mock public.mock_examinations%rowtype;
  v_questions jsonb;
  v_answers jsonb;
begin
  if v_user is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_mock
  from public.mock_examinations
  where id = p_mock_id and user_id = v_user;

  if not found then
    raise exception 'Mock not found';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.id,
    'subjectId', q.subject_id,
    'topicId', q.topic_id,
    'question', q.question_text,
    'optionA', q.option_a,
    'optionB', q.option_b,
    'optionC', q.option_c,
    'optionD', q.option_d,
    'difficulty', q.difficulty,
    'sourceType', q.source_type,
    'examYear', q.exam_year
  ) order by mq.order_index), '[]'::jsonb)
  into v_questions
  from public.mock_questions mq
  join public.question_bank q on q.id = mq.question_id
  where mq.mock_id = p_mock_id;

  select coalesce(jsonb_object_agg(question_id, selected_option), '{}'::jsonb)
  into v_answers
  from public.student_answers
  where mock_id = p_mock_id and selected_option is not null;

  return jsonb_build_object(
    'mockId', p_mock_id,
    'status', v_mock.status,
    'examType', v_mock.exam_type,
    'subjectIds', v_mock.subject_ids,
    'totalQuestions', v_mock.total_questions,
    'durationSeconds', v_mock.total_duration_seconds,
    'startedAt', v_mock.started_at,
    'questions', v_questions,
    'answers', v_answers
  );
end;
$$;

revoke all on function public.get_mock_exam(uuid) from public, anon;
grant execute on function public.get_mock_exam(uuid) to authenticated;

create or replace function public.submit_mock_exam(p_mock_id uuid, p_answers jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_mock public.mock_examinations%rowtype;
  v_key text;
  v_val text;
  v_total bigint := 0;
  v_correct bigint := 0;
  v_unanswered bigint := 0;
  v_subject text;
  v_sub_total bigint;
  v_sub_correct bigint;
  v_subject_scores jsonb := '{}'::jsonb;
  v_total_score numeric := 0;
  v_percentage numeric := 0;
begin
  if v_user is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_mock
  from public.mock_examinations
  where id = p_mock_id and user_id = v_user;

  if not found then
    raise exception 'Mock not found';
  end if;
  if v_mock.status <> 'in_progress' then
    raise exception 'Mock has already been submitted';
  end if;

  delete from public.student_answers where mock_id = p_mock_id;

  for v_key, v_val in
    select * from jsonb_each_text(coalesce(p_answers, '{}'::jsonb))
  loop
    if v_key ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      insert into public.student_answers (
        mock_id, question_id, user_id, subject_id, selected_option, is_correct
      )
      select p_mock_id, mq.question_id, v_user, mq.subject_id,
             case
               when upper(v_val) in ('A', 'B', 'C', 'D')
                 then upper(v_val)::public.answer_option
               else null
             end,
             case
               when upper(v_val) = q.correct_option::text then true
               else false
             end
      from public.mock_questions mq
      join public.question_bank q on q.id = mq.question_id
      where mq.mock_id = p_mock_id
        and mq.question_id = v_key::uuid
      on conflict (mock_id, question_id) do update
        set selected_option = excluded.selected_option,
            is_correct = excluded.is_correct,
            answered_at = now();
    end if;
  end loop;

  insert into public.student_answers (
    mock_id, question_id, user_id, subject_id, selected_option, is_correct
  )
  select p_mock_id, mq.question_id, v_user, mq.subject_id, null, false
  from public.mock_questions mq
  where mq.mock_id = p_mock_id
    and not exists (
      select 1 from public.student_answers a
      where a.mock_id = p_mock_id and a.question_id = mq.question_id
    )
  on conflict (mock_id, question_id) do nothing;

  select count(*),
         count(*) filter (where is_correct),
         count(*) filter (where selected_option is null)
    into v_total, v_correct, v_unanswered
  from public.student_answers
  where mock_id = p_mock_id;

  for v_subject in
    select distinct subject_id from public.mock_questions where mock_id = p_mock_id
  loop
    select count(*), count(*) filter (where is_correct)
      into v_sub_total, v_sub_correct
    from public.student_answers
    where mock_id = p_mock_id and subject_id = v_subject;

    v_subject_scores := jsonb_set(
      v_subject_scores,
      array[v_subject],
      to_jsonb(round((v_sub_correct::numeric / greatest(v_sub_total, 1)) * 100))
    );

    v_total_score := v_total_score
      + round((v_sub_correct::numeric / greatest(v_sub_total, 1)) * 100);
  end loop;

  v_percentage := round((v_correct::numeric / greatest(v_total, 1)) * 100, 2);

  insert into public.examination_results (
    mock_id, user_id, total_score, percentage, subject_scores,
    topic_breakdown, time_breakdown, weak_areas
  ) values (
    p_mock_id, v_user, v_total_score, v_percentage, v_subject_scores,
    '{}'::jsonb, '{}'::jsonb, '[]'::jsonb
  )
  on conflict (mock_id) do update
    set total_score = excluded.total_score,
        percentage = excluded.percentage,
        subject_scores = excluded.subject_scores;

  update public.mock_examinations
    set status = 'submitted',
        submitted_at = now(),
        total_questions = v_total::int
  where id = p_mock_id;

  return jsonb_build_object(
    'mockId', p_mock_id,
    'totalQuestions', v_total,
    'totalCorrect', v_correct,
    'totalUnanswered', v_unanswered,
    'totalScore', v_total_score,
    'percentage', v_percentage,
    'subjectScores', v_subject_scores
  );
end;
$$;

revoke all on function public.submit_mock_exam(uuid, jsonb) from public, anon;
grant execute on function public.submit_mock_exam(uuid, jsonb) to authenticated;
