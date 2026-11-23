-- Mock tests (S2). One test = one row; the whole test is in `body` so opening it is one query.
-- Content is public and read-only through the app: everyone can select, nobody can write
-- (only the seed script, with the service role, writes). Content is never edited in place:
-- a fix is a new row with a higher `version`, and the old row gets `archived_at`.
create table public.tests (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null check (program in ('ielts', 'toeic')),
  skill text not null check (skill in ('listening', 'reading')),
  module text check (module in ('academic', 'general')),
  series text,
  test_no int,
  title text not null,
  kind text not null default 'full' check (kind in ('full', 'placement')),
  topics text[] not null default '{}',
  question_count int not null,
  asset_paths text[] not null default '{}',
  source text,
  license text,
  body jsonb not null,
  primary key (id, version)
);

create index tests_browse_idx on public.tests (program, skill, module) where archived_at is null;

alter table public.tests enable row level security;

create policy tests_select on public.tests for select to anon, authenticated using (true);
