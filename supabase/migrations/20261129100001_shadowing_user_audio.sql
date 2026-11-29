-- Q28: a learner adds their own English audio (<= 10 minutes) with a transcript and shadows it like a built-in lesson.
-- Private bucket: <user_id>/<lesson_id>.<ext> (the server uploads with the service key; the learner can only read/delete own files).
create table public.shadowing_user_audio (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  audio_path text not null,
  duration_seconds int not null check (duration_seconds between 1 and 600),
  -- [{ "text": "...", "start": 0.0, "end": 3.2 }, ...] in seconds
  sentences jsonb not null check (jsonb_typeof(sentences) = 'array' and jsonb_array_length(sentences) between 1 and 200),
  created_at timestamptz not null default now()
);
create index shadowing_user_audio_user_idx on public.shadowing_user_audio (user_id, created_at desc);
alter table public.shadowing_user_audio enable row level security;
create policy shadowing_user_audio_select on public.shadowing_user_audio for select to authenticated using (user_id = auth.uid());
create policy shadowing_user_audio_insert on public.shadowing_user_audio for insert to authenticated with check (user_id = auth.uid());
create policy shadowing_user_audio_delete on public.shadowing_user_audio for delete to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shadowing-user-audio', 'shadowing-user-audio', false, 15728640, array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/webm', 'audio/ogg'])
on conflict (id) do nothing;

create policy shadowing_user_audio_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'shadowing-user-audio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy shadowing_user_audio_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'shadowing-user-audio' and (storage.foldername(name))[1] = auth.uid()::text);
