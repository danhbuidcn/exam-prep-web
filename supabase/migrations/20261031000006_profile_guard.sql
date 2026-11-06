-- One guard for profile columns that users must never change themselves (service key / SQL only).
-- Replaces protect_ai_daily_limit and also covers a future `role` column if it exists.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
as $$
declare
  n jsonb := to_jsonb(new);
  o jsonb := to_jsonb(old);
  col text;
begin
  if auth.role() = 'authenticated' then
    foreach col in array array['ai_daily_limit', 'role'] loop
      if n -> col is distinct from o -> col then
        raise exception '% can only be changed by an admin', col;
      end if;
    end loop;
  end if;
  return new;
end;
$$;

drop trigger profiles_protect_ai_daily_limit on profiles;
create trigger profiles_protect_columns
  before update on profiles
  for each row execute function public.protect_profile_columns();
drop function public.protect_ai_daily_limit();
