-- One attempt = one run of a mock test (S2). Answers live in one jsonb column: { "<question id>": { value, flagged, reason } }.
-- The test itself is in the Content project, so test_ref has no foreign key (checked in code).
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  program text not null check (program in ('ielts', 'toeic')),
  test_ref uuid,
  content_version int,
  parent_id uuid references public.attempts (id) on delete cascade,
  mode text not null check (mode in ('practice', 'drill', 'exam', 'diagnostic', 'impromptu')),
  skill text,
  parts int[] not null default '{}',
  feedback_mode text check (feedback_mode in ('instant', 'end')),
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  answers jsonb not null default '{}',
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  elapsed_seconds int,
  raw_score numeric,
  max_score numeric,
  band numeric(2, 1),
  band_is_floor boolean not null default false,
  band_pending boolean not null default false,
  notes text,
  sections text[] not null default '{}',
  current_section int,
  overall_band numeric(2, 1),
  section_deadlines jsonb,
  scaled_score jsonb,
  is_review boolean not null default false
);

-- A user has at most one unfinished attempt per test and mode.
create unique index attempts_one_open_idx on public.attempts (user_id, test_ref, mode) where status = 'in_progress' and test_ref is not null;
create index attempts_user_started_idx on public.attempts (user_id, started_at desc);

alter table public.attempts enable row level security;

create policy attempts_select on public.attempts for select to authenticated using (user_id = auth.uid());
create policy attempts_insert on public.attempts for insert to authenticated with check (user_id = auth.uid());
create policy attempts_update on public.attempts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy attempts_delete on public.attempts for delete to authenticated using (user_id = auth.uid());
