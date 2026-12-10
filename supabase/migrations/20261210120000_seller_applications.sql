-- PROJ-5: Seller application ("Verkäufer:in werden")
--
-- 1) Fixed lists as data: public.crafts, public.highlights (readable by everyone),
--    public.postal_code_regions (postcode -> region, read by the database only).
-- 2) public.seller_applications: one row per application, at most one open per account.
--    The applicant reads her own rows and may change the answer columns while the
--    status is 'entwurf' or 'rueckfrage'. Status changes only through the functions
--    in section 5. Admins (with two-factor code) read everything.
-- 3) public.seller_application_files: photos and trade registration, stored flat in
--    trade-documents/<user id>/ (the account deletion of PROJ-2 finds them there).
-- 4) Storage: applicants upload into their own folder while the application is editable.
--    Files are never deleted directly: removed files are scheduled in
--    trade_document_retention and deleted by the nightly cleanup job (with log entry).
-- 5) Functions: start, submit, withdraw, discard, restart, remove file.
-- 6) public.email_outbox: mails waiting to be sent by the Edge Function "send-emails"
--    (Brevo). Server only; admins may read.
-- 7) Daily job: warn about drafts unchanged for ~5.5 months, delete them after 6 months;
--    remove old outbox entries.

-- 0) Retention reasons for application files ------------------------------------------

alter table public.trade_document_retention drop constraint trade_document_retention_reason_check;
alter table public.trade_document_retention add constraint trade_document_retention_reason_check
  check (reason in ('account_closed', 'rejected', 'withdrawn', 'discarded'));
alter table public.trade_document_deletion_log drop constraint trade_document_deletion_log_reason_check;
alter table public.trade_document_deletion_log add constraint trade_document_deletion_log_reason_check
  check (reason in ('account_closed', 'rejected', 'withdrawn', 'discarded'));

-- 1) Lists -------------------------------------------------------------------------

