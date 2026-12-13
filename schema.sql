-- =====================================================================
-- STRUTLINE MEDIA — Supabase schema, Row Level Security and Storage
-- Run this whole file once in: Supabase Dashboard → SQL Editor.
-- =====================================================================

-- ---------- Admins -------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Tables -------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 400),
  description text not null default '' check (char_length(description) <= 4000),
  benefits jsonb not null default '[]'::jsonb,
  process jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  title text not null check (char_length(title) between 1 and 200),
  client_name text,
  industry text,
  category text,
  description text not null default '' check (char_length(description) <= 8000),
  thumbnail_url text check (thumbnail_url is null or thumbnail_url ~* '^https?://'),
  gallery jsonb not null default '[]'::jsonb,
  services_provided text[] not null default '{}',
  results jsonb not null default '[]'::jsonb,
  results_verified boolean not null default false,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(business_name) between 1 and 120),
  category text not null check (char_length(category) between 1 and 80),
  logo_url text check (logo_url is null or logo_url ~* '^https?://'),
  website_url text not null check (website_url ~* '^https?://' and char_length(website_url) <= 300),
  description text not null check (char_length(description) between 30 and 800),
  ad_image_url text check (ad_image_url is null or ad_image_url ~* '^https?://'),
  contact_email text not null check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(contact_email) <= 160),
  whatsapp text not null check (whatsapp ~ '^\+?[0-9 ()\-]{7,20}$'),
  ad_type text not null check (ad_type in ('featured','sponsored','spotlight')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 1 and 100),
  company text not null check (char_length(company) between 1 and 120),
  review text not null check (char_length(review) between 20 and 1200),
  rating int not null check (rating between 1 and 5),
  photo_url text check (photo_url is null or photo_url ~* '^https?://'),
  video_url text check (video_url is null or (video_url ~* '^https?://' and char_length(video_url) <= 300)),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160),
  phone text check (phone is null or phone ~ '^\+?[0-9 ()\-]{7,20}$'),
  service text check (service is null or char_length(service) <= 100),
  message text not null check (char_length(message) between 10 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key check (char_length(key) <= 60),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Row Level Security --------------------------------------
alter table public.admins            enable row level security;
alter table public.services          enable row level security;
alter table public.projects          enable row level security;
alter table public.advertisements    enable row level security;
alter table public.reviews           enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.site_content      enable row level security;

-- admins: a signed-in user may only see their own row. Add admins via SQL only.
drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins for select to authenticated using (user_id = auth.uid());

-- services / projects / site_content: public reads published content; admins do everything
drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "admin write services" on public.services;
create policy "admin write services" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read projects" on public.projects;
create policy "public read projects" on public.projects for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "admin write projects" on public.projects;
create policy "admin write projects" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read site_content" on public.site_content;
create policy "public read site_content" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "admin write site_content" on public.site_content;
create policy "admin write site_content" on public.site_content for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- advertisements: anyone may SUBMIT (always pending, never featured); only approved rows are public
drop policy if exists "anyone submits ads" on public.advertisements;
create policy "anyone submits ads" on public.advertisements for insert to anon, authenticated
  with check (status = 'pending' and is_featured = false and reviewed_at is null);
drop policy if exists "public read approved ads" on public.advertisements;
create policy "public read approved ads" on public.advertisements for select to anon, authenticated using (status = 'approved' or public.is_admin());
drop policy if exists "admin update ads" on public.advertisements;
drop policy if exists "admin delete ads" on public.advertisements;
create policy "admin update ads" on public.advertisements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete ads" on public.advertisements for delete to authenticated using (public.is_admin());

-- reviews: anyone may submit (always pending); only approved rows are public
drop policy if exists "anyone submits reviews" on public.reviews;
create policy "anyone submits reviews" on public.reviews for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews for select to anon, authenticated using (status = 'approved' or public.is_admin());
drop policy if exists "admin update reviews" on public.reviews;
drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin update reviews" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete reviews" on public.reviews for delete to authenticated using (public.is_admin());

-- contact messages: insert-only for the public; admins read/update/delete
drop policy if exists "anyone sends message" on public.contact_messages;
create policy "anyone sends message" on public.contact_messages for insert to anon, authenticated with check (is_read = false);
drop policy if exists "admin read messages" on public.contact_messages;
create policy "admin read messages" on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists "admin update messages" on public.contact_messages;
drop policy if exists "admin delete messages" on public.contact_messages;
create policy "admin update messages" on public.contact_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete messages" on public.contact_messages for delete to authenticated using (public.is_admin());

-- ---------- Grants (least privilege) --------------------------------
revoke all on public.admins, public.services, public.projects, public.advertisements,
              public.reviews, public.contact_messages, public.site_content from anon, authenticated;

grant select on public.services, public.projects, public.site_content to anon;
-- Public may read ONLY non-sensitive columns (contact_email is never exposed):
grant select (id, business_name, category, logo_url, website_url, description, ad_image_url, whatsapp, ad_type, is_featured, status, created_at)
  on public.advertisements to anon;
grant select (id, client_name, company, review, rating, photo_url, video_url, status, created_at)
  on public.reviews to anon;
grant insert on public.advertisements, public.reviews, public.contact_messages to anon;

grant select on public.admins to authenticated;
grant select, insert, update, delete on public.services, public.projects, public.advertisements,
  public.reviews, public.contact_messages, public.site_content to authenticated;

-- ---------- Storage -------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('submissions', 'submissions', true, 3145728, array['image/jpeg','image/png','image/webp']),
  ('portfolio',   'portfolio',   true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public uploads to submissions" on storage.objects;
create policy "public uploads to submissions" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'submissions');

drop policy if exists "admin manages storage" on storage.objects;
create policy "admin manages storage" on storage.objects for all to authenticated
  using (bucket_id in ('submissions','portfolio') and public.is_admin())
  with check (bucket_id in ('submissions','portfolio') and public.is_admin());

-- ---------- Create your first admin ---------------------------------
-- 1) Dashboard → Authentication → Users → Add user (email + password).
-- 2) Dashboard → Authentication → Providers/Settings → DISABLE "Allow new users to sign up".
-- 3) Run (replace the email):
--    insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
