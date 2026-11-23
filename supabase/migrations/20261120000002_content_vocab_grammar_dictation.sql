-- S3 content: vocabulary, grammar, dictation.
-- Same rules as `tests`: everyone reads, only the seed script (service role) writes.
-- Every table: fixed `id` from the seed file + `version` (real PK is id + version),
-- `archived_at` hides an old version, content is never edited in place.

create table public.words (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  lemma text not null,
  pos text not null,
  cefr text check (cefr in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  variants text[] not null default '{}',
  ngsl_rank int,
  ipa_us text,
  ipa_uk text,
  definition_en text,
  example_en text,
  meaning_vi text,
  topic text,
  audio_us text,
  audio_uk text,
  is_ready boolean not null default false,
  source text,
  license text,
  tatoeba_id text,
  primary key (id, version)
);
create unique index words_lemma_pos_idx on public.words (lemma, pos, version);
create index words_browse_idx on public.words (cefr, topic, lemma) where archived_at is null;

create table public.decks (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null check (program in ('ielts', 'toeic')),
  slug text not null,
  title text not null,
  cefr text,
  topic text,
  sort_order int not null default 0,
  primary key (id, version)
);
create unique index decks_program_slug_idx on public.decks (program, slug, version);

-- Join rows are rebuilt by the seed script; no version of their own.
create table public.deck_words (
  deck_id uuid not null,
  word_id uuid not null,
  created_at timestamptz not null default now(),
  sort_order int not null default 0,
  primary key (deck_id, word_id)
);
create index deck_words_word_idx on public.deck_words (word_id);

create table public.collocations (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  phrase text not null,
  topic text,
  meaning_vi text,
  example text,
  cefr text,
  word_ids uuid[] not null default '{}',
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);

create table public.phrasal_verbs (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  phrase text not null,
  verb text not null,
  particle text not null,
  topic text,
  pattern text,
  type text check (type in ('separable', 'inseparable', 'intransitive')),
  register text check (register in ('writing_ok', 'speaking_only')),
  formal_alt text,
  band numeric(2, 1),
  senses jsonb not null default '[]',
  freq_rank int,
  source text,
  license text,
  primary key (id, version)
);

create table public.ideas (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  topic text not null,
  side text not null check (side in ('for', 'against')),
  claim text not null,
  reason text,
  example text,
  explanation_vi text,
  band numeric(2, 1),
  use_for text[] not null default '{}',
  collocation_ids uuid[] not null default '{}',
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);

create table public.grammar_tiers (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null check (program in ('ielts', 'toeic')),
  code text not null check (code in ('a1a2', 'foundation', 'developing', 'advanced')),
  name_vi text not null,
  name_en text not null,
  band_label text,
  sort_order int not null default 0,
  primary key (id, version)
);

create table public.grammar_topics (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  tier_id uuid not null,
  slug text not null,
  name_en text not null,
  name_vi text not null,
  description text,
  band_chip text,
  skills text[] not null default '{}',
  sort_order int not null default 0,
  primary key (id, version)
);

create table public.grammar_lessons (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  topic_id uuid,
  tier_id uuid,
  slug text not null,
  name_en text not null,
  name_vi text not null,
  kind text not null default 'lesson' check (kind in ('lesson', 'set')),
  focus text,
  content_vi text,
  content_en text,
  high_band_examples text[] not null default '{}',
  set_lesson_ids uuid[] not null default '{}',
  status text not null default 'ready' check (status in ('ready', 'coming_soon')),
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);

create table public.grammar_exercises (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  lesson_id uuid not null,
  sort_order int not null default 0,
  type text not null check (type in ('recognition', 'fill', 'correct', 'transform')),
  prompt text not null,
  sentence text,
  options jsonb,
  answers text[] not null default '{}',
  already_correct boolean not null default false,
  explanation_vi text,
  explanation_en text,
  use_in_check boolean not null default false,
  primary key (id, version)
);
create index grammar_exercises_lesson_idx on public.grammar_exercises (lesson_id, sort_order) where archived_at is null;

create table public.dictation_items (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null check (program in ('ielts', 'toeic')),
  title text not null,
  title_vi text,
  cefr text,
  topic text,
  audio_url text,
  sentences jsonb not null,
  toeic_test text,
  toeic_part smallint,
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);

do $$
declare t text;
begin
  foreach t in array array['words', 'decks', 'deck_words', 'collocations', 'phrasal_verbs', 'ideas',
                           'grammar_tiers', 'grammar_topics', 'grammar_lessons', 'grammar_exercises', 'dictation_items']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select', t);
  end loop;
end $$;
