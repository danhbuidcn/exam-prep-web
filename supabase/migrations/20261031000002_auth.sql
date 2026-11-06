-- Login: profiles belong to Supabase Auth users; every user table is isolated by RLS.

-- The single-user default profile has no auth user; drop it (and its cascading rows) before adding the FK.
delete from profiles where id not in (select id from auth.users);

alter table profiles
  add constraint profiles_id_fkey foreign key (id) references auth.users (id) on delete cascade;
alter table profiles add column ai_daily_limit int not null default 8 check (ai_daily_limit >= 0);

-- A signup creates the profile and streak rows.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name) values (new.id, split_part(new.email, '@', 1));
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users may not raise their own AI budget; only the service key or SQL can.
create function public.protect_ai_daily_limit()
returns trigger
language plpgsql
as $$
begin
  if new.ai_daily_limit is distinct from old.ai_daily_limit and auth.role() = 'authenticated' then
    raise exception 'ai_daily_limit can only be changed by an admin';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_ai_daily_limit
  before update on profiles
  for each row execute function public.protect_ai_daily_limit();

-- Owner-only access. ai_usage and ai_cache keep RLS with no policies (service key only).
create policy profiles_select on profiles for select to authenticated using (id = auth.uid());
create policy profiles_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy xp_events_all on xp_events for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy streaks_all on streaks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy badges_all on badges for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_all on notifications for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy content_reports_all on content_reports for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Jobs are created and run by the server (service key); users may only read their own,
-- otherwise they could insert 'done' jobs or skip the AI budget.
create policy ai_jobs_select on ai_jobs for select to authenticated using (user_id = auth.uid());
