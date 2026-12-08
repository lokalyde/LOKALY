-- PROJ-1: Security defaults
--
-- 1) New tables, functions and sequences in "public" are NOT automatically
--    reachable through the Data API. Every feature must GRANT access explicitly
--    and enable Row Level Security (recommended by Supabase, see
--    https://supabase.com/docs/guides/api/securing-your-api).
-- 2) A "private" schema for helper functions that must never be exposed via the API.
-- 3) private.is_admin(): true when the signed-in user's JWT carries
--    app_metadata.role = 'admin'. app_metadata can only be written with the
--    secret key (server side), never by the user. Roles are assigned in PROJ-2.

alter default privileges for role postgres in schema public
  revoke select, insert, update, delete on tables from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke usage, select on sequences from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke execute on functions from public;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create or replace function private.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

comment on function private.is_admin() is
  'PROJ-1: true if the current user has app_metadata.role = admin (set server-side only, see PROJ-2).';
