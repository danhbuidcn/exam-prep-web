-- S4 content: Writing and Speaking prompts. Same rules as the other content tables:
-- everyone reads, only the seed script (service role) writes; id + version, archived_at hides old versions.

create table public.writing_prompts (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  test_id uuid,
  test_name text,
  task smallint not null check (task in (1, 2)),
  variant text not null default 'academic' check (variant in ('academic', 'general')),
  type text not null,
  letter_tone text check (letter_tone in ('formal', 'semi_formal', 'informal')),
  topic text,
  prompt_text text not null,
  chart jsonb,
  chart_text text,
  image_path text,
  image_alt text,
  min_words int not null,
  minutes int not null,
  sample_answer text,
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);
create index writing_prompts_test_idx on public.writing_prompts (test_id, task) where archived_at is null;

create table public.speaking_prompts (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  program text not null default 'ielts' check (program in ('ielts', 'toeic')),
  test_id uuid,
  test_name text,
  part smallint not null check (part between 1 and 3),
  topic text,
  category text,
  examiner_intro text,
  questions jsonb not null default '[]',
  cue_card jsonb,
  impromptu boolean not null default false,
  toolkit jsonb,
  sort_order int not null default 0,
  source text,
  license text,
  primary key (id, version)
);
create index speaking_prompts_test_idx on public.speaking_prompts (test_id, part) where archived_at is null;
create index speaking_prompts_impromptu_idx on public.speaking_prompts (part, category) where impromptu and archived_at is null;

do $$
declare t text;
begin
  foreach t in array array['writing_prompts', 'speaking_prompts']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select', t);
  end loop;
end $$;
