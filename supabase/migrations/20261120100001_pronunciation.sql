-- F8 pronunciation path: what the learner did. Units, steps and items live in the Content project
-- (pronunciation_*), referenced by `*_ref` ids and the step code `s<unit>-<step>`.

-- One row per step the learner tried: best and last score; passed_at set from the first run at 80% or more.
create table public.pronunciation_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  step_ref uuid not null,
  step_code text not null check (step_code ~ '^s[0-7]-([1-9]|10)$'),
  best_percent int not null check (best_percent between 0 and 100),
  last_percent int not null check (last_percent between 0 and 100),
  tries int not null default 1 check (tries >= 1),
  passed_at timestamptz,
  unique (user_id, step_code)
);

-- One run of a step. The server grades every answer; only the first answer of each item counts.
create table public.pronunciation_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  step_ref uuid not null,
  step_code text not null check (step_code ~ '^s[0-7]-([1-9]|10)$'),
  content_version int not null default 1,
  -- The items of this run in order (a review step is put together when the run starts).
  item_refs uuid[] not null,
  -- { "<index>": { "value": <answer>, "correct": bool, "counted": bool } }: first answer of each item.
  answers jsonb not null default '{}'::jsonb,
  percent int check (percent between 0 and 100),
  passed boolean,
  finished_at timestamptz
);
create index pronunciation_attempts_user_step_idx on public.pronunciation_attempts (user_id, step_code, created_at desc);

-- Pronunciation mistake log: items answered wrong. The review step of the next unit draws from it.
create table public.pronunciation_mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  item_ref uuid not null,
  step_code text not null check (step_code ~ '^s[0-7]-([1-9]|10)$'),
  unit_no int not null check (unit_no between 0 and 7),
  -- Short label shown in the mistake card (the word or sentence of the item).
  label text not null,
  wrong_count int not null default 1 check (wrong_count >= 1),
  last_wrong_at timestamptz not null default now(),
  fixed_at timestamptz,
  unique (user_id, item_ref)
);
create index pronunciation_mistakes_user_unit_idx on public.pronunciation_mistakes (user_id, unit_no, last_wrong_at desc);

do $$
declare t text;
begin
  foreach t in array array['pronunciation_progress', 'pronunciation_attempts', 'pronunciation_mistakes']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t || '_delete', t);
  end loop;
end $$;
