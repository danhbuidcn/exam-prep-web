-- Signup records the consents the user ticked. The client sends them as user metadata
-- (consent_terms, consent_voice, policy_version), so it also works when email confirmation delays the session.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  version text := coalesce(new.raw_user_meta_data ->> 'policy_version', 'unknown');
  terms boolean := coalesce(new.raw_user_meta_data ->> 'consent_terms', '') = 'true';
  voice boolean := coalesce(new.raw_user_meta_data ->> 'consent_voice', '') = 'true';
begin
  insert into public.profiles (user_id, display_name) values (new.id, split_part(new.email, '@', 1));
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
