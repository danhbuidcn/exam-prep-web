-- Onboarding survey answers (F7) that had no column yet.
alter table public.ielts_profiles
  add column purpose text check (purpose in ('study', 'immigration', 'work', 'personal')),
  add column exam_experience text check (exam_experience in ('first', 'mock', 'real')),
  add column difficulties text[] not null default '{}';
