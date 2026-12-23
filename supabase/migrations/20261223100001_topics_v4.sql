-- Daily topics v4: each topic has goals and 3 lessons (phrases, dialogue, role-play). Add-only.
-- `sentences` stays as the flat list the older app reads; each sentence also carries `lesson` (0-2).
alter table public.dictation_items
  add column goals jsonb,
  add column lessons jsonb;

-- One row per learner + topic + lesson: where the learner stopped and the quiz answers.
-- A row with completed_at = the lesson is done; a row without = in progress.
create table public.topic_lesson_progress (
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  item_id uuid not null,
  lesson_index int not null check (lesson_index between 0 and 2),
  step text not null default 'learn' check (step in ('learn', 'practice', 'roleplay', 'quiz', 'result')),
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id, lesson_index)
);

alter table public.topic_lesson_progress enable row level security;
create policy topic_lesson_progress_select on public.topic_lesson_progress for select to authenticated using (user_id = auth.uid());
create policy topic_lesson_progress_insert on public.topic_lesson_progress for insert to authenticated with check (user_id = auth.uid());
create policy topic_lesson_progress_update on public.topic_lesson_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
