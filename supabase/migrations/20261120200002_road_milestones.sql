-- F11 Kiểm tra mốc: one row per milestone check (3 conditions). A failed check inserts a retry unit
-- ("Chặng Ôn luyện") on the road, built by code from `focus_skills` / `words_missing`.
create table public.road_milestone_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  milestone int not null check (milestone between 1 and 4),
  -- 1 = the trophy after the last unit of the milestone, r + 1 = the check at the end of retry unit r.
  attempt int not null check (attempt between 1 and 99),
  passed boolean not null,
  target numeric(2, 1) not null,
  overall numeric(2, 1) not null,
  bands jsonb not null,
  words int not null,
  words_needed int not null,
  low_skills text[] not null default '{}',
  focus_skills text[] not null default '{}',
  words_missing int not null default 0,
  unique (user_id, program, milestone, attempt)
);

alter table public.road_milestone_checks enable row level security;
create policy road_milestone_checks_select on public.road_milestone_checks for select to authenticated using (user_id = auth.uid());
create policy road_milestone_checks_insert on public.road_milestone_checks for insert to authenticated with check (user_id = auth.uid());

-- Road items now include the milestone trophy (`m{m}c1`) and the items of retry units (`m{m}r{r}s{step}i{item}`).
alter table public.road_item_progress drop constraint road_item_progress_item_key_check;
alter table public.road_item_progress add constraint road_item_progress_item_key_check
  check (item_key ~ '^(diag|u[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2}|m[1-4]c1|m[1-4]r[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2})$');

-- Words learned = words with a card in the FSRS Review state (either direction counts once).
create or replace function public.learned_word_count() returns int
language sql stable security invoker set search_path = public as $$
  select count(distinct user_word_id)::int from public.srs_cards where user_id = auth.uid() and state = 'review';
$$;
grant execute on function public.learned_word_count() to authenticated;
