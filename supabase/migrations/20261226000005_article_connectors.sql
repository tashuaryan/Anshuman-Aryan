-- =====================================================================
-- Article social & external connectors (Reddit, Instagram, X, YouTube, etc.)
-- Idempotent: safe to re-run.
-- =====================================================================

alter table public.articles
  add column if not exists social_links jsonb not null default '{}'::jsonb;
