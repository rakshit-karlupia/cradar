-- ==============================================================================
-- NUSRL CRADR - Complete PostgreSQL Schema & Row-Level Security Policies
-- Run this migration in Supabase SQL Editor or via Supabase CLI.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Helper function: checks if the current authenticated Supabase user is an active admin
create or replace function public.is_cradr_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and is_active = true
  );
$$;

create or replace function public.has_cradr_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and is_active = true
      and role = any(allowed_roles)
  );
$$;

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Admin Users & Roles
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('super_admin', 'editor', 'reviewer')) default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_admin_users_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

-- 2. Blog Categories
create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null default '',
  sort_order int not null default 0
);

-- 3. Authors
create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  designation text not null default '',
  affiliation text not null default '',
  bio text not null default '',
  avatar_url text not null default '/images/placeholders/avatar-default.svg',
  email text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Blog Posts
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text not null,
  content text not null,
  category_id uuid references public.blog_categories(id) on delete set null,
  author_id uuid references public.authors(id) on delete set null,
  featured_image_url text not null default '/images/placeholders/blog-default.svg',
  reading_time_minutes int not null default 5,
  status text not null check (status in ('draft', 'published')) default 'draft',
  is_featured boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_status on public.blog_posts(status);
create index if not exists idx_blog_posts_category on public.blog_posts(category_id);
create trigger trg_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- 5. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  event_type text not null check (event_type in ('competition', 'conference', 'seminar', 'workshop')),
  short_description text not null,
  full_description text not null,
  rules_regulations text not null default '',
  important_dates jsonb not null default '[]'::jsonb,
  registration_details text not null default '',
  registration_link text not null default '',
  registration_open boolean not null default false,
  proposition_details text not null default '',
  prop_drafter text not null default '',
  glimpses jsonb not null default '[]'::jsonb,
  results_archive jsonb not null default '[]'::jsonb,
  event_date_label text not null default 'TBA',
  event_year int not null default 2026,
  location text not null default 'NUSRL Campus, Ranchi',
  status text not null check (status in ('upcoming', 'ongoing', 'completed', 'archived')) default 'upcoming',
  publish_status text not null check (publish_status in ('draft', 'published')) default 'published',
  is_featured boolean not null default false,
  poster_url text not null default '/images/placeholders/event-default.svg',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_status on public.events(publish_status, status);
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- 6. Event Registrations
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  participant_name text not null,
  email text not null,
  institution text not null,
  phone text not null,
  team_members text not null default '',
  notes text not null default '',
  status text not null check (status in ('registered', 'confirmed', 'cancelled')) default 'registered',
  created_at timestamptz not null default now()
);

