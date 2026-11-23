-- Public bucket for generated audio (dictation sentences now; listening later).
-- Files are named by a hash, never by their text, so a listing does not reveal answers.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', true, 5242880, array['audio/mpeg'])
on conflict (id) do nothing;