create table public.crafts (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  name text not null check (char_length(name) between 1 and 80),
  icon text not null default '' check (char_length(icon) <= 40),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.highlights (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  name text not null check (char_length(name) between 1 and 80),
  group_name text not null check (char_length(group_name) between 1 and 40),
  icon text not null default '' check (char_length(icon) <= 40),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.crafts is 'PROJ-5: Fixed list of crafts (Gewerke) for the seller application and later the search.';
comment on table public.highlights is 'PROJ-5: Fixed list of shop highlights chosen by LOKALY.';

create trigger crafts_set_updated_at before update on public.crafts
  for each row execute function private.set_updated_at();
create trigger highlights_set_updated_at before update on public.highlights
  for each row execute function private.set_updated_at();

alter table public.crafts enable row level security;
alter table public.highlights enable row level security;

grant select on public.crafts, public.highlights to anon, authenticated;
grant insert, update, delete on public.crafts, public.highlights to authenticated;
grant select, insert, update, delete on public.crafts, public.highlights to service_role;

create policy "Everyone can read active crafts" on public.crafts for select
  to anon, authenticated using (is_active);
create policy "Admins can read all crafts" on public.crafts for select
  to authenticated using ((select private.is_admin()));
create policy "Admins can create crafts" on public.crafts for insert
  to authenticated with check ((select private.is_admin()));
create policy "Admins can update crafts" on public.crafts for update
  to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins can delete crafts" on public.crafts for delete
  to authenticated using ((select private.is_admin()));

create policy "Everyone can read active highlights" on public.highlights for select
  to anon, authenticated using (is_active);
create policy "Admins can read all highlights" on public.highlights for select
  to authenticated using ((select private.is_admin()));
create policy "Admins can create highlights" on public.highlights for insert
  to authenticated with check ((select private.is_admin()));
create policy "Admins can update highlights" on public.highlights for update
  to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins can delete highlights" on public.highlights for delete
  to authenticated using ((select private.is_admin()));

-- Same content as shared/seller-application/lists.ts (a unit test keeps them in step).
insert into public.crafts (slug, name, icon, sort_order) values
  ('keramik', 'Keramik und Töpferei', 'Amphora', 10),
  ('holz', 'Holz und Möbel', 'Axe', 20),
  ('textil', 'Textil, Mode und Strick', 'Shirt', 30),
  ('schmuck', 'Schmuck', 'Gem', 40),
  ('leder', 'Leder', 'Briefcase', 50),
  ('glas', 'Glas', 'Wine', 60),
  ('papier', 'Papier, Druck und Buchbinderei', 'BookOpen', 70),
  ('kunst', 'Kunst und Malerei', 'Palette', 80),
  ('naturkosmetik', 'Kerzen, Seifen und Naturkosmetik', 'Flame', 90),
  ('wohnen', 'Wohnen und Deko', 'Lamp', 100),
  ('spielzeug', 'Spielzeug', 'Puzzle', 110),
  ('lebensmittel', 'Lebensmittel und Feinkost', 'Wheat', 120),
  ('getraenke', 'Getränke (auch alkoholisch)', 'GlassWater', 130),
  ('sonstiges', 'Sonstiges Handwerk', 'Hammer', 1000);

insert into public.highlights (slug, name, group_name, icon, sort_order) values
  ('inklusiv', 'Inklusiver Betrieb', 'Gemeinschaft', 'HeartHandshake', 10),
  ('multikulturell', 'Multikulturell', 'Gemeinschaft', 'Globe', 20),
  ('familienbetrieb', 'Familienbetrieb', 'Gemeinschaft', 'Users', 30),
  ('frauengefuehrt', 'Frauengeführt', 'Gemeinschaft', 'Venus', 40),
  ('ausbildungsbetrieb', 'Ausbildungsbetrieb', 'Gemeinschaft', 'GraduationCap', 50),
  ('barrierefrei', 'Barrierefrei', 'Zugang', 'Accessibility', 110),
  ('parkplaetze', 'Kostenlose Parkplätze', 'Zugang', 'SquareParking', 120),
  ('fahrrad', 'Fahrradstellplätze', 'Zugang', 'Bike', 130),
  ('oepnv', 'Gut mit Bus und Bahn erreichbar', 'Zugang', 'BusFront', 140),
  ('hunde', 'Hunde willkommen', 'Zugang', 'Dog', 150),
  ('bio', 'Bio-zertifiziert', 'Herstellung', 'Leaf', 210),
  ('vegan', 'Vegan', 'Herstellung', 'Sprout', 220),
  ('regionale-rohstoffe', 'Regionale Rohstoffe', 'Herstellung', 'MapPin', 230),
  ('plastikfrei', 'Plastikfrei verpackt', 'Herstellung', 'Package', 240),
  ('reparatur', 'Reparaturservice', 'Herstellung', 'Wrench', 250),
  ('werkstatt-zuschauen', 'Werkstatt zum Zuschauen', 'Im Laden', 'Eye', 310),
  ('kartenzahlung', 'Kartenzahlung', 'Im Laden', 'CreditCard', 320),
  ('kurse', 'Kurse und Workshops', 'Im Laden', 'Presentation', 330);

-- Postcode -> region. Unknown postcodes leave the region empty (admins assign in PROJ-6).
create table public.postal_code_regions (
  postal_code text primary key check (postal_code ~ '^\d{5}$'),
  region_id uuid not null references public.regions (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.postal_code_regions is
  'PROJ-5: Postcode -> region (only postcodes that belong clearly to one region). Read by the database; admins may read.';

create index postal_code_regions_region_idx on public.postal_code_regions (region_id);

alter table public.postal_code_regions enable row level security;
grant select on public.postal_code_regions to authenticated;
grant select, insert, update, delete on public.postal_code_regions to service_role;
create policy "Admins can read postcode regions" on public.postal_code_regions for select
  to authenticated using ((select private.is_admin()));

insert into public.postal_code_regions (postal_code, region_id)
select p, (select id from public.regions where slug = 'luebeck')
  from unnest(array['23552','23554','23556','23558','23560','23562','23564','23566','23568','23569','23570']) p;

insert into public.postal_code_regions (postal_code, region_id)
select p, (select id from public.regions where slug = 'ostholstein')
  from unnest(array[
    '23611','23617','23623','23626','23669','23683','23684','23689','23701','23714','23715','23717',
    '23730','23738','23743','23744','23746','23747','23749','23758','23769','23774','23775','23777','23779'
  ]) p;

-- 2) Applications -------------------------------------------------------------------

-- Opening hours: {"mo": {"open": true, "ranges": [{"from": "09:00", "to": "18:00"}]}, ...}
create or replace function private.opening_hours_valid(hours jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  d text;
  day jsonb;
  ranges jsonb;
  r jsonb;
  prev_to text;
  i integer;
begin
  if jsonb_typeof(hours) <> 'object' then return false; end if;
  if (select count(*) from jsonb_object_keys(hours)) <> 7 then return false; end if;
  foreach d in array array['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'] loop
    day := hours -> d;
    if day is null or jsonb_typeof(day) <> 'object' or jsonb_typeof(day -> 'open') <> 'boolean'
       or jsonb_typeof(day -> 'ranges') <> 'array' then
      return false;
    end if;
    ranges := day -> 'ranges';
    if not (day ->> 'open')::boolean then
      if jsonb_array_length(ranges) <> 0 then return false; end if;
      continue;
    end if;
    if jsonb_array_length(ranges) not between 1 and 2 then return false; end if;
    prev_to := null;
    for i in 0 .. jsonb_array_length(ranges) - 1 loop
      r := ranges -> i;
      if coalesce(r ->> 'from', '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
         or coalesce(r ->> 'to', '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
         or (r ->> 'from') >= (r ->> 'to')
         or (prev_to is not null and (r ->> 'from') < prev_to) then
        return false;
      end if;
      prev_to := r ->> 'to';
    end loop;
  end loop;
  return true;
end;
$$;

revoke all on function private.opening_hours_valid(jsonb) from public;

create table public.seller_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'entwurf'
    check (status in ('entwurf', 'in_pruefung', 'rueckfrage', 'freigegeben', 'abgelehnt', 'zurueckgezogen')),
  business_name text not null default '' check (char_length(business_name) <= 80),
  owner_first_name text not null default '' check (char_length(owner_first_name) <= 50),
  owner_last_name text not null default '' check (char_length(owner_last_name) <= 50),
  street text not null default '' check (char_length(street) <= 100),
  house_number text not null default '' check (char_length(house_number) <= 10),
  postal_code text not null default '' check (postal_code = '' or postal_code ~ '^\d{5}$'),
  city text not null default '' check (char_length(city) <= 60),
  region_id uuid references public.regions (id) on delete set null,
  phone text not null default '' check (phone = '' or phone ~ '^\+49[1-9]\d{4,13}$'),
  highlights text[] not null default '{}' check (cardinality(highlights) <= 40),
  opening_hours jsonb check (opening_hours is null or private.opening_hours_valid(opening_hours)),
  opening_hours_note text not null default '' check (char_length(opening_hours_note) <= 200),
  main_craft text not null default '',
  extra_crafts text[] not null default '{}' check (cardinality(extra_crafts) <= 2),
  other_craft text not null default '' check (char_length(other_craft) <= 80),
  story text not null default '' check (char_length(story) <= 2000),
  website text not null default ''
    check (website = '' or (website ~* '^https?://[^\s/]+\.[a-z]{2,}' and char_length(website) <= 300)),
  instagram text not null default '' check (instagram = '' or instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  confirmed_own_production boolean not null default false,
  confirmed_own_production_at timestamptz,
  accepted_terms boolean not null default false,
  accepted_terms_at timestamptz,
  terms_version text,
  visited_steps text[] not null default '{}' check (cardinality(visited_steps) <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,
  decided_at timestamptz,
  -- for PROJ-6
  review_question text check (review_question is null or char_length(review_question) <= 2000),
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) <= 2000),
  reviewed_by uuid references auth.users (id) on delete set null,
  -- old drafts (section 7)
  deletion_warned_at timestamptz
);

comment on table public.seller_applications is
  'PROJ-5: Seller applications. Applicant reads own rows and edits answers while entwurf/rueckfrage; status only via functions.';

-- At most one open application per account (closed: abgelehnt, zurueckgezogen).
create unique index seller_applications_one_open_idx on public.seller_applications (user_id)
  where status not in ('abgelehnt', 'zurueckgezogen');
create index seller_applications_user_idx on public.seller_applications (user_id, created_at desc);
create index seller_applications_status_idx on public.seller_applications (status, submitted_at);
create index seller_applications_region_idx on public.seller_applications (region_id);
create index seller_applications_reviewed_by_idx on public.seller_applications (reviewed_by);
create index seller_applications_drafts_idx on public.seller_applications (updated_at) where status = 'entwurf';

create or replace function private.seller_application_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Lists: only active entries from the fixed lists.
  if new.highlights is distinct from coalesce(case when tg_op = 'UPDATE' then old.highlights end, '{}') then
    if exists (select 1 from unnest(new.highlights) h
                where not exists (select 1 from public.highlights x where x.slug = h and x.is_active)) then
      raise exception 'invalid_highlight' using errcode = '23514';
    end if;
    new.highlights := array(select distinct h from unnest(new.highlights) h order by h);
  end if;
  if new.main_craft <> '' and not exists (select 1 from public.crafts c where c.slug = new.main_craft and c.is_active) then
    raise exception 'invalid_craft' using errcode = '23514';
  end if;
  if exists (select 1 from unnest(new.extra_crafts) e
              where e = new.main_craft or not exists (select 1 from public.crafts c where c.slug = e and c.is_active))
     or cardinality(new.extra_crafts) <> (select count(distinct e) from unnest(new.extra_crafts) e) then
    raise exception 'invalid_craft' using errcode = '23514';
  end if;

  -- Region from the postcode (no notice to the applicant; admins see it in PROJ-6).
  if tg_op = 'INSERT' or new.postal_code is distinct from old.postal_code then
    new.region_id := (select r.region_id from public.postal_code_regions r where r.postal_code = new.postal_code);
  end if;

  -- Confirmations: the database records when they were given.
  if new.confirmed_own_production and (tg_op = 'INSERT' or not old.confirmed_own_production) then
    new.confirmed_own_production_at := now();
  elsif not new.confirmed_own_production then
    new.confirmed_own_production_at := null;
  end if;
  if new.accepted_terms and (tg_op = 'INSERT' or not old.accepted_terms) then
    new.accepted_terms_at := now();
    new.terms_version := 'entwurf-2026-12';
  elsif not new.accepted_terms then
    new.accepted_terms_at := null;
    new.terms_version := null;
  end if;

  if tg_op = 'UPDATE' then
    -- The draft job marks warnings without counting them as a change by the applicant.
    if coalesce(current_setting('lokaly.keep_updated_at', true), '') = 'on' then
      new.updated_at := old.updated_at;
    else
      new.updated_at := now();
      new.deletion_warned_at := null;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.seller_application_before_write() from public;

create trigger seller_applications_before_write
  before insert or update on public.seller_applications
  for each row execute function private.seller_application_before_write();

alter table public.seller_applications enable row level security;

grant select on public.seller_applications to authenticated;
grant update (
  business_name, owner_first_name, owner_last_name, street, house_number, postal_code, city, phone,
  highlights, opening_hours, opening_hours_note, main_craft, extra_crafts, other_craft, story,
  website, instagram, confirmed_own_production, accepted_terms, visited_steps
) on public.seller_applications to authenticated;
grant select, insert, update, delete on public.seller_applications to service_role;

create policy "Applicants read their own applications, admins read all"
  on public.seller_applications for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Applicants change their application while it is editable"
  on public.seller_applications for update
  to authenticated
  using (user_id = (select auth.uid()) and status in ('entwurf', 'rueckfrage'))
  with check (user_id = (select auth.uid()) and status in ('entwurf', 'rueckfrage'));

-- 3) Files --------------------------------------------------------------------------

create table public.seller_application_files (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.seller_applications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('foto', 'nachweis')),
  -- flat in the account folder: <user id>/<file name>
  storage_path text not null
    check (storage_path ~ ('^' || user_id::text || '/[A-Za-z0-9._-]{1,150}$')),
  file_name text not null check (char_length(file_name) between 1 and 200),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'application/pdf')),
  created_at timestamptz not null default now(),
  unique (application_id, storage_path),
  check (kind = 'nachweis' or mime_type <> 'application/pdf')
);

comment on table public.seller_application_files is
  'PROJ-5: Photos and trade registration of an application (files in trade-documents/<user id>/).';

create index seller_application_files_app_idx on public.seller_application_files (application_id, kind);
create index seller_application_files_user_idx on public.seller_application_files (user_id);
create index seller_application_files_path_idx on public.seller_application_files (storage_path);

create or replace function private.seller_application_file_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Lock the application so two uploads at once cannot exceed the limit.
  perform 1 from public.seller_applications a where a.id = new.application_id for update;
  if (select count(*) from public.seller_application_files f
       where f.application_id = new.application_id and f.kind = new.kind) >= 3 then
    raise exception 'too_many_files' using errcode = '23514';
  end if;
  if not exists (select 1 from storage.objects o
                  where o.bucket_id = 'trade-documents' and o.name = new.storage_path) then
    raise exception 'file_not_uploaded' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke all on function private.seller_application_file_before_insert() from public;

create trigger seller_application_files_before_insert
  before insert on public.seller_application_files
  for each row execute function private.seller_application_file_before_insert();

alter table public.seller_application_files enable row level security;

grant select on public.seller_application_files to authenticated;
grant insert (application_id, user_id, kind, storage_path, file_name, size_bytes, mime_type)
  on public.seller_application_files to authenticated;
grant select, insert, update, delete on public.seller_application_files to service_role;

create policy "Applicants read their own files, admins read all"
  on public.seller_application_files for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Applicants add files while their application is editable"
  on public.seller_application_files for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.seller_applications a
       where a.id = application_id
         and a.user_id = (select auth.uid())
         and a.status in ('entwurf', 'rueckfrage')
    )
  );

