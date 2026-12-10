-- PROJ-4 QA fixes (2026-12-10)
--
-- BUG-1: The 8-hour sign-out could be bypassed. The nightly cleanup removes session
--   rows idle for more than 2 days; the next request then counted as a fresh sign-in.
--   Now a session without a row only counts as new if Supabase started it less than
--   8 hours ago. Older ones end ("abgelaufen"), and a session Supabase no longer
--   knows (revoked) counts as "beendet".
-- BUG-2: A removed admin role took effect only after the next token refresh (up to
--   1 hour), because private.is_admin() read the role from the token alone. It now
--   also checks the account itself, so data access ends the moment the role is removed.
--   security definer: signed-in accounts cannot read auth.users themselves.
-- BUG-5: "Abmelden" half-way through the sign-in (no admin session yet) wrote
--   "Abgemeldet". Now only an admin session that was actually ended is logged.

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(auth.jwt() -> 'app_metadata' -> 'roles') = 'array'
    and (auth.jwt() -> 'app_metadata' -> 'roles') ? 'admin'
    and (auth.jwt() ->> 'aal') = 'aal2'
    and exists (
      select 1
        from auth.users u
       where u.id = (select auth.uid())
         and jsonb_typeof(u.raw_app_meta_data -> 'roles') = 'array'
         and (u.raw_app_meta_data -> 'roles') ? 'admin'
    ),
    false
  );
$$;

create or replace function public.touch_admin_session(p_session_id uuid, p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.admin_sessions%rowtype;
  v_started timestamptz;
begin
  select * into v_session
    from public.admin_sessions
   where session_id = p_session_id
   for update;

  if not found then
    select s.created_at into v_started
      from auth.sessions s
     where s.id = p_session_id and s.user_id = p_user_id;
    if not found then
      return 'beendet';
    end if;

    -- Not a fresh sign-in: this session was open for more than 8 hours without a
    -- recorded admin activity (e.g. the row was cleaned up after 2 idle days).
    if v_started < now() - interval '8 hours' then
      insert into public.admin_sessions (session_id, user_id, started_at, last_seen_at, ended_at)
      values (p_session_id, p_user_id, v_started, v_started, now())
      on conflict (session_id) do nothing;
      if found then
        perform private.write_admin_audit_entry(
          p_user_id, 'anmeldung', 'Abgemeldet nach 8 Stunden ohne Aktivität', null, null, null, null, '{}'::jsonb, false
        );
      end if;
      return 'abgelaufen';
    end if;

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
  if found then
    perform private.write_admin_audit_entry(p_user_id, 'anmeldung', 'Abgemeldet', null, null, null, null, '{}'::jsonb, false);
  end if;
end;
$$;
