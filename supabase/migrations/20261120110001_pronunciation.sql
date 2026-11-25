-- F8 pronunciation path: units (0-7), steps (rule cards) and exercise items.
-- Source files: content/pronunciation/units/unit-<n>.json, loaded by content/scripts/seed-pronunciation.mjs.
-- Ids are fixed: uid("pron-unit:<n>"), uid("pron-step:s<n>-<no>"), uid("pron-item:s<n>-<no>:<position>").

create table public.pronunciation_units (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unit_no int not null check (unit_no between 0 and 7),
  name_vi text not null,
  name_en text not null,
  source text,
  license text,
  primary key (id, version)
);
create unique index pronunciation_units_no_idx on public.pronunciation_units (unit_no, version);

create table public.pronunciation_steps (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unit_id uuid not null,
  unit_no int not null check (unit_no between 0 and 7),
  step_no int not null check (step_no between 1 and 10),
  -- `s<unit>-<step>`, the id the app shows in links (/ielts/pronunciation/step/s0-1).
  code text not null check (code ~ '^s[0-7]-([1-9]|10)$'),
  kind text not null check (kind in ('learn', 'review', 'check')),
  title_vi text not null,
  title_en text not null,
  minutes int not null check (minutes between 5 and 20),
  -- Rule cards [{ heading, body?, split?, examples: [{ word, ipa, note?, audio_path }] }]; empty for review and check steps.
  cards jsonb not null default '[]'::jsonb,
  -- Exercise types in order of first use, for the step details on the path.
  item_types text[] not null default '{}',
  item_count int not null default 0,
  source text,
  license text,
  primary key (id, version)
);
create unique index pronunciation_steps_code_idx on public.pronunciation_steps (code, version);
create index pronunciation_steps_order_idx on public.pronunciation_steps (unit_no, step_no) where archived_at is null;

create table public.pronunciation_items (
  id uuid not null,
  version int not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  step_id uuid not null,
  step_code text not null,
  position int not null check (position >= 0),
  type text not null check (type in ('count', 'group', 'silent', 'hear-ipa', 'ipa-word', 'word-ipa', 'pair', 'sort', 'context', 'spell', 'stress', 'weak', 'say')),
  -- The item as written in the unit file (prompt, options, answer, why). The API strips the answer before sending it.
  body jsonb not null,
  -- audio/pronunciation/<sha1>.mp3 (name from what is spoken, never the text).
  audio_path text,
  source text,
  license text,
  primary key (id, version)
);
create index pronunciation_items_step_idx on public.pronunciation_items (step_id, position) where archived_at is null;

do $$
declare t text;
begin
  foreach t in array array['pronunciation_units', 'pronunciation_steps', 'pronunciation_items']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select', t);
  end loop;
end $$;
