-- profiles.id (uuid = auth.users.id) becomes user_id; id is now an auto-increment int.
-- The 1-to-1 tables (user_settings, ielts_profiles, toeic_profiles, streaks) get the same shape.
-- Every other user table keeps its own id and points user_id at profiles(user_id).
-- RLS policies follow the renamed column automatically.

alter table profiles rename column id to user_id;
alter table profiles add constraint profiles_user_id_key unique (user_id);

-- Drops the primary key and, with it, every foreign key that points at it.
alter table profiles drop constraint profiles_pkey cascade;
alter table profiles add column id int generated always as identity primary key;

alter table user_settings drop constraint user_settings_pkey;
alter table user_settings add column id int generated always as identity primary key;
alter table user_settings add constraint user_settings_user_id_key unique (user_id);

alter table ielts_profiles drop constraint ielts_profiles_pkey;
alter table ielts_profiles add column id int generated always as identity primary key;
alter table ielts_profiles add constraint ielts_profiles_user_id_key unique (user_id);

alter table toeic_profiles drop constraint toeic_profiles_pkey;
alter table toeic_profiles add column id int generated always as identity primary key;
alter table toeic_profiles add constraint toeic_profiles_user_id_key unique (user_id);

alter table streaks drop constraint streaks_pkey;
alter table streaks add column id int generated always as identity primary key;
alter table streaks add constraint streaks_user_id_key unique (user_id);

alter table xp_events add constraint xp_events_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table badges add constraint badges_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table notifications add constraint notifications_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table ai_jobs add constraint ai_jobs_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table content_reports add constraint content_reports_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table streaks add constraint streaks_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table user_settings add constraint user_settings_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table ielts_profiles add constraint ielts_profiles_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;
alter table toeic_profiles add constraint toeic_profiles_user_id_fkey foreign key (user_id) references profiles (user_id) on delete cascade;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name) values (new.id, split_part(new.email, '@', 1));
  insert into public.user_settings (user_id) values (new.id);
  insert into public.ielts_profiles (user_id) values (new.id);
  insert into public.toeic_profiles (user_id) values (new.id);
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;
