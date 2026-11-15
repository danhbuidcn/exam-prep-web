-- C1: dictation hints are counted on the server (the browser no longer reports them).
-- hints[n + 1] = hints used on sentence n; a revealed sentence adds 100 (its XP becomes 0).
alter table public.dictation_attempts add column if not exists hints int[] not null default '{}';

-- Adds p_amount hints to one sentence in one UPDATE (the row lock serialises concurrent calls, so no
-- lost updates) and returns the new count. The array is rebuilt 1-based with zeros, never with gaps.
-- security invoker: the row-level policies still limit it to the caller's own attempts.
create or replace function public.dictation_add_hint(p_attempt uuid, p_index int, p_amount int default 1)
returns int
language sql
security invoker
as $$
  update public.dictation_attempts a
     set hints = (
       select array_agg(coalesce(a.hints[i], 0) + case when i = p_index + 1 then greatest(p_amount, 0) else 0 end order by i)
         from generate_series(1, greatest(coalesce(array_length(a.hints, 1), 0), p_index + 1)) as i
     )
   where a.id = p_attempt and p_index >= 0 and p_index < 200
  returning a.hints[p_index + 1];
$$;

-- C1: the first time a learner sees a sentence's text on a (UTC) day, which run it was in.
-- A check or "show sentence" in another run that day pays no XP, so peeking in a throwaway run
-- and redoing the lesson does not pay. Rows are never updated or deleted by the learner.
create table if not exists public.dictation_seen (
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  item_ref uuid not null,
  sentence_index int not null,
  seen_on date not null default current_date,
  attempt_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_ref, sentence_index, seen_on)
);
alter table public.dictation_seen enable row level security;
drop policy if exists dictation_seen_select on public.dictation_seen;
create policy dictation_seen_select on public.dictation_seen for select to authenticated using (user_id = auth.uid());
drop policy if exists dictation_seen_insert on public.dictation_seen;
create policy dictation_seen_insert on public.dictation_seen for insert to authenticated with check (user_id = auth.uid());
