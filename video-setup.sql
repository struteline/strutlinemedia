-- Run ONCE in Supabase → SQL Editor (before uploading the new files).
alter table public.projects add column if not exists video_url text
  check (video_url is null or (video_url ~* '^https?://' and char_length(video_url) <= 500));

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
where id = 'portfolio';
