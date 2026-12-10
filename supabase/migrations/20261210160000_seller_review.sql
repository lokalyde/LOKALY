-- PROJ-6: Admin-Panel – review and approve sellers ("Verkäufer:innen").
-- Approved by the founder on 2026-12-10 (RLS, role changes, admin functions).
--
-- 1) Rejection reasons (data, admins read)
-- 2) Application: rejection category, version (two admins at once)
-- 3) Submissions (copy of the answers on every submit), review history, internal notes
-- 4) Shops (created on approval; owner/admin read, public only published + active)
-- 5) Outbox: link to the application (show "Mail nicht zugestellt")
-- 6) Helpers (workdays, roles, mail, history)
-- 7) Admin functions: list, count, detail, decisions, region, note
-- 8) Applicant functions: withdraw (history) and submit (copy + history)  [PART 2]
-- 9) Outbox templates                                                   [PART 2]
--
-- Applied in two parts like PROJ-5: sections 1–8a via the Supabase tool, the
-- statements that replace a constraint or contain delete (8b submit, 9) by the
-- founder in the SQL editor. The file is the complete, authoritative version.

-- 1) Rejection reasons -----------------------------------------------------------------

create table public.rejection_reasons (
  slug text primary key check (slug ~ '^[a-z0-9_]+$' and char_length(slug) <= 60),
  name text not null check (char_length(name) between 1 and 100),
  sort_order integer not null default 0,
  is_active boolean not null default true
);

comment on table public.rejection_reasons is 'PROJ-6: Fixed reasons for rejecting a seller application (list may change without code).';

alter table public.rejection_reasons enable row level security;
grant select on public.rejection_reasons to authenticated;
grant select, insert, update, delete on public.rejection_reasons to service_role;
create policy "Admins read rejection reasons" on public.rejection_reasons for select
  to authenticated using ((select private.is_admin()));

insert into public.rejection_reasons (slug, name, sort_order) values
  ('keine_eigene_herstellung', 'Keine eigene Herstellung', 10),
  ('kein_gewerbe', 'Kein Gewerbe angemeldet', 20),
  ('kein_laden', 'Kein Ladengeschäft und keine Werkstatt mit Verkauf', 30),
  ('sortiment', 'Sortiment passt nicht zu LOKALY', 40),
  ('sonstiges', 'Sonstiges', 90)
on conflict (slug) do nothing;

-- 2) Application -----------------------------------------------------------------------

alter table public.seller_applications
  add column if not exists rejection_category text references public.rejection_reasons (slug),
  add column if not exists version integer not null default 1;

create index if not exists seller_applications_rejection_category_idx on public.seller_applications (rejection_category);

-- Every change raises the version; decisions send the version they saw.
create or replace function private.seller_application_bump_version()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;

revoke all on function private.seller_application_bump_version() from public;

create trigger seller_applications_bump_version
  before update on public.seller_applications
  for each row execute function private.seller_application_bump_version();

-- 3) Submissions, history, notes ----------------------------------------------------------

create table public.seller_application_submissions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.seller_applications (id) on delete cascade,
  submitted_at timestamptz not null default now(),
  answers jsonb not null
);

comment on table public.seller_application_submissions is
  'PROJ-6: Copy of the answers at every submit (shows what changed after a question). Admins read.';

create index seller_application_submissions_app_idx on public.seller_application_submissions (application_id, submitted_at);

alter table public.seller_application_submissions enable row level security;
grant select on public.seller_application_submissions to authenticated;
grant select, insert, update, delete on public.seller_application_submissions to service_role;
create policy "Admins read submissions" on public.seller_application_submissions for select
  to authenticated using ((select private.is_admin()));

create table public.seller_review_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.seller_applications (id) on delete cascade,
  kind text not null check (kind in ('abgesendet', 'rueckfrage', 'erneut_abgesendet', 'freigegeben', 'abgelehnt',
                                     'zurueckgezogen', 'region_geaendert', 'freigabe_entzogen', 'wieder_freigeschaltet')),
  at timestamptz not null default now(),
  admin_id uuid references auth.users (id) on delete set null,
  admin_name text,
  text text check (text is null or char_length(text) <= 2000),
  reason text,
  checklist text[],
  own_application boolean not null default false
);

comment on table public.seller_review_events is 'PROJ-6: History of an application (applicant steps and admin decisions). Admins read.';

