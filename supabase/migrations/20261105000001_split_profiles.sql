-- Split profiles: settings, IELTS goals and TOEIC goals get their own tables.
-- profiles keeps identity: display_name, program, onboarded_at, ai_daily_limit.

create table user_settings (
  user_id uuid primary key references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  locale text not null default 'vi' check (locale in ('vi','en')),
  theme text not null default 'system' check (theme in ('system','light','dark')),
  timezone text not null default 'Asia/Ho_Chi_Minh',
  reminder_time time default '20:00',
  paused_until date,
  send_audio_to_ai boolean not null default false
);

create table ielts_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  module text not null default 'academic' check (module in ('academic','general')),
  target_overall numeric(2,1) default 7.0,
  target_l numeric(2,1),
  target_r numeric(2,1),
  target_w numeric(2,1),
  target_s numeric(2,1),
  current_band numeric(2,1),
  exam_date date,
  minutes_per_day int not null default 120 check (minutes_per_day between 15 and 240),
  days_per_week int not null default 7 check (days_per_week between 3 and 7)
);

create table toeic_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  target_score int check (target_score between 10 and 990),
  exam_date date
);

insert into user_settings (user_id, locale, theme, timezone, reminder_time, paused_until, send_audio_to_ai)
  select id, locale, theme, timezone, reminder_time, paused_until, send_audio_to_ai from profiles;
insert into ielts_profiles (user_id, module, target_overall, target_l, target_r, target_w, target_s,
                            current_band, exam_date, minutes_per_day, days_per_week)
  select id, ielts_module, target_overall, target_l, target_r, target_w, target_s,
         current_band, exam_date, minutes_per_day, days_per_week from profiles;
insert into toeic_profiles (user_id, target_score, exam_date)
  select id, toeic_target, toeic_exam_date from profiles;

alter table profiles
  drop column ielts_module,
  drop column target_overall,
  drop column target_l,
  drop column target_r,
  drop column target_w,
  drop column target_s,
  drop column current_band,
  drop column exam_date,
  drop column minutes_per_day,
  drop column days_per_week,
  drop column timezone,
  drop column reminder_time,
  drop column paused_until,
  drop column locale,
  drop column theme,
  drop column send_audio_to_ai,
  drop column toeic_target,
  drop column toeic_exam_date;

alter table user_settings enable row level security;
alter table ielts_profiles enable row level security;
alter table toeic_profiles enable row level security;

-- Rows are created by the signup trigger; users may only read and update their own.
create policy user_settings_select on user_settings for select to authenticated using (user_id = auth.uid());
create policy user_settings_update on user_settings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ielts_profiles_select on ielts_profiles for select to authenticated using (user_id = auth.uid());
create policy ielts_profiles_update on ielts_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy toeic_profiles_select on toeic_profiles for select to authenticated using (user_id = auth.uid());
create policy toeic_profiles_update on toeic_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name) values (new.id, split_part(new.email, '@', 1));
  insert into public.user_settings (user_id) values (new.id);
  insert into public.ielts_profiles (user_id) values (new.id);
  insert into public.toeic_profiles (user_id) values (new.id);
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;
