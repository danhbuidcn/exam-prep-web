-- One round trip for "award XP": insert the XP event, advance the streak, and return what the
-- badge check needs. Runs as one transaction, so XP and streak can no longer disagree.
-- A repeated (kind, ref) still raises 23505 from the unique index, like the plain insert did.
create or replace function public.award_xp(p_user uuid, p_kind text, p_amount int, p_ref text)
returns jsonb
language plpgsql
security invoker
as $$
declare
  v_tz text;
  v_today date;
  v_current int;
  v_longest int;
  v_last date;
  v_total bigint;
  v_owned text[];
  v_full_tests int;
begin
  insert into public.xp_events (user_id, kind, amount, ref) values (p_user, p_kind, p_amount, p_ref);

  select coalesce(timezone, 'Asia/Ho_Chi_Minh') into v_tz from public.user_settings where user_id = p_user;
  v_today := (now() at time zone coalesce(v_tz, 'Asia/Ho_Chi_Minh'))::date;

  select current, longest, last_day into v_current, v_longest, v_last from public.streaks where user_id = p_user;
  v_current := coalesce(v_current, 0);
  v_longest := coalesce(v_longest, 0);

  if v_last is distinct from v_today then
    v_current := case when v_last is not null and v_today - v_last = 1 then v_current + 1 else 1 end;
    v_longest := greatest(v_longest, v_current);
    insert into public.streaks (user_id, current, longest, last_day) values (p_user, v_current, v_longest, v_today)
      on conflict (user_id) do update set current = excluded.current, longest = excluded.longest, last_day = excluded.last_day;
  end if;

  select coalesce(sum(amount), 0) into v_total from public.xp_events where user_id = p_user;
  select coalesce(array_agg(code), '{}') into v_owned from public.badges where user_id = p_user;
  select count(*) into v_full_tests from public.xp_events
    where user_id = p_user and kind in ('listening_full', 'reading_full');

  return jsonb_build_object(
    'total', v_total,
    'streak', v_current,
    'owned_badges', to_jsonb(v_owned),
    'full_tests', v_full_tests
  );
end;
$$;
