-- S5: weekly study plan (F5, F6). One `plans` row per week, one `plan_items` row per task of a day.
alter table public.ielts_profiles
  add column plan_start_date date,
  add column milestone_ext int[] not null default '{0,0,0,0}';

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  week_index int not null check (week_index >= 1),
  week_start date not null,
  tier text not null check (tier in ('pre', 'foundation', 'format', 'precision')),
  milestone int check (milestone between 1 and 4),
  focus_skill text check (focus_skill in ('r', 'l', 'w', 's')),
  is_extension boolean not null default false,
  unique (user_id, program, week_start)
);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  day date not null,
  kind text not null,
  skill text check (skill in ('r', 'l', 'w', 's')),
  question_type text,
  content_type text,
  content_ref uuid,
  content_parts int[] not null default '{}',
  content_title text,
  minutes int not null check (minutes > 0),
  optional boolean not null default false,
  position int not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'skipped')),
  done_at timestamptz
);
create index plan_items_user_day_idx on public.plan_items (user_id, day);

alter table public.plans enable row level security;
alter table public.plan_items enable row level security;

do $$
declare t text;
begin
  foreach t in array array['plans', 'plan_items'] loop
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t || '_delete', t);
  end loop;
end $$;