-- 4) Storage: upload into the own folder while an application is editable ------------

create policy "Applicants upload application files into their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'trade-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1
    and exists (
      select 1 from public.seller_applications a
       where a.user_id = (select auth.uid())
         and a.status in ('entwurf', 'rueckfrage')
    )
  );

-- 5) Functions ----------------------------------------------------------------------

-- Plans files for deletion by the nightly cleanup job (earliest date wins).
create or replace function private.schedule_trade_files(p_owner uuid, p_paths text[], p_reason text, p_after timestamptz)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.trade_document_retention (owner_id, storage_path, reason, delete_after)
  select p_owner, p, p_reason, p_after from unnest(p_paths) p
  on conflict (storage_path) do update
    set reason = case when excluded.delete_after < public.trade_document_retention.delete_after
                      then excluded.reason else public.trade_document_retention.reason end,
        delete_after = least(public.trade_document_retention.delete_after, excluded.delete_after);
$$;

revoke all on function private.schedule_trade_files(uuid, text[], text, timestamptz) from public;

-- Required steps that are still missing (same rules as shared/seller-application).
create or replace function private.seller_application_missing(a public.seller_applications)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select array_remove(array[
    case when char_length(btrim(a.business_name)) not between 2 and 80 then 'name' end,
    case when btrim(a.owner_first_name) = '' or btrim(a.owner_last_name) = '' then 'inhaber' end,
    case when btrim(a.street) = '' or btrim(a.city) = '' or a.postal_code !~ '^\d{5}$'
           or a.house_number !~ '^\d+\s?[a-zA-Z]?(\s?[-/]\s?\d+\s?[a-zA-Z]?)?$' then 'adresse' end,
    case when a.phone = '' then 'telefon' end,
    case when a.main_craft = ''
           or ((a.main_craft = 'sonstiges' or 'sonstiges' = any (a.extra_crafts)) and btrim(a.other_craft) = '')
         then 'gewerk' end,
    case when char_length(btrim(a.story)) not between 150 and 2000 then 'herstellung' end,
    case when (select count(*) from public.seller_application_files f where f.application_id = a.id and f.kind = 'foto')
              not between 1 and 3 then 'fotos' end,
    case when (select count(*) from public.seller_application_files f where f.application_id = a.id and f.kind = 'nachweis')
              not between 1 and 3 then 'nachweis' end,
    case when not (a.confirmed_own_production and a.accepted_terms) then 'bestaetigungen' end
  ], null);
