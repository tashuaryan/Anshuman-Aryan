-- =====================================================================
-- Writers Arena / Anshuman Aryan — Full CMS migration
-- Adds profiles + role-based admin auth, content tables, RLS hardening,
-- media library, storage policies and seed data.
-- Idempotent: safe to re-run.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Profiles (admin authorization)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  phone text,
  full_name text not null default '',
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- New auth users get a profile. Signups are disabled in Supabase, but if
-- the first ever user is created through the dashboard/auth they become admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  first_admin boolean;
begin
  select not exists (select 1 from public.profiles where role = 'admin') into first_admin;
  insert into public.profiles (id, email, phone, full_name, role)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when first_admin then 'admin' else 'editor' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles for existing auth users. The earliest user becomes admin.
with ranked as (
  select id, email, phone, raw_user_meta_data, row_number() over (order by created_at) as rn
  from auth.users
)
insert into public.profiles (id, email, phone, full_name, role)
select
  id,
  email,
  phone,
  coalesce(raw_user_meta_data ->> 'full_name', ''),
  case when rn = 1 then 'admin' else 'editor' end
from ranked
on conflict (id) do update
  set email = excluded.email,
      phone = excluded.phone;

-- Ensure the known site owner is an admin.
update public.profiles
set role = 'admin'
where email = 'aryananshuman7655591@gmail.com';

-- Prevent non-admins from promoting themselves through the API.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
before update on public.profiles
for each row execute function public.guard_profile_role();

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "profiles_admin_manage" on public.profiles;
create policy "profiles_admin_manage"
on public.profiles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Articles (extend existing table)
-- ---------------------------------------------------------------------
alter table public.articles add column if not exists updated_at timestamptz not null default now();
alter table public.articles add column if not exists seo_title text;
alter table public.articles add column if not exists seo_description text;
alter table public.articles add column if not exists tags text[] not null default '{}';
alter table public.articles add column if not exists reading_minutes integer not null default 0;
alter table public.articles add column if not exists view_count integer not null default 0;
alter table public.articles add column if not exists author_id uuid references public.profiles(id) on delete set null;

create unique index if not exists articles_slug_uniq on public.articles (slug);
create index if not exists articles_published_idx on public.articles (published, published_at desc);
create index if not exists articles_category_idx on public.articles (category);

drop trigger if exists articles_touch_updated_at on public.articles;
create trigger articles_touch_updated_at
before update on public.articles
for each row execute function public.touch_updated_at();

alter table public.articles enable row level security;

drop policy if exists "Writer can manage articles" on public.articles;
drop policy if exists "Public can read published articles" on public.articles;
drop policy if exists "articles_public_read" on public.articles;
drop policy if exists "articles_admin_insert" on public.articles;
drop policy if exists "articles_admin_update" on public.articles;
drop policy if exists "articles_admin_delete" on public.articles;

create policy "articles_public_read"
on public.articles for select
to anon, authenticated
using (
  (published = true and (published_at is null or published_at <= now()))
  or public.is_admin()
);

create policy "articles_admin_insert"
on public.articles for insert
to authenticated
with check (public.is_admin());

create policy "articles_admin_update"
on public.articles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "articles_admin_delete"
on public.articles for delete
to authenticated
using (public.is_admin());

