-- F11: the learning road. The road itself (46 units x 10 steps x items) is built by code from a template;
-- the database keeps only what the learner finished, plus the unit the road started at.
alter table public.ielts_profiles
  add column road_start_unit int check (road_start_unit between 1 and 46);

create table public.road_item_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  -- `u{unit}s{step}i{item}` (or `diag` for the placement check).
  item_key text not null check (item_key ~ '^(diag|u[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2})$'),
  kind text not null,
  done_at timestamptz not null default now(),
  unique (user_id, program, item_key)
);
create index road_item_progress_user_done_idx on public.road_item_progress (user_id, done_at desc);

alter table public.road_item_progress enable row level security;
create policy road_item_progress_select on public.road_item_progress for select to authenticated using (user_id = auth.uid());
create policy road_item_progress_insert on public.road_item_progress for insert to authenticated with check (user_id = auth.uid());
create policy road_item_progress_update on public.road_item_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy road_item_progress_delete on public.road_item_progress for delete to authenticated using (user_id = auth.uid());
