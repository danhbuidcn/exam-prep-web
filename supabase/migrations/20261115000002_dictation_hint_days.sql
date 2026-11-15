-- C1: hints also count per (learner, lesson, sentence, UTC day), not only per run.
-- Restarting a lesson deletes the unfinished run, so a per-run count alone let hints taken in a
-- throwaway run be reused for free. The check uses the larger of the run count and the day count.
create table if not exists public.dictation_hint_days (
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  item_ref uuid not null,
  sentence_index int not null,
  used_on date not null,
  hints int not null default 0,
  primary key (user_id, item_ref, sentence_index, used_on)
);
alter table public.dictation_hint_days enable row level security;
drop policy if exists dictation_hint_days_select on public.dictation_hint_days;
create policy dictation_hint_days_select on public.dictation_hint_days for select to authenticated using (user_id = auth.uid());
drop policy if exists dictation_hint_days_insert on public.dictation_hint_days;
create policy dictation_hint_days_insert on public.dictation_hint_days for insert to authenticated with check (user_id = auth.uid());
drop policy if exists dictation_hint_days_update on public.dictation_hint_days;
create policy dictation_hint_days_update on public.dictation_hint_days for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Same signature as before; now also adds the hints to today's (UTC) row in one transaction.
-- security invoker: row-level policies limit it to the caller's own attempts and rows.
create or replace function public.dictation_add_hint(p_attempt uuid, p_index int, p_amount int default 1)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid;
  v_item uuid;
  v_count int;
begin
  if p_index < 0 or p_index >= 200 then
    return null;
  end if;
  update public.dictation_attempts a
     set hints = (
       select array_agg(coalesce(a.hints[i], 0) + case when i = p_index + 1 then greatest(p_amount, 0) else 0 end order by i)
         from generate_series(1, greatest(coalesce(array_length(a.hints, 1), 0), p_index + 1)) as i
     )
   where a.id = p_attempt
  returning a.user_id, a.item_ref, a.hints[p_index + 1] into v_user, v_item, v_count;
  if not found then
    return null;
  end if;
  insert into public.dictation_hint_days as d (user_id, item_ref, sentence_index, used_on, hints)
  values (v_user, v_item, p_index, (now() at time zone 'utc')::date, greatest(p_amount, 0))
  on conflict (user_id, item_ref, sentence_index, used_on) do update set hints = d.hints + excluded.hints;
  return v_count;
end;
$$;
