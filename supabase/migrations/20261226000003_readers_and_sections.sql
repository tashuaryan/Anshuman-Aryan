-- =====================================================================
-- Reader accounts, saved stories and extended editorial sections
-- Idempotent: safe to re-run.
-- =====================================================================

create extension if not exists pgcrypto;

-- Allow a dedicated 'reader' role alongside admin/editor.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('admin', 'editor', 'reader'));

-- New self-registered accounts are readers; admin access stays owner-only.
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
    case when first_admin then 'admin' else 'reader' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Saved reading list (owner-only).
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, article_id)
);

create index if not exists bookmarks_user_idx on public.bookmarks (user_id, created_at desc);

alter table public.bookmarks enable row level security;

grant select, insert, delete on public.bookmarks to authenticated;

drop policy if exists "bookmarks_select_own" on public.bookmarks;
create policy "bookmarks_select_own"
on public.bookmarks for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "bookmarks_insert_own" on public.bookmarks;
create policy "bookmarks_insert_own"
on public.bookmarks for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "bookmarks_delete_own" on public.bookmarks;
create policy "bookmarks_delete_own"
on public.bookmarks for delete
to authenticated
using (user_id = auth.uid());

-- Extended editorial sections shown as newspaper subsections.
insert into public.categories (slug, name, kicker, description, accent, sort_order, is_active)
values
  ('politics', 'Politics', 'The public square', 'Policy, elections and the decisions that shape everyday life.', '#2f55a4', 3, true),
  ('culture', 'Culture', 'Books, art and ideas', 'The books, music and conversations worth keeping.', '#5b75a6', 4, true),
  ('opinion', 'Opinion', 'A point of view', 'Considered essays and commentary from the editor’s desk.', '#14264a', 5, true)
on conflict (slug) do nothing;

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.sort_order
from public.categories c
join (values
  ('Elections', 'elections', 1),
  ('Policy', 'policy', 2),
  ('Governance', 'governance', 3)
) as v(name, slug, sort_order) on true
where c.slug = 'politics'
on conflict (category_id, slug) do nothing;

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.sort_order
from public.categories c
join (values
  ('Books', 'books', 1),
  ('Music', 'music', 2),
  ('Art & Ideas', 'art-and-ideas', 3)
) as v(name, slug, sort_order) on true
where c.slug = 'culture'
on conflict (category_id, slug) do nothing;

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.sort_order
from public.categories c
join (values
  ('Editorial', 'editorial', 1),
  ('Commentary', 'commentary', 2)
) as v(name, slug, sort_order) on true
where c.slug = 'opinion'
on conflict (category_id, slug) do nothing;
