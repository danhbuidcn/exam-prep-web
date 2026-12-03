-- Q35: learn ahead. `road_pace` = months the learner wants to finish the road in (12 / 9 / 6); it sets the daily target only.
-- `road_unit_exams` = one row per "Thi vượt chặng" attempt: the 20 questions (with answers) are saved when the exam starts,
-- graded when the learner submits; a passed row means every day of that unit counts as done.
alter table public.ielts_profiles
  add column road_pace int not null default 12 check (road_pace in (6, 9, 12));

create table public.road_unit_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  unit int not null check (unit between 1 and 36),
  questions jsonb not null,
  score int check (score >= 0),
  total int not null check (total > 0),
  passed boolean,
  finished_at timestamptz
);
create index road_unit_exams_user_idx on public.road_unit_exams (user_id, program, unit);

alter table public.road_unit_exams enable row level security;
create policy road_unit_exams_select on public.road_unit_exams for select to authenticated using (user_id = auth.uid());
create policy road_unit_exams_insert on public.road_unit_exams for insert to authenticated with check (user_id = auth.uid());
create policy road_unit_exams_update on public.road_unit_exams for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
