-- PROJ-2: Profiles and roles
--
-- 1) public.profiles: one row per account with the first name used for greetings.
--    Everyone reads and changes only their own profile; admins read all.
--    Rows are created by a trigger on sign-up and removed with the account (cascade).
-- 2) private.handle_new_user(): creates the profile on sign-up. The first name
--    comes from the sign-up form (first_name) or from Google/Apple
--    (given_name, otherwise the first word of full_name / name).
-- 3) private.is_admin() now reads app_metadata.roles (an array, e.g. ["admin"])
--    AND requires a sign-in with the two-factor code (JWT claim aal = 'aal2').
--    app_metadata can only be written server-side with the secret key.

-- 1) Profiles -----------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text check (first_name is null or char_length(btrim(first_name)) between 1 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'PROJ-2: One row per account. First name for greetings.';

alter table public.profiles enable row level security;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Only the first name can be changed through the Data API; no insert/delete
-- (created by the trigger below, removed together with the account).
grant select on public.profiles to authenticated;
grant update (first_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Read own profile, admins read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "Update own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 2) Create the profile on sign-up ---------------------------------------------

create or replace function private.first_name_from_metadata(meta jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(btrim(left(coalesce(
    nullif(btrim(meta ->> 'first_name'), ''),
    nullif(btrim(meta ->> 'given_name'), ''),
    split_part(regexp_replace(coalesce(
      nullif(btrim(meta ->> 'full_name'), ''),
      nullif(btrim(meta ->> 'name'), ''),
      ''
    ), '\s+', ' ', 'g'), ' ', 1)
  ), 50)), '');
$$;

revoke all on function private.first_name_from_metadata(jsonb) from public;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name)
  values (new.id, private.first_name_from_metadata(new.raw_user_meta_data))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Accounts that existed before this migration
insert into public.profiles (id, first_name)
select u.id, private.first_name_from_metadata(u.raw_user_meta_data)
from auth.users u
on conflict (id) do nothing;

-- 3) Stricter admin check --------------------------------------------------------

create or replace function private.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(auth.jwt() -> 'app_metadata' -> 'roles') = 'array'
    and (auth.jwt() -> 'app_metadata' -> 'roles') ? 'admin'
    and (auth.jwt() ->> 'aal') = 'aal2',
    false
  );
$$;

comment on function private.is_admin() is
  'PROJ-2: true if app_metadata.roles contains "admin" (set server-side only) and the session was confirmed with the two-factor code (aal2).';
