-- F9: learning word groups. One row per (user, group slug) when the learner finishes a group session;
-- the words go into user_words (source 'group') and get SRS cards. Group content lives in the Content project.
alter table public.user_words drop constraint user_words_source_check;
alter table public.user_words add constraint user_words_source_check
  check (source in ('library', 'deck', 'group', 'reading', 'listening', 'writing', 'speaking',
                    'shadowing', 'dictation', 'manual', 'import', 'feedback', 'misses'));

create table public.user_group_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  group_slug text not null check (char_length(group_slug) between 1 and 120),
  completed_at timestamptz not null default now(),
  -- Practice questions answered right on the first try / questions asked in the session.
  first_try_correct int not null default 0 check (first_try_correct >= 0),
  questions int not null default 0 check (questions >= 0),
  words int not null default 0 check (words >= 0),
  unique (user_id, program, group_slug)
);
create index user_group_progress_user_idx on public.user_group_progress (user_id, completed_at desc);

alter table public.user_group_progress enable row level security;
create policy user_group_progress_select on public.user_group_progress for select to authenticated using (user_id = auth.uid());
create policy user_group_progress_insert on public.user_group_progress for insert to authenticated with check (user_id = auth.uid());
create policy user_group_progress_update on public.user_group_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_group_progress_delete on public.user_group_progress for delete to authenticated using (user_id = auth.uid());
