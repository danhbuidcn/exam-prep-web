-- S4 personal data: Writing and Speaking attempts, answers, AI feedback, rewrite cards, repeated mistakes.
-- Columns ending in _ref point to rows in the Content project (no foreign key, checked in code).

-- One Writing sitting: a whole test (2 tasks, counts toward band) or one task practised alone.
create table public.writing_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  test_ref uuid not null,
  module text not null default 'academic' check (module in ('academic', 'general')),
  scope text not null check (scope in ('full', 'task')),
  tasks smallint[] not null,
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  time_spent_seconds int,
  submitted_at timestamptz,
  origin text not null default 'practice' check (origin in ('practice', 'exam', 'diagnostic', 'milestone', 'tool'))
);
create index writing_attempts_user_idx on public.writing_attempts (user_id, created_at desc);

-- One row per task.
create table public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  attempt_id uuid not null references public.writing_attempts (id) on delete cascade,
  prompt_ref uuid not null,
  content_version int not null default 1,
  task smallint not null check (task in (1, 2)),
  text text not null default '' check (char_length(text) <= 20000),
  word_count int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'too_short', 'grading', 'graded', 'failed')),
  time_spent_seconds int,
  saved_at timestamptz,
  submitted_at timestamptz,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  origin text not null default 'practice',
  unique (attempt_id, task)
);

-- One Speaking sitting (mock test parts or Impromptu).
create table public.speaking_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null default 'test' check (kind in ('test', 'impromptu')),
  test_ref uuid,
  prompt_ref uuid,
  topic text,
  parts smallint[] not null,
  status text not null default 'recording' check (status in ('recording', 'submitted', 'abandoned')),
  submitted_at timestamptz,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  origin text not null default 'practice'
);
create index speaking_attempts_user_idx on public.speaking_attempts (user_id, kind, created_at desc);

-- One row per answer.
create table public.speaking_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  attempt_id uuid not null references public.speaking_attempts (id) on delete cascade,
  prompt_ref uuid,
  content_version int not null default 1,
  part smallint not null check (part between 1 and 3),
  answer_index int not null,
  question text,
  audio_path text,
  duration_ms int,
  status text not null check (status in ('recorded', 'silent', 'waiting_whisper', 'too_short', 'transcribed', 'skipped')),
  transcript text,
  words jsonb,
  metrics jsonb,
  origin text not null default 'practice',
  unique (attempt_id, answer_index)
);

-- Grading result. Writing: one row per task. Speaking: one row per attempt.
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  skill text not null check (skill in ('writing', 'speaking')),
  kind text not null,
  writing_submission_id uuid unique references public.writing_submissions (id) on delete cascade,
  attempt_id uuid unique references public.speaking_attempts (id) on delete cascade,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  overall numeric(2, 1),
  result jsonb not null,
  lang text not null default 'vi',
  check ((skill = 'writing') = (writing_submission_id is not null)),
  check ((skill = 'speaking') = (attempt_id is not null))
);
create index feedback_user_idx on public.feedback (user_id, skill, created_at desc);

create table public.rewrite_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  feedback_id uuid not null references public.feedback (id) on delete cascade,
  card_key text not null,
  input_mode text not null check (input_mode in ('typed', 'spoken')),
  text text check (char_length(text) <= 2000),
  audio_path text,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  fixed_count int not null default 0,
  total int not null default 0,
  revealed boolean not null default false,
  xp_awarded boolean not null default false
);
create index rewrite_attempts_card_idx on public.rewrite_attempts (feedback_id, card_key, created_at desc);

-- Repeated Writing/Speaking mistakes: +1 per graded piece that has the type (several in one piece count once).
create table public.writing_speaking_mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  skill text not null check (skill in ('writing', 'speaking')),
  criterion text not null,
  type text not null,
  count int not null default 0,
  last_seen_at timestamptz not null default now(),
  last_quote text,
  last_fix text,
  feedback_id uuid references public.feedback (id) on delete set null,
  unique (user_id, skill, type)
);

do $$
declare t text;
begin
  foreach t in array array['writing_attempts', 'writing_submissions', 'speaking_attempts', 'speaking_submissions',
                           'feedback', 'rewrite_attempts', 'writing_speaking_mistakes']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t || '_delete', t);
  end loop;
end $$;

-- Feedback and mistake counters are written by the server only (after grading); learners can read them.
drop policy feedback_insert on public.feedback;
drop policy feedback_update on public.feedback;
drop policy feedback_delete on public.feedback;
drop policy writing_speaking_mistakes_insert on public.writing_speaking_mistakes;
drop policy writing_speaking_mistakes_update on public.writing_speaking_mistakes;

-- One XP event per (user, kind, ref) for the S4 kinds: a double submit cannot pay twice.
create unique index xp_events_s4_ref_idx on public.xp_events (user_id, kind, ref)
  where ref is not null and kind in ('writing_submit', 'speaking_submit', 'rewrite_fixed', 'rewrite_spoken');

-- Private bucket for answer recordings: <user_id>/<attempt_id>/<answer_index>.webm (the server uploads with the service key).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('speaking-audio', 'speaking-audio', false, 20971520, array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'])
on conflict (id) do nothing;

create policy speaking_audio_select on storage.objects for select to authenticated
  using (bucket_id = 'speaking-audio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy speaking_audio_delete on storage.objects for delete to authenticated
  using (bucket_id = 'speaking-audio' and (storage.foldername(name))[1] = auth.uid()::text);