create index seller_review_events_app_idx on public.seller_review_events (application_id, at);
create index seller_review_events_admin_idx on public.seller_review_events (admin_id);

alter table public.seller_review_events enable row level security;
grant select on public.seller_review_events to authenticated;
grant select, insert, update, delete on public.seller_review_events to service_role;
create policy "Admins read review history" on public.seller_review_events for select
  to authenticated using ((select private.is_admin()));

create table public.seller_review_notes (
  id uuid primary key default gen_random_uuid(),
  -- The seller's account: notes stay after the approval and for later applications.
  user_id uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.seller_applications (id) on delete set null,
  text text not null check (char_length(btrim(text)) between 1 and 2000),
  admin_id uuid references auth.users (id) on delete set null,
  admin_name text not null,
  created_at timestamptz not null default now()
);

comment on table public.seller_review_notes is
  'PROJ-6: Internal admin notes about a seller. Admins read; written only by admin_add_seller_note; never changed.';

create index seller_review_notes_user_idx on public.seller_review_notes (user_id, created_at);
create index seller_review_notes_app_idx on public.seller_review_notes (application_id);
create index seller_review_notes_admin_idx on public.seller_review_notes (admin_id);

alter table public.seller_review_notes enable row level security;
-- Only reading for signed-in accounts; no insert/update/delete grants (function only).
grant select on public.seller_review_notes to authenticated;
grant select, insert, update, delete on public.seller_review_notes to service_role;
create policy "Admins read notes" on public.seller_review_notes for select
  to authenticated using ((select private.is_admin()));

-- Notes are never edited. Only the links may become empty when the application or the
-- admin account is removed (foreign keys "set null"); account deletion removes notes entirely.
create or replace function private.seller_review_notes_no_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id = old.id and new.user_id = old.user_id and new.text = old.text and new.admin_name = old.admin_name
     and new.created_at = old.created_at
     and (new.application_id is not distinct from old.application_id or new.application_id is null)
     and (new.admin_id is not distinct from old.admin_id or new.admin_id is null) then
    return new;
  end if;
  raise exception 'notes_are_immutable' using errcode = '42501';
end;
$$;

revoke all on function private.seller_review_notes_no_update() from public;

create trigger seller_review_notes_no_update
  before update on public.seller_review_notes
  for each row execute function private.seller_review_notes_no_update();

-- 4) Shops ----------------------------------------------------------------------------

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  application_id uuid references public.seller_applications (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  street text not null default '',
  house_number text not null default '',
  postal_code text not null default '',
  city text not null default '',
  region_id uuid references public.regions (id) on delete set null,
  phone text not null default '',
  opening_hours jsonb,
  opening_hours_note text not null default '',
  highlights text[] not null default '{}',
  main_craft text not null default '',
  extra_crafts text[] not null default '{}',
  other_craft text not null default '',
  story text not null default '',
  website text not null default '',
  instagram text not null default '',
  -- Photos of the application (private storage) until PROJ-7 publishes them.
  photo_paths text[] not null default '{}',
  visibility text not null default 'entwurf' check (visibility in ('entwurf', 'veroeffentlicht')),
  access text not null default 'aktiv' check (access in ('aktiv', 'entzogen')),
  access_changed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.shops is
  'PROJ-6: Shop of an approved seller (draft from the application). access=entzogen hides it from everyone but admins. Edited from PROJ-7.';

create index shops_application_idx on public.shops (application_id);
create index shops_region_idx on public.shops (region_id);
create index shops_public_idx on public.shops (visibility, access);

create trigger shops_set_updated_at
  before update on public.shops
  for each row execute function private.set_updated_at();

alter table public.shops enable row level security;
grant select on public.shops to anon, authenticated;
grant select, insert, update, delete on public.shops to service_role;

create policy "Owners read their active shop, admins read all"
  on public.shops for select
  to authenticated
  using ((owner_id = (select auth.uid()) and access = 'aktiv') or (select private.is_admin()));

create policy "Everyone reads published active shops"
  on public.shops for select
  to anon, authenticated
  using (visibility = 'veroeffentlicht' and access = 'aktiv');

-- For later merchant features (PROJ-7 ff.): merchant rights only with an active shop.
-- The role in the sign-in can be up to an hour old; this check works immediately.
create or replace function private.is_active_merchant()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.shops s where s.owner_id = (select auth.uid()) and s.access = 'aktiv');
$$;

