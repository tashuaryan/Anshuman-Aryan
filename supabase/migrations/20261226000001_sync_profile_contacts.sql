-- Keep public.profiles.email / phone in sync when Supabase Auth updates a user's
-- email or phone (e.g. after confirming an email change or verifying a new phone).

create or replace function public.sync_profile_contacts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
     set email = new.email,
         phone = case
           when new.phone is not null and new.phone_confirmed_at is not null then new.phone
           else phone
         end
   where id = new.id;
  return new;
end;
$$;

revoke all on function public.sync_profile_contacts() from public;
revoke all on function public.sync_profile_contacts() from anon, authenticated;

drop trigger if exists on_auth_user_contact_updated on auth.users;
create trigger on_auth_user_contact_updated
after update of email, phone on auth.users
for each row execute function public.sync_profile_contacts();

-- Backfill any drift for existing users.
update public.profiles p
   set email = u.email,
       phone = case
         when u.phone is not null and u.phone_confirmed_at is not null then u.phone
         else p.phone
       end
  from auth.users u
 where u.id = p.id
   and (
     coalesce(p.email, '') is distinct from coalesce(u.email, '')
     or (u.phone is not null and u.phone_confirmed_at is not null and coalesce(p.phone, '') is distinct from u.phone)
   );
