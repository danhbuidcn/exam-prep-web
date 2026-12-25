-- Password reset by 6-digit email code: server-side counters.
-- Keys are SHA-256 hashes (never the email or the IP). Only the server (service role) calls these functions.
-- State depends only on what was asked for, never on whether the email has an account.
create table public.reset_codes (
  email_key text primary key,
  sent_at timestamptz not null,
  fails int not null default 0
);
create table public.reset_hits (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('email', 'ip')),
  key text not null,
  at timestamptz not null default now()
);
create index reset_hits_key_idx on public.reset_hits (kind, key, at);

alter table public.reset_codes enable row level security;
alter table public.reset_hits enable row level security;
revoke all on public.reset_codes, public.reset_hits from anon, authenticated;

-- Ask for a new code. 'ok' = send it. 'wait' = last send under 60 s ago. 'limited' = over 5 per email or 20 per IP in 1 hour.
create function public.reset_request(p_email text, p_ip text) returns text
language plpgsql security definer set search_path = public as $$
declare r public.reset_codes;
begin
  delete from public.reset_hits where at < now() - interval '1 hour';
  insert into public.reset_codes (email_key, sent_at, fails) values (p_email, now() - interval '1 day', 5) on conflict do nothing;
  select * into r from public.reset_codes where email_key = p_email for update;
  if r.sent_at > now() - interval '60 seconds' then return 'wait'; end if;
  if (select count(*) from public.reset_hits where kind = 'email' and key = p_email) >= 5
     or (select count(*) from public.reset_hits where kind = 'ip' and key = p_ip) >= 20 then
    return 'limited';
  end if;
  update public.reset_codes set sent_at = now(), fails = 0 where email_key = p_email;
  insert into public.reset_hits (kind, key) values ('email', p_email), ('ip', p_ip);
  return 'ok';
end $$;

-- Count one try before the code is checked. 'ok' = go on. 'expired' = none sent or older than 10 min. 'locked' = 5 wrong tries.
create function public.reset_attempt(p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare r public.reset_codes;
begin
  select * into r from public.reset_codes where email_key = p_email for update;
  if not found or r.sent_at < now() - interval '10 minutes' then return 'expired'; end if;
  if r.fails >= 5 then return 'locked'; end if;
  update public.reset_codes set fails = fails + 1 where email_key = p_email;
  return 'ok';
end $$;

-- The code was used: it cannot be tried again.
create function public.reset_done(p_email text) returns void
language sql security definer set search_path = public as $$
  delete from public.reset_codes where email_key = p_email;
$$;

revoke all on function public.reset_request(text, text), public.reset_attempt(text), public.reset_done(text) from public, anon, authenticated;
grant execute on function public.reset_request(text, text), public.reset_attempt(text), public.reset_done(text) to service_role;
