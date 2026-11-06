create table profiles (
  id uuid primary key,
  created_at timestamptz not null default now(),
  display_name text,
  program text not null default 'ielts' check (program in ('ielts','toeic')),
  ielts_module text not null default 'academic' check (ielts_module in ('academic','general')),
  target_overall numeric(2,1) default 7.0,
  target_l numeric(2,1),
  target_r numeric(2,1),
  target_w numeric(2,1),
  target_s numeric(2,1),
  current_band numeric(2,1),
  exam_date date,
  minutes_per_day int not null default 120 check (minutes_per_day between 15 and 240),
  days_per_week int not null default 7 check (days_per_week between 3 and 7),
  timezone text not null default 'Asia/Ho_Chi_Minh',
  reminder_time time default '20:00',
  paused_until date,
  locale text not null default 'vi' check (locale in ('vi','en')),
  theme text not null default 'system' check (theme in ('system','light','dark')),
  send_audio_to_ai boolean not null default false,
  toeic_target int,
  toeic_exam_date date,
  onboarded_at timestamptz
);

create table xp_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null,
  amount int not null,
  ref text
);

create table streaks (
  user_id uuid primary key references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  current int not null default 0,
  longest int not null default 0,
  last_day date
);

create table badges (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references profiles(id) on delete cascade,
  code text not null,
  earned_at timestamptz not null default now(),
  unique (user_id, code)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  link text,
  read_at timestamptz
);

create table ai_jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null,
  input jsonb not null,
  input_hash text not null,
  status text not null default 'pending' check (status in ('pending','running','done','failed')),
  attempts int not null default 0,
  next_run_at timestamptz not null default now(),
  last_error text,
  result jsonb,
  finished_at timestamptz
);
create index ai_jobs_queue_idx on ai_jobs (status, next_run_at);

create table ai_usage (
  created_at timestamptz not null default now(),
  day date not null,
  model text not null,
  calls int not null default 0,
  primary key (day, model)
);

create table ai_cache (
  input_hash text primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  result jsonb not null
);

create table content_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references profiles(id) on delete cascade,
  ref text not null,
  note text not null,
  resolved boolean not null default false
);

-- RLS on, no policies: only the service key (bypasses RLS) can access data.
alter table profiles enable row level security;
alter table xp_events enable row level security;
alter table streaks enable row level security;
alter table badges enable row level security;
alter table notifications enable row level security;
alter table ai_jobs enable row level security;
alter table ai_usage enable row level security;
alter table ai_cache enable row level security;
alter table content_reports enable row level security;