$$;

revoke all on function private.seller_application_missing(public.seller_applications) from public;

-- Mail into the outbox (section 6), recipient = the account's address.
create or replace function private.enqueue_email(p_user uuid, p_template text, p_payload jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.email_outbox (user_id, recipient, template, payload)
  select u.id, u.email, p_template, coalesce(p_payload, '{}'::jsonb)
    from auth.users u
   where u.id = p_user and u.email is not null;
end;
$$;

revoke all on function private.enqueue_email(uuid, text, jsonb) from public;

create or replace function private.require_user()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return v_uid;
end;
$$;

revoke all on function private.require_user() from public;

-- Starts a draft or returns the open application.
create or replace function public.start_seller_application()
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_row public.seller_applications;
begin
  select * into v_row from public.seller_applications
   where user_id = v_uid and status not in ('abgelehnt', 'zurueckgezogen');
  if found then return v_row; end if;

  if exists (select 1 from auth.users u
              where u.id = v_uid
                and jsonb_typeof(u.raw_app_meta_data -> 'roles') = 'array'
                and (u.raw_app_meta_data -> 'roles') ? 'merchant') then
    raise exception 'already_merchant' using errcode = 'P0001';
  end if;

  begin
    insert into public.seller_applications (user_id) values (v_uid) returning * into v_row;
  exception when unique_violation then
    -- Started on another device at the same moment.
    select * into v_row from public.seller_applications
     where user_id = v_uid and status not in ('abgelehnt', 'zurueckgezogen');
  end;
  return v_row;
end;
$$;

-- Checks completeness, sets "In Prüfung" and queues the confirmation mail.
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

  perform private.enqueue_email(v_uid, 'antrag_eingegangen',
    jsonb_build_object('first_name', v_row.owner_first_name, 'business_name', v_row.business_name));
  return v_row;
end;
$$;

-- "In Prüfung" -> "Zurückgezogen"; files are deleted after 30 days unless a new application takes them over.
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
  return v_row;
end;
$$;

-- Deletes a draft with its answers; its own files are deleted by the nightly job.
create or replace function private.discard_application(p_app uuid, p_owner uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Files still referenced by an earlier application keep that application's schedule.
  perform private.schedule_trade_files(p_owner,
    array(select f.storage_path from public.seller_application_files f
           where f.application_id = p_app
             and not exists (select 1 from public.seller_application_files o
                              where o.storage_path = f.storage_path and o.application_id <> p_app)),
    'discarded', now());
  delete from public.seller_applications where id = p_app;
end;
$$;

revoke all on function private.discard_application(uuid, uuid) from public;

create or replace function public.discard_seller_application()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_id uuid;
begin
  select id into v_id from public.seller_applications
   where user_id = v_uid and status = 'entwurf'
   for update;
  if not found then raise exception 'not_discardable' using errcode = 'P0001'; end if;
  perform private.discard_application(v_id, v_uid);
end;
$$;

-- New draft after a rejection or withdrawal, with the previous answers and files.
create or replace function public.restart_seller_application()
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_last public.seller_applications;
  v_row public.seller_applications;
begin
  if exists (select 1 from public.seller_applications
              where user_id = v_uid and status not in ('abgelehnt', 'zurueckgezogen')) then
    raise exception 'already_open' using errcode = 'P0001';
  end if;
  select * into v_last from public.seller_applications
   where user_id = v_uid order by created_at desc limit 1;
  if not found then raise exception 'nothing_to_restart' using errcode = 'P0001'; end if;

  insert into public.seller_applications (
    user_id, business_name, owner_first_name, owner_last_name, street, house_number, postal_code, city,
    phone, highlights, opening_hours, opening_hours_note, main_craft, extra_crafts, other_craft, story,
    website, instagram, visited_steps
  ) values (
    v_uid, v_last.business_name, v_last.owner_first_name, v_last.owner_last_name, v_last.street,
    v_last.house_number, v_last.postal_code, v_last.city, v_last.phone,
    -- inactive list entries are dropped
    array(select h from unnest(v_last.highlights) h where exists (select 1 from public.highlights x where x.slug = h and x.is_active)),
    v_last.opening_hours, v_last.opening_hours_note,
    case when exists (select 1 from public.crafts c where c.slug = v_last.main_craft and c.is_active) then v_last.main_craft else '' end,
    array(select e from unnest(v_last.extra_crafts) e where exists (select 1 from public.crafts c where c.slug = e and c.is_active)),
    v_last.other_craft, v_last.story, v_last.website, v_last.instagram, v_last.visited_steps
  ) returning * into v_row;

  insert into public.seller_application_files (application_id, user_id, kind, storage_path, file_name, size_bytes, mime_type)
  select v_row.id, f.user_id, f.kind, f.storage_path, f.file_name, f.size_bytes, f.mime_type
    from public.seller_application_files f
   where f.application_id = v_last.id
     and exists (select 1 from storage.objects o where o.bucket_id = 'trade-documents' and o.name = f.storage_path);

  return v_row;
end;
$$;

-- Removes a file from the editable application; the file itself goes in the nightly job.
create or replace function public.remove_seller_application_file(p_file_id uuid)
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_file public.seller_application_files;
  v_row public.seller_applications;
begin
  select f.* into v_file from public.seller_application_files f
    join public.seller_applications a on a.id = f.application_id
   where f.id = p_file_id and f.user_id = v_uid and a.status in ('entwurf', 'rueckfrage')
   for update of a;
  if not found then raise exception 'not_editable' using errcode = 'P0001'; end if;

  delete from public.seller_application_files where id = v_file.id;
  if not exists (select 1 from public.seller_application_files o where o.storage_path = v_file.storage_path) then
    perform private.schedule_trade_files(v_uid, array[v_file.storage_path], 'discarded', now());
  end if;

  update public.seller_applications set updated_at = now() where id = v_file.application_id
   returning * into v_row;
  return v_row;
end;
$$;

revoke all on function public.start_seller_application() from public, anon;
revoke all on function public.submit_seller_application() from public, anon;
revoke all on function public.withdraw_seller_application() from public, anon;
revoke all on function public.discard_seller_application() from public, anon;
revoke all on function public.restart_seller_application() from public, anon;
revoke all on function public.remove_seller_application_file(uuid) from public, anon;
grant execute on function public.start_seller_application() to authenticated;
grant execute on function public.submit_seller_application() to authenticated;
grant execute on function public.withdraw_seller_application() to authenticated;
grant execute on function public.discard_seller_application() to authenticated;
grant execute on function public.restart_seller_application() to authenticated;
grant execute on function public.remove_seller_application_file(uuid) to authenticated;

-- 6) E-mail outbox ------------------------------------------------------------------

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  recipient text not null check (char_length(recipient) between 3 and 320 and position('@' in recipient) > 1),
  template text not null check (template in ('antrag_eingegangen', 'entwurf_wird_geloescht')),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'wartet'
    check (status in ('wartet', 'versendet', 'fehlgeschlagen', 'nicht_versendet_test')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  last_error text,
  provider_message_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

comment on table public.email_outbox is
  'PROJ-5: Mails waiting to be sent (Edge Function send-emails via Brevo). Server only; admins read.';

create index email_outbox_due_idx on public.email_outbox (next_attempt_at) where status = 'wartet';
create index email_outbox_user_idx on public.email_outbox (user_id);
create index email_outbox_created_idx on public.email_outbox (created_at);

alter table public.email_outbox enable row level security;
grant select on public.email_outbox to authenticated;
grant select, insert, update, delete on public.email_outbox to service_role;
create policy "Admins can read the e-mail outbox" on public.email_outbox for select
  to authenticated using ((select private.is_admin()));

-- Hands out due mails to the sender; each claim counts as an attempt (retry with pause).
create or replace function public.claim_outbox_emails(p_limit integer default 20)
returns setof public.email_outbox
language sql
security definer
set search_path = ''
as $$
  update public.email_outbox o
     set attempts = o.attempts + 1,
         next_attempt_at = now() + make_interval(mins => least(60, 5 * (o.attempts + 1)))
   where o.id in (
     select id from public.email_outbox
      where status = 'wartet' and next_attempt_at <= now()
      order by next_attempt_at
      limit greatest(1, least(p_limit, 100))
      for update skip locked
   )
  returning o.*;
$$;

revoke all on function public.claim_outbox_emails(integer) from public, anon, authenticated;
grant execute on function public.claim_outbox_emails(integer) to service_role;

create or replace function public.email_environment()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select private.app_environment();
$$;

revoke all on function public.email_environment() from public, anon, authenticated;
grant execute on function public.email_environment() to service_role;

select cron.schedule(
  'send-emails-every-minute',
  '* * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/send-emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cleanup-token', (select decrypted_secret from vault.decrypted_secrets where name = 'cleanup_cron_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  )
  where exists (select 1 from public.email_outbox where status = 'wartet' and next_attempt_at <= now());
  $$
);

-- 7) Daily job: old drafts and old outbox entries --------------------------------------

create or replace function private.cleanup_seller_applications()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
begin
  -- Warn 14 days before deletion (drafts unchanged for 6 months are deleted).
  perform set_config('lokaly.keep_updated_at', 'on', true);
  for v in
    select a.id, a.user_id, a.business_name, a.updated_at from public.seller_applications a
     where a.status = 'entwurf' and a.deletion_warned_at is null
       and a.updated_at < now() - interval '6 months' + interval '14 days'
  loop
    perform private.enqueue_email(v.user_id, 'entwurf_wird_geloescht',
      jsonb_build_object('business_name', v.business_name,
                         'delete_on', to_char(greatest(v.updated_at + interval '6 months', now() + interval '14 days'), 'YYYY-MM-DD')));
    update public.seller_applications set deletion_warned_at = now() where id = v.id;
  end loop;
  perform set_config('lokaly.keep_updated_at', 'off', true);

  for v in
    select a.id, a.user_id from public.seller_applications a
     where a.status = 'entwurf'
       and a.updated_at < now() - interval '6 months'
       and a.deletion_warned_at < now() - interval '14 days'
  loop
    perform private.discard_application(v.id, v.user_id);
  end loop;

  -- Outbox: keep finished mails 90 days for questions, then remove them.
  delete from public.email_outbox
   where status <> 'wartet' and created_at < now() - interval '90 days';
end;
$$;

revoke all on function private.cleanup_seller_applications() from public;

select cron.schedule('cleanup-seller-applications-daily', '15 3 * * *', $$select private.cleanup_seller_applications();$$);