-- Public view counter (no auth required).
create or replace function public.increment_view_count(article_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.articles
  set view_count = view_count + 1
  where slug = article_slug and published = true;
$$;

grant execute on function public.increment_view_count(text) to anon, authenticated;

-- Normalise legacy sample subcategories to match seeded labels.
update public.articles set subcategory = 'Cricket' where lower(subcategory) = 'cricket';
update public.articles set subcategory = 'Football' where lower(subcategory) = 'football';
update public.articles set subcategory = 'Movies' where lower(subcategory) = 'movies';
update public.articles set subcategory = 'Web Series' where lower(subcategory) = 'web-series';

-- ---------------------------------------------------------------------
-- Categories & subcategories
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kicker text not null default '',
  description text not null default '',
  accent text not null default '#2457d6',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists categories_touch_updated_at on public.categories;
create trigger categories_touch_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
on public.categories for select
to anon, authenticated
using (is_active = true or public.is_admin());

drop policy if exists "categories_admin_manage" on public.categories;
create policy "categories_admin_manage"
on public.categories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

alter table public.subcategories enable row level security;

drop policy if exists "subcategories_public_read" on public.subcategories;
create policy "subcategories_public_read"
on public.subcategories for select
to anon, authenticated
using (true);

drop policy if exists "subcategories_admin_manage" on public.subcategories;
create policy "subcategories_admin_manage"
on public.subcategories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Site settings (single JSON row)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at
before update on public.site_settings
for each row execute function public.touch_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "settings_admin_manage" on public.site_settings;
create policy "settings_admin_manage"
on public.site_settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Portfolio tables
-- ---------------------------------------------------------------------
create table if not exists public.portfolio_highlights (
  id uuid primary key default gen_random_uuid(),
  value text not null,
  label text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  org text not null,
  role text not null default '',
  dates text not null default '',
  points jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  school text not null,
  detail text not null default '',
  dates text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  date text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.travel_places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.song_of_day (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null default '',
  why text not null default '',
  listen_url text,
  cover_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'portfolio_highlights', 'experiences', 'skills', 'education',
    'certifications', 'travel_places', 'song_of_day'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('drop policy if exists "%s_public_read" on public.%I', tbl, tbl);
    execute format(
      'create policy "%s_public_read" on public.%I for select to anon, authenticated using (true)',
      tbl, tbl
    );
    execute format('drop policy if exists "%s_admin_manage" on public.%I', tbl, tbl);
    execute format(
      'create policy "%s_admin_manage" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      tbl, tbl
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Media library
-- ---------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,
  url text not null,
  name text not null default '',
  alt text not null default '',
  size bigint,
  mime_type text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.media enable row level security;

drop policy if exists "media_admin_manage" on public.media;
create policy "media_admin_manage"
on public.media for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage policies for article-images (bucket already exists)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do update set public = true;

drop policy if exists "article_images_public_read" on storage.objects;
create policy "article_images_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'article-images');

drop policy if exists "article_images_admin_insert" on storage.objects;
create policy "article_images_admin_insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'article-images' and public.is_admin());

drop policy if exists "article_images_admin_update" on storage.objects;
create policy "article_images_admin_update"
on storage.objects for update
to authenticated
using (bucket_id = 'article-images' and public.is_admin())
with check (bucket_id = 'article-images' and public.is_admin());

drop policy if exists "article_images_admin_delete" on storage.objects;
create policy "article_images_admin_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'article-images' and public.is_admin());

-- ---------------------------------------------------------------------
-- Seed: categories & subcategories
-- ---------------------------------------------------------------------
insert into public.categories (slug, name, kicker, description, accent, sort_order, is_active)
values
  ('sports', 'Sports', 'Stories from the stadium', 'Match-ups, moments and the people behind the game.', '#2457d6', 1, true),
  ('entertainment', 'Entertainment', 'Stories from the screen', 'Movies, web series and the culture around them.', '#0a1f44', 2, true)
on conflict (slug) do nothing;

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.sort_order
from public.categories c
join (values
  ('NFL', 'nfl', 1),
  ('UFC', 'ufc', 2),
  ('College Football', 'college-football', 3),
  ('NBA', 'nba', 4),
  ('Cricket', 'cricket', 5),
  ('Football', 'football', 6)
) as v(name, slug, sort_order) on true
where c.slug = 'sports'
on conflict (category_id, slug) do nothing;

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.sort_order
from public.categories c
join (values
  ('Movies', 'movies', 1),
  ('Web Series', 'web-series', 2)
) as v(name, slug, sort_order) on true
where c.slug = 'entertainment'
on conflict (category_id, slug) do nothing;

-- ---------------------------------------------------------------------
-- Seed: site settings
-- ---------------------------------------------------------------------
insert into public.site_settings (id, data)
values (
  1,
  $json$
  {
    "site_name": "Anshuman Aryan",
    "tagline": "Sports, screen and everything in between, written daily.",
    "hero": {
      "kicker": "Writer · Sports & Entertainment",
      "title": "Anshuman Aryan",
      "subtitle": "Sports, screen and everything in between, written daily.",
      "cta_label": "Read the latest",
      "cta_link": "/sports",
      "image_url": ""
    },
    "footer": {
      "text": "Sports, screen and everything in between.",
      "note": "Written with care."
    },
    "social": { "twitter": "", "instagram": "", "linkedin": "", "youtube": "", "x": "" },
    "contact": { "email": "", "phone": "", "location": "" },
    "seo": {
      "title": "Anshuman Aryan — Sports & Entertainment Writer",
      "description": "Stories from the stadium and the screen — sports, entertainment and everything in between by Anshuman Aryan.",
      "og_image": ""
    },
    "about": {
      "kicker": "About me",
      "title": "The writer behind the words",
      "content": "<p>I am a digital content and copywriter experienced in sports media, SEO, web content, and lead-generation-focused copy. Skilled in CTA development, audience research, and content optimization, with multiple articles exceeding 500K+ views.</p><p>From NFL and college football breakdowns to movies and web series, I write stories that connect with readers and perform in search.</p>",
      "image_url": ""
    }
  }
  $json$::jsonb
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Seed: portfolio content (only when tables are empty)
-- ---------------------------------------------------------------------
insert into public.portfolio_highlights (value, label, sort_order)
select v.value, v.label, v.sort_order
from (values
  ('500K+', 'Pageviews on MSN articles', 1),
  ('600K+', 'Views on a Reddit post', 2)
) as v(value, label, sort_order)
where not exists (select 1 from public.portfolio_highlights);

insert into public.experiences (org, role, dates, points, sort_order)
select v.org, v.role, v.dates, v.points::jsonb, v.sort_order
from (values
  (
    'Essentially Sports',
    'MSN Slideshow Writer / Reddit Associate',
    'Mar 2026 - Present',
    '["Produced SEO-focused NFL, CFB and Combat Sports content, leveraging keyword research and audience insights to maximize reach.","Produced multiple MSN articles surpassing 500K+ pageviews and a Reddit post reaching 600K+ views."]',
    1
  ),
  (
    'Collegepur.com',
    'SEO and Web Content Writer Intern',
    'Jan 2026 - Mar 2026',
    '["Created SEO-optimized web pages, blogs, and LinkedIn articles based on search intent and brand tone.","Researched and executed on-page SEO (meta tags, internal linking, content organization)."]',
    2
  ),
  (
    'Agricoaching Chandigarh',
    'Academic Content Writer',
    'Mar 2025 - Aug 2025',
    '["Developed and wrote accurate, engaging educational content for agriculture students.","Collaborated with subject matter experts to ensure content accuracy and relevance."]',
    3
  ),
  (
    'Airlineza (Airline Website)',
    'Junior SEO Content Writer',
    'Sep 2022 - Mar 2023',
    '["Created web content with lead-generation-focused CTAs.","Conducted keyword research and off-page SEO/backlink building.","Optimized content for organic visibility and user engagement."]',
    4
  )
) as v(org, role, dates, points, sort_order)
where not exists (select 1 from public.experiences);

insert into public.skills (name, sort_order)
select v.name, v.sort_order
from (values
  ('Copywriting', 1),
  ('CTA Development', 2),
  ('Lead Generation', 3),
  ('Conversion-Focused Content', 4),
  ('Audience Research', 5),
  ('Content Strategy', 6),
  ('On-Page & Off-Page SEO', 7)
) as v(name, sort_order)
where not exists (select 1 from public.skills);

insert into public.education (school, detail, dates, sort_order)
select v.school, v.detail, v.dates, v.sort_order
from (values
  (
    'Bachelor of Science in Agriculture (Hons.)',
    'Faculty of Agriculture, Sri Dev Suman Uttarakhand University',
    'Jul 2021 - Jun 2025 | CGPA 7.57 / 10',
    1
  ),
  (
    'Diploma in Computer Applications',
    'Global Institute of Information Technology',
    'Jan 2024 - Jun 2024 | 79% (Grade A)',
    2
  )
) as v(school, detail, dates, sort_order)
where not exists (select 1 from public.education);

insert into public.certifications (title, issuer, date, sort_order)
select v.title, v.issuer, v.date, v.sort_order
from (values
  ('The Complete Content Writing Course for 2026 (3 Courses in 1)', 'Udemy', 'July 2026', 1),
  ('AI Tools & Claude Workshop', 'be10x', 'August 2026', 2),
  ('Content Writing Internship', 'Collegepur', 'Excellent Performance', 3)
) as v(title, issuer, date, sort_order)
where not exists (select 1 from public.certifications);