revoke all on function private.is_active_merchant() from public;
grant execute on function private.is_active_merchant() to authenticated;

-- 5) Outbox: which application a mail belongs to -------------------------------------

alter table public.email_outbox
  add column if not exists application_id uuid references public.seller_applications (id) on delete set null;

create index if not exists email_outbox_application_idx on public.email_outbox (application_id, created_at);

-- 6) Helpers -----------------------------------------------------------------------------

-- Full working days (Mo–Fr, Berlin calendar) after the day of p_from up to the day of p_to.
create or replace function private.workdays_between(p_from timestamptz, p_to timestamptz)
returns integer
language sql
stable
set search_path = ''
as $$
  select count(*)::integer
    from generate_series((p_from at time zone 'Europe/Berlin')::date + 1,
                         (p_to at time zone 'Europe/Berlin')::date, interval '1 day') d
   where extract(isodow from d) < 6;
$$;

revoke all on function private.workdays_between(timestamptz, timestamptz) from public;

create or replace function private.seller_overdue(p_status text, p_submitted_at timestamptz)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_status = 'in_pruefung' and p_submitted_at is not null and private.workdays_between(p_submitted_at, now()) > 3;
$$;

revoke all on function private.seller_overdue(text, timestamptz) from public;

create or replace function private.require_admin()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return auth.uid();
end;
$$;

revoke all on function private.require_admin() from public;

create or replace function private.admin_display_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select nullif(btrim(p.first_name), '') from public.profiles p where p.id = (select auth.uid())), 'Admin');
$$;

revoke all on function private.admin_display_name() from public;

