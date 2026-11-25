-- S4 F9: short writing of the foundation tier (sentences in units 3–7, a paragraph in units 8–12).
-- The prompt is built by code from the unit (grammar + theme) and a variant; the AI result is kept on the row.
create table public.short_writing_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  mode text not null check (mode in ('sentence', 'paragraph')),
  unit int not null check (unit between 3 and 12),
  variant int not null default 0 check (variant between 0 and 9),
  text text not null default '' check (char_length(text) <= 5000),
  word_count int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'grading', 'graded', 'failed')),
  saved_at timestamptz,
  submitted_at timestamptz,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  score numeric(3, 1),
  result jsonb
);
create index short_writing_attempts_user_idx on public.short_writing_attempts (user_id, unit, mode, created_at desc);

alter table public.short_writing_attempts enable row level security;
create policy short_writing_attempts_select on public.short_writing_attempts for select to authenticated using (user_id = auth.uid());
create policy short_writing_attempts_insert on public.short_writing_attempts for insert to authenticated with check (user_id = auth.uid());
create policy short_writing_attempts_update on public.short_writing_attempts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy short_writing_attempts_delete on public.short_writing_attempts for delete to authenticated using (user_id = auth.uid());
