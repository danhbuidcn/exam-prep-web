-- Google (OAuth) sign-up carries no consent metadata. The button says "continuing means you agree
-- to the Terms and Privacy policy", so a non-email sign-up records the terms consent. Voice stays off.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  oauth boolean := coalesce(new.raw_app_meta_data ->> 'provider', 'email') <> 'email';
  version text := coalesce(new.raw_user_meta_data ->> 'policy_version', case when oauth then '2026-11' else 'unknown' end);
  terms boolean := oauth or coalesce(new.raw_user_meta_data ->> 'consent_terms', '') = 'true';
  voice boolean := coalesce(new.raw_user_meta_data ->> 'consent_voice', '') = 'true';
begin
  insert into public.profiles (user_id, display_name)
    values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)));
  insert into public.user_settings (user_id, send_audio_to_ai) values (new.id, voice);
  insert into public.ielts_profiles (user_id) values (new.id);
  insert into public.toeic_profiles (user_id) values (new.id);
  insert into public.streaks (user_id) values (new.id);
  if terms then
    insert into public.consents (user_id, kind, granted, policy_version) values (new.id, 'terms', true, version);
  end if;
  if voice then
    insert into public.consents (user_id, kind, granted, policy_version) values (new.id, 'voice', true, version);
  end if;
  return new;
end;
$$;
