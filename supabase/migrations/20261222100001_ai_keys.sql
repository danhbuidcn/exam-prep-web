-- User-owned AI keys (max 5 per user, one active). The key is encrypted by the server (AES-256-GCM); the browser never gets it back.
-- Only the server (service role) writes rows. The owner may read the non-secret columns.
create table public.ai_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  provider text not null check (provider in ('gemini', 'openai', 'claude', 'other')),
  model text not null check (char_length(model) between 1 and 100),
  base_url text check (base_url is null or base_url ~ '^https://'),
  key_cipher text not null,
  key_last4 text not null check (char_length(key_last4) <= 4),
  active boolean not null default false,
  check ((provider = 'other') = (base_url is not null))
);
create index ai_keys_user_idx on public.ai_keys (user_id);
create unique index ai_keys_one_active_idx on public.ai_keys (user_id) where active;

create function public.ai_keys_max_five() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.ai_keys where user_id = new.user_id) >= 5 then
    raise exception 'ai_keys_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger ai_keys_max_five before insert on public.ai_keys for each row execute function public.ai_keys_max_five();

alter table public.ai_keys enable row level security;
revoke all on public.ai_keys from anon, authenticated;
grant select (id, user_id, created_at, provider, model, base_url, key_last4, active) on public.ai_keys to authenticated;
create policy ai_keys_select on public.ai_keys for select to authenticated using (user_id = auth.uid());
