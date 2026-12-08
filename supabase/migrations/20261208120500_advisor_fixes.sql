-- PROJ-1: Fixes for the Supabase advisors
--
-- 1) Security advisor "extension_in_public": pg_net was installed into the public
--    schema. pg_net does not support ALTER EXTENSION ... SET SCHEMA, so it is
--    re-created in the "extensions" schema. Its functions keep living in the
--    "net" schema, so the cron job (net.http_post) is unaffected.
-- 2) Performance advisor "multiple_permissive_policies" on public.regions:
--    the two SELECT policies are merged into one. Same rights as before:
--    everyone reads active regions, admins read all regions.

do $$
begin
  if exists (
    select 1 from pg_extension e join pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'pg_net' and n.nspname = 'public'
  ) then
    drop extension pg_net;
  end if;
end;
$$;

create extension if not exists pg_net with schema extensions;

drop policy if exists "Everyone can read active regions" on public.regions;
drop policy if exists "Admins can read all regions" on public.regions;
drop policy if exists "Read regions: active for everyone, all for admins" on public.regions;

create policy "Read regions: active for everyone, all for admins"
  on public.regions for select
  to anon, authenticated
  using (is_active or (select private.is_admin()));
