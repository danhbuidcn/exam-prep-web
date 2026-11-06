-- When a job was claimed; lets the queue reclaim 'running' jobs orphaned by a crash.
alter table ai_jobs add column if not exists started_at timestamptz;
