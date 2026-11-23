-- F9: dictionary-style entries on words + word groups (6-8 words with a context passage).
-- Format of both: content/seed/vocab/word-groups-format.md

-- Full learner's-dictionary entry (ipa_uk, ipa_us, senses[], collocations[], family[], synonyms[], antonyms[], mistakes_vi[], ielts_tip).
-- null = not written yet; the app keeps the old card for those words.
alter table public.words add column entry jsonb;

create table public.word_groups (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  slug text not null,
  title_en text not null,
  title_vi text not null,
  cefr text not null check (cefr in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  topic text not null,
  sort_order int not null default 0,
  word_ids uuid[] not null check (cardinality(word_ids) between 6 and 8),
  -- Group words are marked [[surface|lemma]] (or [[lemma]]) so the app can bold them and open the entry.
  passage_en text not null,
  passage_vi text not null,
  -- Optional table telling near-synonyms in the group apart: [{ word, note_vi, example_en }].
  contrast jsonb,
  source text,
  license text,
  primary key (id, version)
);
create unique index word_groups_program_slug_idx on public.word_groups (program, slug, version);
create index word_groups_order_idx on public.word_groups (program, sort_order) where archived_at is null;
create index word_groups_word_ids_idx on public.word_groups using gin (word_ids);

alter table public.word_groups enable row level security;
create policy word_groups_select on public.word_groups for select to anon, authenticated using (true);
