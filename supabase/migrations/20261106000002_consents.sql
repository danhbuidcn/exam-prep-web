-- Proof that a user agreed to (or withdrew) a policy. Append-only: users can read and add rows, never edit or delete.
-- The current state of a kind is its newest row. Rows go away with the account (cascade).
create table public.consents (
  id int generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  kind text not null check (kind in ('terms', 'voice')),
  granted boolean not null,
  policy_version text not null
);

create index consents_user_kind_idx on public.consents (user_id, kind, id desc);

alter table public.consents enable row level security;

create policy consents_select on public.consents for select to authenticated using (user_id = auth.uid());
create policy consents_insert on public.consents for insert to authenticated with check (user_id = auth.uid());
