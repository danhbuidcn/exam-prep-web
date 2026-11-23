-- F9 v2: group type, hook, diagram, exercises on word_groups + word_roots (root overview).
-- Format: content/seed/vocab/word-groups-format.md. Old rows (type null) keep working: the app shows them as plain topic groups.

alter table public.word_groups
  add column type text check (type in ('root', 'topic', 'family', 'collocation', 'synonym')),
  -- Opening question and the one-sentence reason the words are together.
  add column hook_vi text,
  add column link_vi text,
  -- Diagram data, shape depends on type: topic buckets, family forms, collocation verb rows, synonym scale. null for root.
  add column diagram jsonb,
  -- { fill, coll, form, listen, recall, write }, each with options/answer/why_vi (see the format doc).
  add column exercises jsonb,
  add column minutes int check (minutes is null or minutes between 3 and 15),
  -- Root groups only: the root (word_roots.slug) and "1/2" = part of how many groups that root is split into.
  add column root_slug text,
  add column root_part text;

create index word_groups_root_idx on public.word_groups (program, root_slug) where root_slug is not null;

create table public.word_roots (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  slug text not null,
  form text not null,
  alt text not null default '',
  -- Plain spellings of the root as they appear inside words: {pend,pens}.
  forms text[] not null check (cardinality(forms) >= 1),
  meaning_vi text not null,
  cefr text not null check (cefr in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  origin_note_vi text not null,
  sort_order int not null default 0,
  -- Overview table in display order (→ words) and the prefixes/suffixes it uses: [{ text, gloss_vi }].
  word_ids uuid[] not null,
  affixes jsonb not null default '[]'::jsonb,
  source text,
  license text,
  primary key (id, version)
);
create unique index word_roots_program_slug_idx on public.word_roots (program, slug, version);
create index word_roots_order_idx on public.word_roots (program, sort_order) where archived_at is null;

alter table public.word_roots enable row level security;
create policy word_roots_select on public.word_roots for select to anon, authenticated using (true);