-- Adds or removes a role in the protected part of the account (app_metadata.roles).
create or replace function private.set_account_role(p_user uuid, p_role text, p_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update auth.users u
     set raw_app_meta_data = jsonb_set(
           coalesce(u.raw_app_meta_data, '{}'::jsonb), '{roles}',
           coalesce((
             select jsonb_agg(distinct r order by r)
               from (
                 select jsonb_array_elements_text(
                          case when jsonb_typeof(u.raw_app_meta_data -> 'roles') = 'array' then u.raw_app_meta_data -> 'roles' else '[]'::jsonb end) r
                 union select p_role where p_on
               ) x
              where p_on or r <> p_role
           ), '[]'::jsonb))
   where u.id = p_user;
end;
$$;

revoke all on function private.set_account_role(uuid, text, boolean) from public;

create or replace function private.enqueue_application_email(p_app public.seller_applications, p_template text, p_payload jsonb default '{}'::jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.email_outbox (user_id, recipient, template, payload, application_id)
  select u.id, u.email, p_template,
         jsonb_build_object('first_name', p_app.owner_first_name, 'business_name', p_app.business_name) || coalesce(p_payload, '{}'::jsonb),
         p_app.id
    from auth.users u
   where u.id = p_app.user_id and u.email is not null;
end;
$$;

revoke all on function private.enqueue_application_email(public.seller_applications, text, jsonb) from public;

create or replace function private.add_review_event(p_app public.seller_applications, p_kind text, p_text text default null,
                                                    p_reason text default null, p_checklist text[] default null, p_by_admin boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.seller_review_events (application_id, kind, admin_id, admin_name, text, reason, checklist, own_application)
  values (p_app.id, p_kind,
          case when p_by_admin then auth.uid() end,
          case when p_by_admin then private.admin_display_name() end,
          p_text, p_reason, p_checklist,
          p_by_admin and p_app.user_id = auth.uid());
end;
$$;

revoke all on function private.add_review_event(public.seller_applications, text, text, text, text[], boolean) from public;

-- Locks the application and checks the version the admin saw.
create or replace function private.lock_for_decision(p_id uuid, p_version integer)
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_last text;
begin
  select * into v_row from public.seller_applications where id = p_id for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if v_row.version <> p_version then
    if v_row.status = 'zurueckgezogen' then raise exception 'withdrawn' using errcode = 'P0001'; end if;
    select e.admin_name into v_last from public.seller_review_events e
     where e.application_id = p_id and e.admin_name is not null order by e.at desc limit 1;
    raise exception 'conflict' using errcode = 'P0001', detail = coalesce(v_last, '');
  end if;
  return v_row;
end;
$$;

revoke all on function private.lock_for_decision(uuid, integer) from public;

-- Answers of an application as stored in a submission (same keys as the table).
create or replace function private.application_answers(p_app public.seller_applications)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'business_name', p_app.business_name, 'owner_first_name', p_app.owner_first_name, 'owner_last_name', p_app.owner_last_name,
    'street', p_app.street, 'house_number', p_app.house_number, 'postal_code', p_app.postal_code, 'city', p_app.city,
    'phone', p_app.phone, 'highlights', to_jsonb(p_app.highlights), 'opening_hours', p_app.opening_hours,
    'opening_hours_note', p_app.opening_hours_note, 'main_craft', p_app.main_craft, 'extra_crafts', to_jsonb(p_app.extra_crafts),
    'other_craft', p_app.other_craft, 'story', p_app.story, 'website', p_app.website, 'instagram', p_app.instagram,
    'file_ids', jsonb_build_object(
      'foto', coalesce((select jsonb_agg(f.storage_path order by f.storage_path) from public.seller_application_files f
                         where f.application_id = p_app.id and f.kind = 'foto'), '[]'::jsonb),
      'nachweis', coalesce((select jsonb_agg(f.storage_path order by f.storage_path) from public.seller_application_files f
                             where f.application_id = p_app.id and f.kind = 'nachweis'), '[]'::jsonb)));
$$;

revoke all on function private.application_answers(public.seller_applications) from public;

-- 7) Admin functions ------------------------------------------------------------------------

-- List of one tab with counts per tab (search over all tabs). Tabs: status values.
create or replace function public.admin_seller_review_list(p_status text default null, p_query text default '', p_page integer default 1)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_query text := left(btrim(coalesce(p_query, '')), 100);
  v_pattern text;
  v_status text := p_status;
  v_counts jsonb;
  v_total integer;
  v_items jsonb;
  v_page integer := greatest(1, least(coalesce(p_page, 1), 10000));
  v_order constant text[] := array['in_pruefung', 'rueckfrage', 'entwurf', 'freigegeben', 'abgelehnt', 'zurueckgezogen'];
begin
  perform private.require_admin();
  if v_status is not null and not (v_status = any (v_order)) then raise exception 'invalid_status' using errcode = 'P0001'; end if;
  v_pattern := '%' || replace(replace(replace(v_query, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  select jsonb_object_agg(s, coalesce(c.n, 0)) into v_counts
    from unnest(v_order) s
    left join (
      select a.status, count(*) as n
        from public.seller_applications a
        join auth.users u on u.id = a.user_id
       where v_query = ''
          or a.business_name ilike v_pattern or a.city ilike v_pattern
          or (a.owner_first_name || ' ' || a.owner_last_name) ilike v_pattern
          or u.email ilike v_pattern
       group by a.status
    ) c on c.status = s;

  if v_status is null then
    v_status := 'in_pruefung';
    if v_query <> '' then
      select s into v_status from unnest(v_order) with ordinality t(s, n)
       where (v_counts ->> s)::integer > 0 order by n limit 1;
      v_status := coalesce(v_status, 'in_pruefung');
    end if;
  end if;
  v_total := (v_counts ->> v_status)::integer;

  select coalesce(jsonb_agg(item order by sort_key, id), '[]'::jsonb) into v_items
  from (
    select a.id,
           case when v_status in ('in_pruefung', 'rueckfrage') then extract(epoch from d.date) else -extract(epoch from d.date) end as sort_key,
           jsonb_build_object(
             'id', a.id, 'status', a.status, 'business_name', a.business_name,
             'owner_name', btrim(a.owner_first_name || ' ' || a.owner_last_name), 'email', u.email,
             'city', a.city, 'main_craft', a.main_craft, 'other_craft', a.other_craft, 'region', r.slug, 'date', d.date,
             'overdue', private.seller_overdue(a.status, a.submitted_at),
             'mail_failed', coalesce((select o.status = 'fehlgeschlagen' from public.email_outbox o
                                      where o.application_id = a.id order by o.created_at desc limit 1), false),
             'revoked', a.status = 'freigegeben' and exists (select 1 from public.shops s where s.owner_id = a.user_id and s.access = 'entzogen'),
             'has_earlier', exists (select 1 from public.seller_applications e where e.user_id = a.user_id and e.created_at < a.created_at)
           ) as item
      from public.seller_applications a
      join auth.users u on u.id = a.user_id
      left join public.regions r on r.id = a.region_id
      cross join lateral (select case a.status
                                   when 'in_pruefung' then coalesce(a.submitted_at, a.updated_at)
                                   when 'entwurf' then a.updated_at
                                   when 'rueckfrage' then a.updated_at
                                   else coalesce(a.decided_at, a.updated_at) end as date) d
     where a.status = v_status
       and (v_query = ''
            or a.business_name ilike v_pattern or a.city ilike v_pattern
            or (a.owner_first_name || ' ' || a.owner_last_name) ilike v_pattern
            or u.email ilike v_pattern)
     order by sort_key, a.id
     limit 50 offset (v_page - 1) * 50
  ) x;

  return jsonb_build_object('status', v_status, 'total', v_total, 'counts', v_counts, 'items', v_items);
end;
$$;

-- Start page tile.
create or replace function public.admin_seller_review_count()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_admin();
  return (select jsonb_build_object('open', count(*), 'overdue', count(*) filter (where private.seller_overdue(a.status, a.submitted_at)))
            from public.seller_applications a where a.status = 'in_pruefung');
end;
$$;

-- Everything the application page needs (files are signed by the server afterwards).
create or replace function public.admin_seller_review_detail(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
begin
  perform private.require_admin();
  select * into v_row from public.seller_applications where id = p_id;
  if not found then return null; end if;

  return jsonb_build_object(
    'application', to_jsonb(v_row) - 'deletion_warned_at',
    'email', (select u.email from auth.users u where u.id = v_row.user_id),
    'region', (select r.slug from public.regions r where r.id = v_row.region_id),
    'files', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'storage_path', f.storage_path,
                                                           'file_name', f.file_name, 'size_bytes', f.size_bytes,
                                                           'mime_type', f.mime_type, 'created_at', f.created_at) order by f.created_at)
                         from public.seller_application_files f where f.application_id = v_row.id), '[]'::jsonb),
    'history', coalesce((select jsonb_agg(to_jsonb(e) - 'admin_id' - 'application_id' order by e.at)
                           from public.seller_review_events e where e.application_id = v_row.id), '[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'text', n.text, 'at', n.created_at, 'admin_name', n.admin_name) order by n.created_at)
                         from public.seller_review_notes n where n.user_id = v_row.user_id), '[]'::jsonb),
    'earlier', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'status', e.status, 'business_name', e.business_name,
                                                             'date', coalesce(e.decided_at, e.submitted_at, e.updated_at)) order by e.created_at desc)
                           from public.seller_applications e where e.user_id = v_row.user_id and e.id <> v_row.id), '[]'::jsonb),
    'submissions', coalesce((select jsonb_agg(s.answers order by s.submitted_at)
                               from (select answers, submitted_at from public.seller_application_submissions
                                      where application_id = v_row.id order by submitted_at desc limit 2) s), '[]'::jsonb),
    'rejection_reason', (select rr.name from public.rejection_reasons rr where rr.slug = v_row.rejection_category),
    'rejection_reasons', (select jsonb_agg(jsonb_build_object('slug', rr.slug, 'name', rr.name) order by rr.sort_order)
                            from public.rejection_reasons rr where rr.is_active),
    'mail_failed', coalesce((select o.status = 'fehlgeschlagen' from public.email_outbox o
                              where o.application_id = v_row.id order by o.created_at desc limit 1), false),
    'own_application', v_row.user_id = auth.uid(),
    'shop', (select jsonb_build_object('access', s.access, 'visibility', s.visibility) from public.shops s
              where s.owner_id = v_row.user_id and v_row.status = 'freigegeben')
  );