-- 7. Newsletters
create table if not exists public.newsletters (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  volume_issue text not null,
  publication_date_label text not null,
  publication_year int not null,
  summary text not null,
  pdf_url text not null,
  cover_image_url text not null default '/images/placeholders/newsletter-cover.svg',
  is_latest boolean not null default false,
  publish_status text not null check (publish_status in ('draft', 'published')) default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_newsletters_updated_at
  before update on public.newsletters
  for each row execute function public.set_updated_at();

-- 8. Judgement Digests
create table if not exists public.judgement_digests (
  id uuid primary key default gen_random_uuid(),
  case_title text not null,
  slug text unique not null,
  court text not null,
  case_citation text not null,
  judgement_date_label text not null,
  year int not null,
  legal_subject text not null,
  case_summary text not null,
  legal_analysis text not null,
  pdf_url text not null default '',
  is_featured boolean not null default false,
  publish_status text not null check (publish_status in ('draft', 'published')) default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_judgement_digests_updated_at
  before update on public.judgement_digests
  for each row execute function public.set_updated_at();

-- 9. Archives
create table if not exists public.archives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  archive_category text not null check (archive_category in ('event', 'competition', 'workshop', 'newsletter', 'blog')),
  year int not null,
  date_label text not null,
  summary text not null,
  details text not null default '',
  reference_url text not null default '',
  document_url text not null default '',
  image_url text not null default '',
  publish_status text not null check (publish_status in ('draft', 'published')) default 'published',
  created_at timestamptz not null default now()
);

-- 10. Team Members
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  role_group text not null check (role_group in ('faculty', 'student_executive', 'member')),
  bio text not null,
  photo_url text not null default '/images/placeholders/avatar-default.svg',
  email text not null default '',
  linkedin_url text not null default '',
  sort_order int not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 11. Editorial Board
create table if not exists public.editorial_board (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  board_role text not null default '',
  affiliation text not null default '',
  bio text not null,
  photo_url text not null default '/images/placeholders/avatar-default.svg',
  sort_order int not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 12. Alumni
create table if not exists public.alumni (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  batch_year text not null,
  former_role text not null,
  current_position text not null,
  bio text not null,
  photo_url text not null default '/images/placeholders/avatar-default.svg',
  linkedin_url text not null default '',
  sort_order int not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 13. Blog Submissions
create table if not exists public.blog_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  institution text not null,
  article_title text not null,
  category_slug text not null,
  abstract text not null,
  document_url text not null,
  document_name text not null,
  declaration_accepted boolean not null default true,
  status text not null check (status in ('submitted', 'under_review', 'accepted', 'revisions_required', 'rejected', 'published')) default 'submitted',
  reviewer_notes text not null default '',
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_blog_submissions_updated_at
  before update on public.blog_submissions
  for each row execute function public.set_updated_at();

-- 14. Contact Enquiries
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  subject text not null,
  organization text not null default '',
  message text not null,
  status text not null check (status in ('new', 'in_progress', 'resolved')) default 'new',
  created_at timestamptz not null default now()
);

-- 15. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null default '',
  status text not null check (status in ('active', 'unsubscribed')) default 'active',
  subscribed_at timestamptz not null default now()
);

-- 16. Media Uploads
create table if not exists public.media_uploads (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  bucket text not null,
  public_url text not null,
  uploaded_by text not null default '',
  created_at timestamptz not null default now()
);

-- 17. Site Settings (Singleton config row)
create table if not exists public.site_settings (
  id text primary key default 'default',
  centre_name text not null,
  institution_name text not null,
  tagline text not null,
  hero_headline text not null,
  hero_description text not null,
  about_summary text not null,
  about_full text not null,
  vision_text text not null,
  mission_text text not null,
  address text not null,
  official_email text not null,
  university_phone text not null,
  website_url text not null,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================================================

alter table public.admin_users enable row level security;
alter table public.blog_categories enable row level security;
alter table public.authors enable row level security;
alter table public.blog_posts enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.newsletters enable row level security;
alter table public.judgement_digests enable row level security;
alter table public.archives enable row level security;
alter table public.team_members enable row level security;
alter table public.editorial_board enable row level security;
alter table public.alumni enable row level security;
alter table public.blog_submissions enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.media_uploads enable row level security;
alter table public.site_settings enable row level security;

-- Public read policies (published / active public records only)
create policy "Public read blog categories" on public.blog_categories for select using (true);
create policy "Public read authors" on public.authors for select using (true);
create policy "Public read published blogs" on public.blog_posts for select using (status = 'published' or public.is_cradr_admin());
create policy "Public read published events" on public.events for select using (publish_status = 'published' or public.is_cradr_admin());
create policy "Public read published newsletters" on public.newsletters for select using (publish_status = 'published' or public.is_cradr_admin());
create policy "Public read published digests" on public.judgement_digests for select using (publish_status = 'published' or public.is_cradr_admin());
create policy "Public read published archives" on public.archives for select using (publish_status = 'published' or public.is_cradr_admin());
create policy "Public read active team" on public.team_members for select using (is_active = true or public.is_cradr_admin());
create policy "Public read active editorial board" on public.editorial_board for select using (is_active = true or public.is_cradr_admin());
create policy "Public read active alumni" on public.alumni for select using (is_active = true or public.is_cradr_admin());
create policy "Public read site settings" on public.site_settings for select using (true);

-- Public submission inserts (rate-limited & validated via Next.js API routes)
create policy "Public insert blog submissions" on public.blog_submissions for insert with check (declaration_accepted = true);
create policy "Public insert contact enquiries" on public.contact_enquiries for insert with check (true);
create policy "Public insert newsletter subscribers" on public.newsletter_subscribers for insert with check (true);
create policy "Public insert event registrations" on public.event_registrations for insert with check (true);

-- Admin-only reads for private/admin tables
create policy "Admins read admin_users" on public.admin_users for select using (public.is_cradr_admin());
create policy "Super admins manage admin_users" on public.admin_users for all using (public.has_cradr_role(array['super_admin']));
create policy "Admins read submissions" on public.blog_submissions for select using (public.is_cradr_admin());
create policy "Admins update submissions" on public.blog_submissions for update using (public.has_cradr_role(array['super_admin', 'editor', 'reviewer']));
create policy "Admins delete submissions" on public.blog_submissions for delete using (public.has_cradr_role(array['super_admin']));
create policy "Admins read enquiries" on public.contact_enquiries for select using (public.is_cradr_admin());
create policy "Admins manage enquiries" on public.contact_enquiries for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins read subscribers" on public.newsletter_subscribers for select using (public.is_cradr_admin());
create policy "Admins manage subscribers" on public.newsletter_subscribers for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins read registrations" on public.event_registrations for select using (public.is_cradr_admin());
create policy "Admins manage registrations" on public.event_registrations for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage media" on public.media_uploads for all using (public.is_cradr_admin());

-- Admin write policies for content tables
create policy "Admins manage categories" on public.blog_categories for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage authors" on public.authors for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage blogs" on public.blog_posts for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage events" on public.events for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage newsletters" on public.newsletters for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage digests" on public.judgement_digests for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage archives" on public.archives for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage team" on public.team_members for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage editorial board" on public.editorial_board for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Admins manage alumni" on public.alumni for all using (public.has_cradr_role(array['super_admin', 'editor']));
create policy "Super admins manage settings" on public.site_settings for all using (public.has_cradr_role(array['super_admin']));

-- ==============================================================================
-- SUPABASE STORAGE BUCKETS
-- ==============================================================================
insert into storage.buckets (id, name, public)
values
  ('cradr-media', 'cradr-media', true),
  ('cradr-documents', 'cradr-documents', true),
  ('cradr-submissions', 'cradr-submissions', false)
on conflict (id) do nothing;

create policy "Public read cradr-media" on storage.objects
  for select using (bucket_id = 'cradr-media');

create policy "Public read cradr-documents" on storage.objects
  for select using (bucket_id = 'cradr-documents');

create policy "Admins upload cradr-media and documents" on storage.objects
  for insert with check (bucket_id in ('cradr-media', 'cradr-documents') and public.is_cradr_admin());

create policy "Admins update or delete storage" on storage.objects
  for all using (public.is_cradr_admin());

create policy "Admins read private submissions" on storage.objects
  for select using (bucket_id = 'cradr-submissions' and public.is_cradr_admin());
