-- PROJ-4: Admin log (append-only), admin sessions (sign-out after 8 hours without
-- activity) and the daily cleanup.
--
-- 0) private.app_settings: is this the test or the live project? Recorded with every
--    log entry. Derived once from the Vault secret "project_url" (exists in every
--    project since PROJ-1): the known test project → 'test', anything else → 'live'.
-- 1) public.admin_audit_log: append-only. Admins (with two-factor code) may read.
--    Nobody may change or delete entries – a trigger refuses it even for the
--    database owner. Only expired entries (delete_after reached) can be removed,
--    which the daily cleanup does.
-- 2) Writing:
--    * private.log_admin_action(...) – for later admin features, called inside
--      their own database functions, so a change and its entry are saved together.
--    * public.log_admin_sign_in_event / touch_admin_session / end_admin_session –
--      sign-in events, written by the web server with the secret key.
-- 3) public.admin_sessions: one row per admin sign-in (server only). The proxy
--    calls touch_admin_session on every admin page; after 8 hours without
--    activity the session ends and stays ended.
-- 4) Daily cleanup at 03:30 UTC (pg_cron): expired log entries, old session rows.
-- 5) Test project only: delete_test_audit_entries for the automated tests.

-- 0) Environment -------------------------------------------------------------------

create table private.app_settings (
  id boolean primary key default true check (id),
  environment text not null check (environment in ('test', 'live'))
);

comment on table private.app_settings is 'PROJ-4: one row – is this the test or the live project?';

insert into private.app_settings (environment)
select case
  when coalesce((select decrypted_secret from vault.decrypted_secrets where name = 'project_url'), '')
       like '%qtmkqdovskvviccecucg%' then 'test'
  else 'live'
end;

create or replace function private.app_environment()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select environment from private.app_settings where id;
$$;

revoke all on function private.app_environment() from public;

-- 1) Admin log -----------------------------------------------------------------------

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  -- No foreign key on purpose: entries outlive deleted accounts (name is kept below).
  admin_id uuid,
  admin_name text not null check (char_length(admin_name) between 1 and 120),
  area text not null check (area ~ '^[a-z0-9-]{1,40}$'),
  action text not null check (char_length(btrim(action)) between 1 and 120),
  object_type text check (object_type is null or object_type ~ '^[a-z0-9-]{1,40}$'),
  object_id text check (object_id is null or char_length(object_id) between 1 and 100),
  object_label text check (object_label is null or char_length(object_label) between 1 and 200),
  reason text check (reason is null or char_length(reason) between 1 and 2000),
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 8192),
  environment text not null check (environment in ('test', 'live')),
  retention text not null default 'standard' check (retention in ('geld', 'standard')),
  delete_after timestamptz not null
);

comment on table public.admin_audit_log is
  'PROJ-4: Admin log. Append-only (trigger), readable by admins with two-factor. Retention: geld 10 years, standard 3 years.';

create index admin_audit_log_at_idx on public.admin_audit_log (at desc);
create index admin_audit_log_admin_idx on public.admin_audit_log (admin_id, at desc);
create index admin_audit_log_area_idx on public.admin_audit_log (area, at desc);
create index admin_audit_log_delete_after_idx on public.admin_audit_log (delete_after);

alter table public.admin_audit_log enable row level security;

grant select on public.admin_audit_log to authenticated;
grant select on public.admin_audit_log to service_role;

create policy "Admins read the admin log"
  on public.admin_audit_log for select
  to authenticated
  using ((select private.is_admin()));

-- Append-only: no update, no truncate; delete only once the retention has run out
-- (or, in the test project only, by delete_test_audit_entries below).
create or replace function private.admin_audit_log_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.delete_after <= now() then
      return old;
    end if;
    if current_setting('lokaly.test_audit_cleanup', true) = 'on' and private.app_environment() = 'test' then
      return old;
    end if;
  end if;
  raise exception 'Das Admin-Protokoll kann nicht geändert oder gelöscht werden.' using errcode = '42501';
