-- Owner 2026-11-11: AI gradings per user per day default 80 (as in the mockup); the "Pause" feature is removed.
alter table profiles alter column ai_daily_limit set default 80;
update profiles set ai_daily_limit = 80 where ai_daily_limit = 8;
alter table user_settings drop column paused_until;
