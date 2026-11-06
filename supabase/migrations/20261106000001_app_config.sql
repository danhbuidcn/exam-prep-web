-- One row with the latest released app version. Written by scripts/release.sh (service role).
create table public.app_config (
  id boolean primary key default true check (id),
  latest_version text not null,
  min_version_code integer not null,
  update_url text,
  updated_at timestamptz not null default now()
);

alter table public.app_config enable row level security;
-- No policies: only the service role (API) reads and writes it.

insert into public.app_config (latest_version, min_version_code) values ('0.0.0', 0);
