-- Server-side XP total: avoids PostgREST's 1000-row response cap when summing in the client.
create or replace function public.xp_total(p_user uuid)
returns bigint
language sql
stable
security invoker
as $$
  select coalesce(sum(amount), 0)::bigint from public.xp_events where user_id = p_user;
$$;
