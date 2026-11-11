-- S3 personal data: saved words, SRS cards, grammar progress, dictation.
-- Columns ending in _ref point to rows in the Content project (no foreign key, checked in code).

alter table public.user_settings
  add column vocab_mode text not null default 'mixed' check (vocab_mode in ('recognition', 'production', 'mixed')),
  add column vocab_batch int not null default 40 check (vocab_batch in (0, 20, 40, 50)),
  add column vocab_exercises text[] not null default '{flip,choice,typing}',
  add column grammar_explain_lang text not null default 'vi' check (grammar_explain_lang in ('vi', 'en'));

create table public.user_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null default 'word' check (kind in ('word', 'collocation', 'phrasal')),
  content_ref uuid,
  custom_text text,
  custom_meaning_vi text,
  source text not null check (source in ('library', 'deck', 'reading', 'listening', 'writing', 'speaking',
                                         'shadowing', 'dictation', 'manual', 'import', 'feedback', 'misses')),
  source_ref text,
  source_title text,
  contexts text[] not null default '{}',
  check (content_ref is not null or custom_text is not null)
);
-- One row per library item, one row per custom text (case-insensitive).
create unique index user_words_ref_idx on public.user_words (user_id, kind, content_ref) where content_ref is not null;
create unique index user_words_custom_idx on public.user_words (user_id, kind, lower(custom_text)) where content_ref is null;

create table public.srs_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  user_word_id uuid not null references public.user_words (id) on delete cascade,
  direction text not null check (direction in ('recognition', 'production')),
  state text not null default 'new',
  due timestamptz not null default now(),
  stability float8 not null default 0,
  difficulty float8 not null default 0,
  elapsed_days int not null default 0,
  scheduled_days int not null default 0,
  reps int not null default 0,
  lapses int not null default 0,
  last_review timestamptz,
  unique (user_word_id, direction)
);
create index srs_cards_due_idx on public.srs_cards (user_id, due);

create table public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  card_id uuid not null references public.srs_cards (id) on delete cascade,
  rating smallint not null check (rating between 1 and 4),
  exercise text not null,
  used_hint boolean not null default false,
  correct boolean not null,
  reviewed_at timestamptz not null default now(),
  session_id uuid
);
create index review_logs_user_idx on public.review_logs (user_id, reviewed_at desc);

create table public.user_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  idea_ref uuid,
  topic text,
  text text not null check (char_length(text) <= 600)
);

create table public.grammar_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  lesson_ref uuid not null,
  content_version int not null default 1,
  current_index int not null default 0,
  answers jsonb not null default '{}',
  correct_count int not null default 0,
  completed_at timestamptz,
  unique (user_id, lesson_ref)
);

create table public.grammar_mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  exercise_ref uuid not null,
  lesson_ref uuid not null,
  user_answer text not null,
  wrong_count int not null default 1,
  resolved_at timestamptz,
  unique (user_id, exercise_ref)
);

create table public.grammar_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  start_tier text not null,
  reached_tier text,
  answers jsonb not null default '[]',
  finished_at timestamptz
);
create index grammar_checks_user_idx on public.grammar_checks (user_id, created_at desc);

create table public.dictation_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  item_ref uuid not null,
  content_version int not null default 1,
  mode text not null check (mode in ('full', 'blanks')),
  current_index int not null default 0,
  results jsonb not null default '[]',
  accuracy numeric(5, 2),
  finished_at timestamptz
);
create index dictation_attempts_user_idx on public.dictation_attempts (user_id, item_ref, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['user_words', 'srs_cards', 'review_logs', 'user_ideas',
                           'grammar_progress', 'grammar_mistakes', 'grammar_checks', 'dictation_attempts']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t || '_delete', t);
  end loop;
end $$;

-- One XP event per (user, kind, ref) for the S3 kinds: double submits cannot pay twice, and the "already paid?" lookup is indexed.
create unique index xp_events_s3_ref_idx on public.xp_events (user_id, kind, ref)
  where ref is not null and kind in ('vocab_session', 'grammar_correct', 'dictation_sentence');
create index review_logs_session_idx on public.review_logs (session_id) where session_id is not null;
