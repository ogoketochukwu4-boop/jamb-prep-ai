-- One owner-scoped JSON snapshot per candidate, used for device sync.
-- Mirrors the offline IndexedDB state and stays private through RLS.

create table if not exists public.student_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  client_updated_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_snapshots enable row level security;

drop policy if exists student_snapshots_select_own on public.student_snapshots;
create policy student_snapshots_select_own on public.student_snapshots
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists student_snapshots_insert_own on public.student_snapshots;
create policy student_snapshots_insert_own on public.student_snapshots
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists student_snapshots_update_own on public.student_snapshots;
create policy student_snapshots_update_own on public.student_snapshots
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists student_snapshots_delete_own on public.student_snapshots;
create policy student_snapshots_delete_own on public.student_snapshots
  for delete to authenticated using ((select auth.uid()) = user_id);

drop trigger if exists set_student_snapshots_updated_at on public.student_snapshots;
create trigger set_student_snapshots_updated_at
  before update on public.student_snapshots
  for each row execute function public.touch_updated_at();

revoke all on table public.student_snapshots from anon;
grant select, insert, update, delete on table public.student_snapshots to authenticated;

comment on table public.student_snapshots is
  'Owner-scoped JSON snapshot of a candidate offline state, used for device sync.';
