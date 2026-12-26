-- =====================================================================
-- Editorial features migration:
--   1. Optional article audio URL & custom byline
--   2. External published clips showcase (portfolio)
--   3. Newsletter unsubscribe tokens + safe public unsubscribe RPC
--   4. Optional travel story date & detailed note
-- Idempotent: safe to re-run.
-- =====================================================================

create extension if not exists pgcrypto;

-- 1. Article enhancements (audio narration + optional custom byline)
alter table public.articles add column if not exists audio_url text;
alter table public.articles add column if not exists author_name text;

-- 2. Travel places enhancements (date / longer journal note)
alter table public.travel_places add column if not exists visited_on text;
alter table public.travel_places add column if not exists story text;

-- 3. External published clips (like Journo Portfolio)
create table if not exists public.published_clips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  publication text not null default '',
  url text not null,
  published_date text not null default '',
  views_badge text not null default '',
  excerpt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.published_clips enable row level security;

drop policy if exists "published_clips_public_read" on public.published_clips;
create policy "published_clips_public_read"
on public.published_clips for select
to anon, authenticated
using (true);

drop policy if exists "published_clips_admin_manage" on public.published_clips;
create policy "published_clips_admin_manage"
on public.published_clips for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- 4. Newsletter unsubscribe tokens + RPC
alter table public.newsletter_subscribers
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

alter table public.newsletter_subscribers
  add column if not exists unsubscribed_at timestamptz;

create unique index if not exists newsletter_unsubscribe_token_idx
  on public.newsletter_subscribers (unsubscribe_token);

-- Admin can remove subscribers if needed.
drop policy if exists "newsletter_delete_admin" on public.newsletter_subscribers;
create policy "newsletter_delete_admin"
  on public.newsletter_subscribers
  for delete
  to authenticated
  using (public.is_admin());

-- Safe one-click unsubscribe RPC (token-based, no list enumeration).
create or replace function public.unsubscribe_newsletter(token_input uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  update public.newsletter_subscribers
     set unsubscribed_at = now()
   where unsubscribe_token = token_input
     and unsubscribed_at is null;
  get diagnostics updated_count = row_count;
  return updated_count > 0;
end;
$$;

grant execute on function public.unsubscribe_newsletter(uuid) to anon, authenticated;
