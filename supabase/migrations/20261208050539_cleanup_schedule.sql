-- PROJ-1: Daily cleanup job for trade documents
--
-- Runs every day at 03:00 UTC and calls the Edge Function
-- "cleanup-trade-documents".
--
-- Authentication without anyone handling a secret:
--   * This migration generates a random token inside the database and stores it
--     in Supabase Vault as "cleanup_cron_token" (the value never leaves the DB).
--   * The cron job sends it in the header x-cleanup-token.
--   * The Edge Function asks the database (public.verify_cleanup_token, callable
--     only with the secret key) whether the token is correct.
--
-- Required once per project (not secret, differs per project — see supabase/README.md):
--   Vault secret "project_url" = https://<project-ref>.supabase.co

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'cleanup_cron_token') then
    perform vault.create_secret(
      replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
      'cleanup_cron_token',
      'PROJ-1: token for the daily trade-document cleanup job'
    );
  end if;
end;
$$;

create or replace function public.verify_cleanup_token(token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'cleanup_cron_token' and decrypted_secret = token
  );
$$;

revoke all on function public.verify_cleanup_token(text) from public, anon, authenticated;
grant execute on function public.verify_cleanup_token(text) to service_role;

comment on function public.verify_cleanup_token(text) is
  'PROJ-1: used by the Edge Function cleanup-trade-documents to check the cron token. service_role only.';

select cron.schedule(
  'cleanup-trade-documents-daily',
  '0 3 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/cleanup-trade-documents',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cleanup-token', (select decrypted_secret from vault.decrypted_secrets where name = 'cleanup_cron_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  ) as request_id;
  $$
);