end;
$$;

create or replace function public.admin_approve_seller_application(p_id uuid, p_version integer, p_checklist text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_checks constant text[] := array['nachweis', 'herstellung', 'laden', 'sortiment'];
begin
  perform private.require_admin();
  v_row := private.lock_for_decision(p_id, p_version);
  if v_row.status <> 'in_pruefung' then raise exception 'invalid_status' using errcode = 'P0001'; end if;
  if not (coalesce(p_checklist, '{}') @> v_checks) then raise exception 'checklist_incomplete' using errcode = 'P0001'; end if;

  update public.seller_applications set status = 'freigegeben', decided_at = now()
   where id = v_row.id returning * into v_row;

  perform private.set_account_role(v_row.user_id, 'merchant', true);

  insert into public.shops (owner_id, application_id, name, street, house_number, postal_code, city, region_id, phone,
                            opening_hours, opening_hours_note, highlights, main_craft, extra_crafts, other_craft, story,
                            website, instagram, photo_paths, access, access_changed_at)
  values (v_row.user_id, v_row.id, v_row.business_name, v_row.street, v_row.house_number, v_row.postal_code, v_row.city,
          v_row.region_id, v_row.phone, v_row.opening_hours, v_row.opening_hours_note, v_row.highlights, v_row.main_craft,
          v_row.extra_crafts, v_row.other_craft, v_row.story, v_row.website, v_row.instagram,
          array(select f.storage_path from public.seller_application_files f where f.application_id = v_row.id and f.kind = 'foto' order by f.created_at),
          'aktiv', now())
  on conflict (owner_id) do update
    set application_id = excluded.application_id, name = excluded.name, street = excluded.street,
        house_number = excluded.house_number, postal_code = excluded.postal_code, city = excluded.city,
        region_id = excluded.region_id, phone = excluded.phone, opening_hours = excluded.opening_hours,
        opening_hours_note = excluded.opening_hours_note, highlights = excluded.highlights, main_craft = excluded.main_craft,
        extra_crafts = excluded.extra_crafts, other_craft = excluded.other_craft, story = excluded.story,
        website = excluded.website, instagram = excluded.instagram, photo_paths = excluded.photo_paths,
        access = 'aktiv', access_changed_at = now();

  perform private.enqueue_application_email(v_row, 'verkaeufer_freigegeben');
  perform private.add_review_event(v_row, 'freigegeben', null, null, v_checks);
  perform private.log_admin_action('verkaeuferinnen', 'Freigegeben', 'seller-application', v_row.id::text, v_row.business_name, null,
    jsonb_build_object('pruefliste', v_checks, 'eigener_antrag', v_row.user_id = auth.uid()));
end;
$$;

create or replace function public.admin_ask_seller_question(p_id uuid, p_version integer, p_text text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_text text := btrim(coalesce(p_text, ''));
begin
  perform private.require_admin();
  if char_length(v_text) not between 1 and 2000 then raise exception 'invalid_text' using errcode = 'P0001'; end if;
  v_row := private.lock_for_decision(p_id, p_version);
  if v_row.status <> 'in_pruefung' then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  update public.seller_applications set status = 'rueckfrage', review_question = v_text
   where id = v_row.id returning * into v_row;

  perform private.enqueue_application_email(v_row, 'antrag_rueckfrage', jsonb_build_object('text', v_text));
  perform private.add_review_event(v_row, 'rueckfrage', v_text);
  perform private.log_admin_action('verkaeuferinnen', 'Rückfrage gestellt', 'seller-application', v_row.id::text, v_row.business_name, v_text,
    jsonb_build_object('eigener_antrag', v_row.user_id = auth.uid()));
end;
$$;

create or replace function public.admin_reject_seller_application(p_id uuid, p_version integer, p_reason text, p_text text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_text text := btrim(coalesce(p_text, ''));
  v_reason public.rejection_reasons;
begin
  perform private.require_admin();
  if char_length(v_text) not between 1 and 2000 then raise exception 'invalid_text' using errcode = 'P0001'; end if;
  select * into v_reason from public.rejection_reasons where slug = p_reason and is_active;
  if not found then raise exception 'invalid_reason' using errcode = 'P0001'; end if;
  v_row := private.lock_for_decision(p_id, p_version);
  if v_row.status not in ('in_pruefung', 'rueckfrage') then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  update public.seller_applications
     set status = 'abgelehnt', rejection_reason = v_text, rejection_category = v_reason.slug, decided_at = now()
   where id = v_row.id returning * into v_row;

  -- Trade licence and photos are deleted after 30 days unless a new application takes them over (PROJ-5).
  perform private.schedule_trade_files(v_row.user_id,
    array(select f.storage_path from public.seller_application_files f where f.application_id = v_row.id),
    'rejected', now() + interval '30 days');

  perform private.enqueue_application_email(v_row, 'antrag_abgelehnt', jsonb_build_object('text', v_text));
  perform private.add_review_event(v_row, 'abgelehnt', v_text, v_reason.name);
  perform private.log_admin_action('verkaeuferinnen', 'Abgelehnt', 'seller-application', v_row.id::text, v_row.business_name, v_reason.name,
    jsonb_build_object('grund', v_reason.slug, 'eigener_antrag', v_row.user_id = auth.uid()));
end;
$$;

create or replace function public.admin_revoke_seller(p_id uuid, p_version integer, p_text text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_text text := btrim(coalesce(p_text, ''));
begin
  perform private.require_admin();
  if char_length(v_text) not between 1 and 2000 then raise exception 'invalid_text' using errcode = 'P0001'; end if;
  v_row := private.lock_for_decision(p_id, p_version);
  if v_row.status <> 'freigegeben' then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  update public.shops set access = 'entzogen', access_changed_at = now()
   where owner_id = v_row.user_id and access = 'aktiv';
  if not found then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  perform private.set_account_role(v_row.user_id, 'merchant', false);
  update public.seller_applications set decided_at = decided_at where id = v_row.id returning * into v_row; -- new version

  perform private.enqueue_application_email(v_row, 'freigabe_entzogen', jsonb_build_object('text', v_text));
  perform private.add_review_event(v_row, 'freigabe_entzogen', v_text);
  perform private.log_admin_action('verkaeuferinnen', 'Freigabe entzogen', 'seller-application', v_row.id::text, v_row.business_name, v_text,
    jsonb_build_object('eigener_antrag', v_row.user_id = auth.uid()));
end;
$$;

create or replace function public.admin_reinstate_seller(p_id uuid, p_version integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
begin
  perform private.require_admin();
  v_row := private.lock_for_decision(p_id, p_version);
  if v_row.status <> 'freigegeben' then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  update public.shops set access = 'aktiv', access_changed_at = now()
   where owner_id = v_row.user_id and access = 'entzogen';
  if not found then raise exception 'invalid_status' using errcode = 'P0001'; end if;

  perform private.set_account_role(v_row.user_id, 'merchant', true);
  update public.seller_applications set decided_at = decided_at where id = v_row.id returning * into v_row; -- new version

  perform private.enqueue_application_email(v_row, 'wieder_freigeschaltet');
  perform private.add_review_event(v_row, 'wieder_freigeschaltet');
  perform private.log_admin_action('verkaeuferinnen', 'Wieder freigeschaltet', 'seller-application', v_row.id::text, v_row.business_name, null,
    jsonb_build_object('eigener_antrag', v_row.user_id = auth.uid()));
end;
$$;

-- The only answer admins may change. 'ausserhalb' = no region.
create or replace function public.admin_set_seller_region(p_id uuid, p_version integer, p_region text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_region public.regions;
  v_label text;
begin
  perform private.require_admin();
  if p_region <> 'ausserhalb' then
    select * into v_region from public.regions where slug = p_region and is_active;
    if not found then raise exception 'invalid_region' using errcode = 'P0001'; end if;
  end if;
  v_row := private.lock_for_decision(p_id, p_version);
  v_label := coalesce(v_region.name, 'Außerhalb der Startregion');

  update public.seller_applications set region_id = v_region.id where id = v_row.id returning * into v_row;
  update public.shops set region_id = v_region.id where application_id = v_row.id;

  perform private.add_review_event(v_row, 'region_geaendert', v_label);
  perform private.log_admin_action('verkaeuferinnen', 'Region geändert', 'seller-application', v_row.id::text, v_row.business_name, null,
    jsonb_build_object('region', v_label));
end;
$$;

create or replace function public.admin_add_seller_note(p_id uuid, p_text text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.seller_applications;
  v_text text := btrim(coalesce(p_text, ''));
begin
  perform private.require_admin();
  if char_length(v_text) not between 1 and 2000 then raise exception 'invalid_text' using errcode = 'P0001'; end if;
  select * into v_row from public.seller_applications where id = p_id;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  insert into public.seller_review_notes (user_id, application_id, text, admin_id, admin_name)
  values (v_row.user_id, v_row.id, v_text, auth.uid(), private.admin_display_name());
  perform private.log_admin_action('verkaeuferinnen', 'Notiz hinzugefügt', 'seller-application', v_row.id::text, v_row.business_name);
end;
$$;

revoke all on function public.admin_seller_review_list(text, text, integer) from public, anon;
revoke all on function public.admin_seller_review_count() from public, anon;
revoke all on function public.admin_seller_review_detail(uuid) from public, anon;
revoke all on function public.admin_approve_seller_application(uuid, integer, text[]) from public, anon;
revoke all on function public.admin_ask_seller_question(uuid, integer, text) from public, anon;
revoke all on function public.admin_reject_seller_application(uuid, integer, text, text) from public, anon;
revoke all on function public.admin_revoke_seller(uuid, integer, text) from public, anon;
revoke all on function public.admin_reinstate_seller(uuid, integer) from public, anon;
revoke all on function public.admin_set_seller_region(uuid, integer, text) from public, anon;
revoke all on function public.admin_add_seller_note(uuid, text) from public, anon;
grant execute on function public.admin_seller_review_list(text, text, integer) to authenticated;
grant execute on function public.admin_seller_review_count() to authenticated;
grant execute on function public.admin_seller_review_detail(uuid) to authenticated;
grant execute on function public.admin_approve_seller_application(uuid, integer, text[]) to authenticated;
grant execute on function public.admin_ask_seller_question(uuid, integer, text) to authenticated;
grant execute on function public.admin_reject_seller_application(uuid, integer, text, text) to authenticated;
grant execute on function public.admin_revoke_seller(uuid, integer, text) to authenticated;
grant execute on function public.admin_reinstate_seller(uuid, integer) to authenticated;
grant execute on function public.admin_set_seller_region(uuid, integer, text) to authenticated;
grant execute on function public.admin_add_seller_note(uuid, text) to authenticated;

-- 8a) Withdraw: history entry --------------------------------------------------------------

create or replace function public.withdraw_seller_application()
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_row public.seller_applications;
begin
  update public.seller_applications
     set status = 'zurueckgezogen', decided_at = now()
   where user_id = v_uid and status = 'in_pruefung'
   returning * into v_row;
  if not found then raise exception 'not_withdrawable' using errcode = 'P0001'; end if;

  perform private.schedule_trade_files(v_uid,
    array(select f.storage_path from public.seller_application_files f where f.application_id = v_row.id),
    'withdrawn', now() + interval '30 days');
  perform private.add_review_event(v_row, 'zurueckgezogen', null, null, null, false);
  return v_row;
end;
$$;

-- ===== PART 2 (SQL editor) ==================================================================

-- 8b) Submit: copy of the answers and history entry --------------------------------------

create or replace function public.submit_seller_application()
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_row public.seller_applications;
  v_missing text[];
  v_again boolean;
begin
  select * into v_row from public.seller_applications
   where user_id = v_uid and status in ('entwurf', 'rueckfrage')
   for update;
  if not found then raise exception 'not_editable' using errcode = 'P0001'; end if;

  if not exists (select 1 from auth.users u where u.id = v_uid and u.email_confirmed_at is not null) then
    raise exception 'email_unconfirmed' using errcode = 'P0001';
  end if;

  v_missing := private.seller_application_missing(v_row);
  if cardinality(v_missing) > 0 then
    raise exception 'incomplete' using errcode = 'P0001', detail = array_to_string(v_missing, ',');
  end if;

  update public.seller_applications
     set status = 'in_pruefung', submitted_at = now(), decided_at = null
   where id = v_row.id
   returning * into v_row;

  -- Files taken over from an earlier application are in use again: keep them.
  delete from public.trade_document_retention r
   where r.owner_id = v_uid
     and r.reason in ('rejected', 'withdrawn')
     and r.storage_path in (select f.storage_path from public.seller_application_files f where f.application_id = v_row.id);

  -- PROJ-6: copy for "Geändert seit der Rückfrage" and history entry.
  v_again := exists (select 1 from public.seller_application_submissions s where s.application_id = v_row.id);
  insert into public.seller_application_submissions (application_id, answers) values (v_row.id, private.application_answers(v_row));
  perform private.add_review_event(v_row, case when v_again then 'erneut_abgesendet' else 'abgesendet' end, null, null, null, false);

  perform private.enqueue_email(v_uid, 'antrag_eingegangen',
    jsonb_build_object('first_name', v_row.owner_first_name, 'business_name', v_row.business_name));
  return v_row;
end;
$$;

-- 9) Outbox templates ---------------------------------------------------------------------

alter table public.email_outbox drop constraint if exists email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check (template in (
  'antrag_eingegangen', 'entwurf_wird_geloescht',
  'verkaeufer_freigegeben', 'antrag_rueckfrage', 'antrag_abgelehnt', 'freigabe_entzogen', 'wieder_freigeschaltet'));