end;
$$;

revoke all on function private.admin_audit_log_guard() from public;

create trigger admin_audit_log_append_only
  before update or delete on public.admin_audit_log
  for each row execute function private.admin_audit_log_guard();

create trigger admin_audit_log_no_truncate
  before truncate on public.admin_audit_log
  for each statement execute function private.admin_audit_log_guard();

-- 2) Writing -------------------------------------------------------------------------

create or replace function private.write_admin_audit_entry(
  p_admin_id uuid,
  p_area text,
  p_action text,
  p_object_type text,
  p_object_id text,
  p_object_label text,
  p_reason text,
  p_details jsonb,
  p_money boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_at timestamptz := now();
  v_name text;
  v_id uuid;
begin
  select coalesce(nullif(btrim(p.first_name), ''), u.email)
    into v_name
    from auth.users u
    left join public.profiles p on p.id = u.id
   where u.id = p_admin_id;

  insert into public.admin_audit_log (
    at, admin_id, admin_name, area, action, object_type, object_id, object_label,
    reason, details, environment, retention, delete_after
  ) values (
    v_at,
    p_admin_id,
    left(coalesce(v_name, 'Unbekannt'), 120),
    p_area,
    btrim(p_action),
    p_object_type,
    p_object_id,
    nullif(btrim(p_object_label), ''),
    nullif(btrim(p_reason), ''),
    coalesce(p_details, '{}'::jsonb),
    private.app_environment(),
    case when p_money then 'geld' else 'standard' end,
    v_at + case when p_money then interval '10 years' else interval '3 years' end
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function private.write_admin_audit_entry(uuid, text, text, text, text, text, text, jsonb, boolean) from public;

-- For later admin features: call inside the feature's own database function, in the
-- same transaction as the change. Only admins with the two-factor code.
create or replace function private.log_admin_action(
  p_area text,
  p_action text,
  p_object_type text default null,
  p_object_id text default null,
  p_object_label text default null,
  p_reason text default null,
  p_details jsonb default '{}'::jsonb,
  p_money boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Nur Admins mit Zwei-Faktor-Anmeldung dürfen Admin-Aktionen ausführen.' using errcode = '42501';
  end if;
  return private.write_admin_audit_entry(
    (select auth.uid()), p_area, p_action, p_object_type, p_object_id, p_object_label, p_reason, p_details, p_money
  );
end;
$$;

revoke all on function private.log_admin_action(text, text, text, text, text, text, jsonb, boolean) from public;

comment on function private.log_admin_action(text, text, text, text, text, text, jsonb, boolean) is
  'PROJ-4: write an admin log entry. For later admin features, inside their own functions. p_money = true → kept 10 years.';

-- 3) Admin sessions --------------------------------------------------------------------

create table public.admin_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at timestamptz
);

comment on table public.admin_sessions is
  'PROJ-4: one row per admin sign-in (Supabase session). Ends after 8 hours without activity. Server only.';

create index admin_sessions_user_idx on public.admin_sessions (user_id);
create index admin_sessions_last_seen_idx on public.admin_sessions (last_seen_at);

alter table public.admin_sessions enable row level security;
-- No policies: not reachable for visitors or signed-in accounts, only for the server.
grant select, insert, update, delete on public.admin_sessions to service_role;

-- Called by the proxy on every admin page (fully signed-in admin).
-- Returns 'neu' (first page after sign-in, logged), 'aktiv', 'abgelaufen' (8 hours
-- without activity, logged) or 'beendet' (ended earlier – must sign in again).
create or replace function public.touch_admin_session(p_session_id uuid, p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.admin_sessions%rowtype;
begin
  select * into v_session
    from public.admin_sessions
   where session_id = p_session_id
   for update;

  if not found then
    insert into public.admin_sessions (session_id, user_id)
    values (p_session_id, p_user_id)
    on conflict (session_id) do nothing;
    if found then
      perform private.write_admin_audit_entry(p_user_id, 'anmeldung', 'Angemeldet', null, null, null, null, '{}'::jsonb, false);
    end if;
    return 'neu';
  end if;

  if v_session.user_id <> p_user_id or v_session.ended_at is not null then
    return 'beendet';
  end if;

  if v_session.last_seen_at < now() - interval '8 hours' then
    update public.admin_sessions set ended_at = now() where session_id = p_session_id;
    perform private.write_admin_audit_entry(
      p_user_id, 'anmeldung', 'Abgemeldet nach 8 Stunden ohne Aktivität', null, null, null, null, '{}'::jsonb, false
    );
    return 'abgelaufen';
  end if;

  -- Write at most once a minute.
  if v_session.last_seen_at < now() - interval '1 minute' then
    update public.admin_sessions set last_seen_at = now() where session_id = p_session_id;
  end if;
  return 'aktiv';
end;
$$;

-- "Abmelden" in the admin panel.
create or replace function public.end_admin_session(p_session_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.admin_sessions
     set ended_at = now()
   where session_id = p_session_id and user_id = p_user_id and ended_at is null;
  perform private.write_admin_audit_entry(p_user_id, 'anmeldung', 'Abgemeldet', null, null, null, null, '{}'::jsonb, false);
end;
$$;

-- An account without admin role tried to sign in on the admin address.
create or replace function public.log_admin_sign_in_rejected(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.write_admin_audit_entry(
    p_user_id, 'anmeldung', 'Anmeldung abgewiesen (keine Admin-Rolle)', null, null, null, null, '{}'::jsonb, false
  );
end;
$$;

revoke all on function public.touch_admin_session(uuid, uuid) from public, anon, authenticated;
revoke all on function public.end_admin_session(uuid, uuid) from public, anon, authenticated;
revoke all on function public.log_admin_sign_in_rejected(uuid) from public, anon, authenticated;
grant execute on function public.touch_admin_session(uuid, uuid) to service_role;
grant execute on function public.end_admin_session(uuid, uuid) to service_role;
grant execute on function public.log_admin_sign_in_rejected(uuid) to service_role;

-- Names for the "Admin" filter of the log page (latest name per account).
create or replace function public.admin_audit_admins()
returns table (admin_id uuid, admin_name text)
language sql
stable
security invoker
set search_path = ''
as $$
  select x.admin_id, x.admin_name
    from (
      select distinct on (l.admin_id) l.admin_id, l.admin_name
        from public.admin_audit_log l
       where l.admin_id is not null
       order by l.admin_id, l.at desc
    ) x
   order by x.admin_name;
$$;

revoke all on function public.admin_audit_admins() from public, anon;
grant execute on function public.admin_audit_admins() to authenticated, service_role;

-- 4) Daily cleanup ------------------------------------------------------------------------

create or replace function private.cleanup_admin_data()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.admin_audit_log where delete_after <= now();
  delete from public.admin_sessions where last_seen_at < now() - interval '2 days';
$$;

revoke all on function private.cleanup_admin_data() from public;

select cron.schedule('cleanup-admin-data-daily', '30 3 * * *', $$select private.cleanup_admin_data()$$);

-- 5) Test project only: remove log entries of temporary test accounts --------------------

create or replace function public.delete_test_audit_entries(p_admin_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if private.app_environment() <> 'test' then
    raise exception 'Nur im Testprojekt erlaubt.' using errcode = '42501';
  end if;
  perform set_config('lokaly.test_audit_cleanup', 'on', true);
  delete from public.admin_audit_log where admin_id = any (p_admin_ids);
  get diagnostics v_count = row_count;
  perform set_config('lokaly.test_audit_cleanup', 'off', true);
  return v_count;
end;
$$;

revoke all on function public.delete_test_audit_entries(uuid[]) from public, anon, authenticated;
grant execute on function public.delete_test_audit_entries(uuid[]) to service_role;

comment on function public.delete_test_audit_entries(uuid[]) is
  'PROJ-4: test project only – lets the automated tests remove entries of their temporary accounts.';
