-- PROJ-7: Ladenseite bearbeiten (shop editor).
-- Approved by the founder on 2026-12-15: new tables with read rules (owner with active
-- access, admins), new private bucket shop-media with folder rules, and the removal of
-- the public read rule on shops (BUG-3 of PROJ-6; public pages use public_shop instead).
--
-- 1) Shops: fixed address (slug), publication dates, public contact, admin hint
-- 2) Helpers (own shop, Berlin date, slug, history, storage checks)
-- 3) Shop pictures (shop_images) and special days (shop_special_days)
-- 4) Storage: private bucket shop-media, <user id>/<uuid>.<jpg|png|webp>
-- 5) Editor functions: state, sections, pictures, special days, publish/offline
-- 6) Public read functions (published and active shops only, public fields only)
-- 7) Admin: name/address hint in list and detail; cleanup helper for unused files
-- 8) PART 2 (SQL editor): history kinds, BUG-3, functions that delete rows
--
-- Applied in two parts like PROJ-5/6: sections 1–7 via the Supabase tool, section 8 by
-- the founder in the SQL editor. The file is the complete, authoritative version.
-- All changes go through security-definer functions; the tables have no write grants.

-- 1) Shops ------------------------------------------------------------------------------

alter table public.shops
  add column if not exists slug text unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  add column if not exists published_since timestamptz,
  add column if not exists first_published_at timestamptz,
  add column if not exists public_phone text not null default ''
    check (public_phone = '' or public_phone ~ '^\+49[1-9]\d{4,13}$'),
  add column if not exists show_phone boolean not null default false,
  add column if not exists public_email text not null default ''
    check (public_email = '' or (char_length(public_email) <= 254 and public_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$')),
  add column if not exists show_email boolean not null default false,
  add column if not exists name_address_changed_at timestamptz,
  add column if not exists images_initialized_at timestamptz;

alter table public.shops add constraint shops_story_length check (char_length(story) <= 3000);
alter table public.shops add constraint shops_show_phone_needs_number check (not show_phone or public_phone <> '');
alter table public.shops add constraint shops_show_email_needs_address check (not show_email or public_email <> '');
alter table public.shops add constraint shops_published_has_slug
  check (visibility <> 'veroeffentlicht' or (slug is not null and published_since is not null));

comment on column public.shops.slug is 'PROJ-7: Fixed address of the public page (lokaly.de/laden/<slug>), given at the first publication.';
comment on column public.shops.phone is 'Phone from the application: for LOKALY only, never public (public_phone is the public one).';
comment on column public.shops.images_initialized_at is 'PROJ-7: When the application photos were copied into shop-media (once).';

-- 2) Helpers ------------------------------------------------------------------------------

create or replace function private.berlin_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Europe/Berlin')::date;
$$;

revoke all on function private.berlin_today() from public;

-- The caller's shop, locked for the change. Locked access: 'gesperrt' (PROJ-6 rule).
create or replace function private.own_shop_for_update()
returns public.shops
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_shop public.shops;
begin
  select * into v_shop from public.shops where owner_id = v_uid for update;
  if not found then raise exception 'no_shop' using errcode = 'P0001'; end if;
  if v_shop.access <> 'aktiv' then raise exception 'gesperrt' using errcode = 'P0001'; end if;
  return v_shop;
end;
$$;

revoke all on function private.own_shop_for_update() from public;

-- "Töpferei Holm & Söhne" -> "toepferei-holm-soehne" (same as shared/shop-editor slugify).
create or replace function private.shop_slugify(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(left(btrim(regexp_replace(
           translate(replace(replace(replace(replace(lower(coalesce(p_text, '')), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss'),
                     'àáâãåèéêëìíîïòóôõøùúûýÿçñ', 'aaaaaeeeeiiiiooooouuuyycn'),
           '[^a-z0-9]+', '-', 'g'), '-'), 60), '-');
$$;

revoke all on function private.shop_slugify(text) from public;

-- Values of one editor section, in the shape the devices send as "state when opened".
create or replace function private.shop_section_values(s public.shops, p_section text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select case p_section
    when 'name' then jsonb_build_object('name', s.name)
    when 'adresse' then jsonb_build_object('street', s.street, 'houseNumber', s.house_number, 'postalCode', s.postal_code, 'city', s.city)
    when 'geschichte' then jsonb_build_object('story', s.story)
    when 'gewerk' then jsonb_build_object('mainCraft', s.main_craft, 'extraCrafts', to_jsonb(s.extra_crafts), 'otherCraft', s.other_craft)
    when 'highlights' then jsonb_build_object('highlights', to_jsonb(s.highlights))
    when 'oeffnungszeiten' then jsonb_build_object('openingHours', s.opening_hours, 'openingHoursNote', s.opening_hours_note)
    when 'kontakt' then jsonb_build_object('publicPhone', s.public_phone, 'showPhone', s.show_phone,
                                           'publicEmail', s.public_email, 'showEmail', s.show_email)
  end;
$$;

revoke all on function private.shop_section_values(public.shops, text) from public;

-- History entry of the seller (PROJ-6 Verlauf), written as the seller (no admin fields).
create or replace function private.add_shop_event(p_shop public.shops, p_kind text, p_text text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.seller_applications;
begin
  if p_shop.application_id is null then return; end if;
  select * into v_app from public.seller_applications where id = p_shop.application_id;
  if not found then return; end if;
  perform private.add_review_event(v_app, p_kind, left(p_text, 2000), null, null, false);
end;
$$;

revoke all on function private.add_shop_event(public.shops, text, text) from public;

-- An uploaded file in the owner's shop-media folder: size and type from the storage
-- record (not from the device). Raises 'invalid_file' if missing or of the wrong kind.
create or replace function private.shop_media_object(p_owner uuid, p_path text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_size bigint;
  v_mime text;
  v_expected text := (case substring(coalesce(p_path, '') from '\.([a-z]+)$')
                        when 'jpg' then 'image/jpeg' when 'png' then 'image/png' when 'webp' then 'image/webp' end);
begin
  if coalesce(p_path, '') !~ ('^' || p_owner::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    raise exception 'invalid_file' using errcode = 'P0001';
  end if;
  select (o.metadata ->> 'size')::bigint, o.metadata ->> 'mimetype' into v_size, v_mime
    from storage.objects o where o.bucket_id = 'shop-media' and o.name = p_path;
  if not found or v_size is null or v_size not between 1 and 10485760
     or v_mime is distinct from v_expected then
    raise exception 'invalid_file' using errcode = 'P0001';
  end if;
  return jsonb_build_object('size', v_size, 'mime', v_mime);
end;
$$;

revoke all on function private.shop_media_object(uuid, text) from public;

-- Times of a special day: closed = none, otherwise 1–2 ranges in order (like opening hours).
create or replace function private.special_ranges_valid(p_closed boolean, p_ranges jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  r jsonb;
  prev_to text;
  i integer;
begin
  if p_ranges is null or jsonb_typeof(p_ranges) <> 'array' then return false; end if;
  if p_closed then return jsonb_array_length(p_ranges) = 0; end if;
  if jsonb_array_length(p_ranges) not between 1 and 2 then return false; end if;
  for i in 0 .. jsonb_array_length(p_ranges) - 1 loop
    r := p_ranges -> i;
    if jsonb_typeof(r) <> 'object'
       or coalesce(r ->> 'from', '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
       or coalesce(r ->> 'to', '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
       or (r ->> 'from') >= (r ->> 'to')
       or (prev_to is not null and (r ->> 'from') < prev_to) then
      return false;
    end if;
    prev_to := r ->> 'to';
  end loop;
  return true;
end;
$$;

revoke all on function private.special_ranges_valid(boolean, jsonb) from public;
-- Used by a check of shop_special_days: everyone who writes the table needs it.
grant execute on function private.special_ranges_valid(boolean, jsonb) to service_role;

-- 3) Shop pictures and special days ---------------------------------------------------------

create table public.shop_images (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('galerie', 'portraet', 'logo')),
  storage_path text not null unique check (storage_path ~ ('^' || owner_id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')),
  position integer not null default 0 check (position between 0 and 9),
  is_cover boolean not null default false check (not is_cover or kind = 'galerie'),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz not null default now(),
  check (kind <> 'logo' or size_bytes <= 5242880)
);

comment on table public.shop_images is
  'PROJ-7: Pictures of a shop (gallery up to 10 with one cover, one portrait, one logo). Files in shop-media. Owner with active access and admins read; changed only by the shop_* functions.';

create unique index shop_images_one_cover_idx on public.shop_images (shop_id) where is_cover;
create unique index shop_images_one_single_idx on public.shop_images (shop_id, kind) where kind in ('portraet', 'logo');
create index shop_images_shop_idx on public.shop_images (shop_id, kind, position);
create index shop_images_owner_idx on public.shop_images (owner_id);

alter table public.shop_images enable row level security;
grant select on public.shop_images to authenticated;
grant select, insert, update, delete on public.shop_images to service_role;
create policy "Owners read pictures of their active shop, admins read all"
  on public.shop_images for select
  to authenticated
  using ((owner_id = (select auth.uid()) and (select private.is_active_merchant())) or (select private.is_admin()));

create table public.shop_special_days (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  kind text not null check (kind in ('tag', 'urlaub')),
  date_from date not null,
  date_to date not null,
  closed boolean not null,
  ranges jsonb not null default '[]'::jsonb,
  note text not null default '' check (char_length(note) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (date_to >= date_from),
  check (kind = 'urlaub' or date_to = date_from),
  check (kind = 'tag' or closed),
  check (private.special_ranges_valid(closed, ranges))
);

comment on table public.shop_special_days is
  'PROJ-7: Special opening days and holidays of a shop. Past entries are hidden. Owner with active access and admins read; changed only by the shop_* functions.';

create index shop_special_days_shop_idx on public.shop_special_days (shop_id, date_to);

create trigger shop_special_days_set_updated_at
  before update on public.shop_special_days
  for each row execute function private.set_updated_at();

alter table public.shop_special_days enable row level security;
grant select on public.shop_special_days to authenticated;
grant select, insert, update, delete on public.shop_special_days to service_role;
create policy "Owners read special days of their active shop, admins read all"
  on public.shop_special_days for select
  to authenticated
  using (
    exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid()) and s.access = 'aktiv')
    or (select private.is_admin())
  );

-- 4) Storage --------------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop-media', 'shop-media', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- A file still used by a shop picture (deleting it would break the picture).
create or replace function private.shop_media_in_use(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.shop_images i where i.storage_path = p_name);
$$;

revoke all on function private.shop_media_in_use(text) from public;
grant execute on function private.shop_media_in_use(text) to authenticated;

create policy "Active merchants upload shop pictures into their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1
    and (select private.is_active_merchant())
  );

create policy "Owners read their own shop pictures, admins read all"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'shop-media'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
  );

create policy "Owners delete their unused shop pictures"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not private.shop_media_in_use(name)
  );

-- 5) Editor functions -------------------------------------------------------------------------

-- Everything the editor shows. null = no shop; locked access raises 'gesperrt'.
-- pending_photos: application photos still to be copied into shop-media (first open).
create or replace function public.shop_editor_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_shop public.shops;
  v_today date := private.berlin_today();
begin
  select * into v_shop from public.shops where owner_id = v_uid;
  if not found then return null; end if;
  if v_shop.access <> 'aktiv' then raise exception 'gesperrt' using errcode = 'P0001'; end if;

  return jsonb_build_object(
    'shop', jsonb_build_object(
      'id', v_shop.id, 'name', v_shop.name, 'street', v_shop.street, 'house_number', v_shop.house_number,
      'postal_code', v_shop.postal_code, 'city', v_shop.city,
      'region', (select r.slug from public.regions r where r.id = v_shop.region_id),
      'story', v_shop.story, 'main_craft', v_shop.main_craft, 'extra_crafts', to_jsonb(v_shop.extra_crafts),
      'other_craft', v_shop.other_craft, 'highlights', to_jsonb(v_shop.highlights),
      'opening_hours', v_shop.opening_hours, 'opening_hours_note', v_shop.opening_hours_note,
      'public_phone', v_shop.public_phone, 'show_phone', v_shop.show_phone,
      'public_email', v_shop.public_email, 'show_email', v_shop.show_email,
      'visibility', v_shop.visibility, 'published_since', v_shop.published_since, 'slug', v_shop.slug),
    'images', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'kind', i.kind, 'storage_path', i.storage_path,
                                                            'position', i.position, 'is_cover', i.is_cover)
                                         order by i.kind, i.position)
                          from public.shop_images i where i.shop_id = v_shop.id), '[]'::jsonb),
    'special_days', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'kind', d.kind, 'from', d.date_from, 'to', d.date_to,
                                                                  'closed', d.closed, 'ranges', d.ranges, 'note', d.note)
                                               order by d.date_from, d.date_to)
                                from public.shop_special_days d where d.shop_id = v_shop.id and d.date_to >= v_today), '[]'::jsonb),
    'pending_photos', case when v_shop.images_initialized_at is null then to_jsonb(v_shop.photo_paths) end,
    'today', v_today
  );
end;
$$;

-- First open: registers the copied application photos as gallery (first = cover) and
-- suggests the application phone as public number (switch off). Only once; false if done.
-- p_items: [{"source": "<application photo path>", "path": "<uid>/<uuid>.jpg"}, ...]
create or replace function public.shop_init_images(p_items jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_item jsonb;
  v_file jsonb;
  v_n integer := 0;
begin
  if v_shop.images_initialized_at is not null then return false; end if;
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 10 then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  for v_item in select value from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    if not coalesce((v_item ->> 'source') = any (v_shop.photo_paths), false) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_file := private.shop_media_object(v_shop.owner_id, v_item ->> 'path');
    insert into public.shop_images (shop_id, owner_id, kind, storage_path, position, is_cover, size_bytes, mime_type)
    values (v_shop.id, v_shop.owner_id, 'galerie', v_item ->> 'path', v_n, v_n = 0, (v_file ->> 'size')::integer, v_file ->> 'mime');
    v_n := v_n + 1;
  end loop;
  update public.shops
     set images_initialized_at = now(),
         public_phone = case when public_phone = '' and phone ~ '^\+49[1-9]\d{4,13}$' then phone else public_phone end
   where id = v_shop.id;
  return true;
end;
$$;

-- Saves one form section. p_before: the section's values when the device opened it;
-- if they changed in between (other device), 'conflict' unless p_force.
create or replace function public.shop_save_section(p_section text, p_values jsonb, p_before jsonb, p_force boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v jsonb := coalesce(p_values, '{}'::jsonb);
  v_text text;
  v_street text;
  v_house text;
  v_postal text;
  v_city text;
  v_old_addr text;
  v_new_addr text;
  v_main text;
  v_extra text[];
  v_other text;
  v_list text[];
  v_hours jsonb;
  v_phone text;
  v_email text;
  v_show_phone boolean;
  v_show_email boolean;
begin
  if p_section is null or p_section not in ('name', 'adresse', 'geschichte', 'gewerk', 'highlights', 'oeffnungszeiten', 'kontakt')
     or jsonb_typeof(v) <> 'object' then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  if not coalesce(p_force, false) and private.shop_section_values(v_shop, p_section) is distinct from p_before then
    raise exception 'conflict' using errcode = 'P0001';
  end if;

  case p_section
  when 'name' then
    v_text := btrim(coalesce(v ->> 'name', ''));
    if char_length(v_text) not between 2 and 80 then raise exception 'invalid' using errcode = 'P0001'; end if;
    if v_text <> v_shop.name then
      update public.shops set name = v_text, name_address_changed_at = now() where id = v_shop.id;
      perform private.add_shop_event(v_shop, 'laden_name_geaendert', v_shop.name || ' → ' || v_text);
    end if;

  when 'adresse' then
    v_street := btrim(coalesce(v ->> 'street', ''));
    v_house := btrim(coalesce(v ->> 'houseNumber', ''));
    v_postal := btrim(coalesce(v ->> 'postalCode', ''));
    v_city := btrim(coalesce(v ->> 'city', ''));
    if char_length(v_street) not between 1 and 100
       or char_length(v_house) not between 1 and 10 or v_house !~ '^\d+\s?[a-zA-Z]?(\s?[-/]\s?\d+\s?[a-zA-Z]?)?$'
       or v_postal !~ '^\d{5}$' or char_length(v_city) not between 1 and 60 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_old_addr := v_shop.street || ' ' || v_shop.house_number || ', ' || v_shop.postal_code || ' ' || v_shop.city;
    v_new_addr := v_street || ' ' || v_house || ', ' || v_postal || ' ' || v_city;
    if v_new_addr <> v_old_addr then
      update public.shops
         set street = v_street, house_number = v_house, postal_code = v_postal, city = v_city,
             region_id = (select r.region_id from public.postal_code_regions r where r.postal_code = v_postal),
             name_address_changed_at = now()
       where id = v_shop.id;
      perform private.add_shop_event(v_shop, 'laden_adresse_geaendert', v_old_addr || ' → ' || v_new_addr);
    end if;

  when 'geschichte' then
    v_text := btrim(coalesce(v ->> 'story', ''));
    if char_length(v_text) not between 150 and 3000 then raise exception 'invalid' using errcode = 'P0001'; end if;
    update public.shops set story = v_text where id = v_shop.id;

  when 'gewerk' then
    v_main := coalesce(v ->> 'mainCraft', '');
    v_other := btrim(coalesce(v ->> 'otherCraft', ''));
    if jsonb_typeof(v -> 'extraCrafts') is distinct from 'array' then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_extra := array(select jsonb_array_elements_text(v -> 'extraCrafts'));
    if not exists (select 1 from public.crafts c where c.slug = v_main and c.is_active)
       or cardinality(v_extra) > 2
       or cardinality(v_extra) <> (select count(distinct e) from unnest(v_extra) e)
       or exists (select 1 from unnest(v_extra) e
                   where e = v_main or not exists (select 1 from public.crafts c where c.slug = e and c.is_active))
       or char_length(v_other) > 80
       or ((v_main = 'sonstiges' or 'sonstiges' = any (v_extra)) and v_other = '') then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set main_craft = v_main, extra_crafts = v_extra, other_craft = v_other where id = v_shop.id;

  when 'highlights' then
    if jsonb_typeof(v -> 'highlights') is distinct from 'array' then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_list := array(select distinct h from jsonb_array_elements_text(v -> 'highlights') h order by h);
    if cardinality(v_list) > 40
       or exists (select 1 from unnest(v_list) h where not exists (select 1 from public.highlights x where x.slug = h and x.is_active)) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set highlights = v_list where id = v_shop.id;

  when 'oeffnungszeiten' then
    v_hours := v -> 'openingHours';
    if v_hours = 'null'::jsonb then v_hours := null; end if;
    v_text := btrim(coalesce(v ->> 'openingHoursNote', ''));
    if (v_hours is not null and not private.opening_hours_valid(v_hours)) or char_length(v_text) > 200 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set opening_hours = v_hours, opening_hours_note = v_text where id = v_shop.id;

  when 'kontakt' then
    v_phone := btrim(coalesce(v ->> 'publicPhone', ''));
    v_email := lower(btrim(coalesce(v ->> 'publicEmail', '')));
    if jsonb_typeof(v -> 'showPhone') is distinct from 'boolean' or jsonb_typeof(v -> 'showEmail') is distinct from 'boolean' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_show_phone := (v ->> 'showPhone')::boolean;
    v_show_email := (v ->> 'showEmail')::boolean;
    if (v_phone <> '' and v_phone !~ '^\+49[1-9]\d{4,13}$')
       or (v_email <> '' and (char_length(v_email) > 254 or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'))
       or (v_show_phone and v_phone = '') or (v_show_email and v_email = '') then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set public_phone = v_phone, show_phone = v_show_phone, public_email = v_email, show_email = v_show_email
     where id = v_shop.id;
  end case;
end;
$$;

-- Registers an uploaded picture. Gallery: up to 10, the first becomes the cover.
-- Portrait/logo: replaces the existing one (new id, so cached public copies expire).
-- Returns {"id": ..., "removed": "<old path>" | null}; the caller deletes the old file.
create or replace function public.shop_add_image(p_kind text, p_path text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_file jsonb;
  v_count integer;
  v_old public.shop_images;
  v_id uuid;
begin
  if p_kind is null or p_kind not in ('galerie', 'portraet', 'logo') then raise exception 'invalid' using errcode = 'P0001'; end if;
  v_file := private.shop_media_object(v_shop.owner_id, p_path);
  if p_kind = 'logo' and (v_file ->> 'size')::bigint > 5242880 then raise exception 'logo_too_big' using errcode = 'P0001'; end if;
  if exists (select 1 from public.shop_images i where i.storage_path = p_path) then raise exception 'invalid_file' using errcode = 'P0001'; end if;

  if p_kind = 'galerie' then
    select count(*) into v_count from public.shop_images i where i.shop_id = v_shop.id and i.kind = 'galerie';
    if v_count >= 10 then raise exception 'gallery_full' using errcode = 'P0001'; end if;
    insert into public.shop_images (shop_id, owner_id, kind, storage_path, position, is_cover, size_bytes, mime_type)
    values (v_shop.id, v_shop.owner_id, 'galerie', p_path, v_count, v_count = 0, (v_file ->> 'size')::integer, v_file ->> 'mime')
    returning id into v_id;
    return jsonb_build_object('id', v_id, 'removed', null);
  end if;

  select * into v_old from public.shop_images i where i.shop_id = v_shop.id and i.kind = p_kind for update;
  if found then
    update public.shop_images
       set id = gen_random_uuid(), storage_path = p_path, size_bytes = (v_file ->> 'size')::integer,
           mime_type = v_file ->> 'mime', created_at = now()
     where id = v_old.id
    returning id into v_id;
    return jsonb_build_object('id', v_id, 'removed', v_old.storage_path);
  end if;
  insert into public.shop_images (shop_id, owner_id, kind, storage_path, size_bytes, mime_type)
  values (v_shop.id, v_shop.owner_id, p_kind, p_path, (v_file ->> 'size')::integer, v_file ->> 'mime')
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'removed', null);
end;
$$;

-- New gallery order: p_ids must be exactly the gallery's pictures, else 'conflict'.
create or replace function public.shop_reorder_images(p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
begin
  if (select coalesce(array_agg(i.id order by i.id), '{}') from public.shop_images i where i.shop_id = v_shop.id and i.kind = 'galerie')
     is distinct from (select coalesce(array_agg(x order by x), '{}') from unnest(coalesce(p_ids, '{}')) x) then
    raise exception 'conflict' using errcode = 'P0001';
  end if;
  update public.shop_images i set position = array_position(p_ids, i.id) - 1
   where i.shop_id = v_shop.id and i.kind = 'galerie';
end;
$$;

create or replace function public.shop_set_cover(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
begin
  if not exists (select 1 from public.shop_images i where i.id = p_id and i.shop_id = v_shop.id and i.kind = 'galerie') then
    raise exception 'not_found' using errcode = 'P0001';
  end if;
  -- Two steps: only one cover per shop at any moment (unique index).
  update public.shop_images set is_cover = false where shop_id = v_shop.id and is_cover and id <> p_id;
  update public.shop_images set is_cover = true where id = p_id;
end;
$$;

-- Adds or changes a special day / holiday. Same rules as shared specialDayProblem:
-- 'special_invalid', 'special_past', 'special_overlap', 'special_max', 'not_found'.
create or replace function public.shop_save_special_day(p_entry jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_today date := private.berlin_today();
  v_id uuid;
  v_kind text;
  v_from date;
  v_to date;
  v_closed boolean;
  v_ranges jsonb;
  v_note text;
  v_old_from date;
begin
  begin
    v_id := nullif(p_entry ->> 'id', '')::uuid;
    v_kind := p_entry ->> 'kind';
    v_from := (p_entry ->> 'from')::date;
    v_to := (p_entry ->> 'to')::date;
    v_closed := coalesce((p_entry ->> 'closed')::boolean, false);
    v_ranges := coalesce(p_entry -> 'ranges', '[]'::jsonb);
    v_note := btrim(coalesce(p_entry ->> 'note', ''));
  exception when others then
    raise exception 'special_invalid' using errcode = 'P0001';
  end;
  if v_kind is null or v_kind not in ('tag', 'urlaub') or v_from is null or v_to is null then
    raise exception 'special_invalid' using errcode = 'P0001';
  end if;
  -- A holiday is always closed; a closed day has no hours.
  if v_kind = 'urlaub' then v_closed := true; end if;
  if v_closed then v_ranges := '[]'::jsonb; end if;

  if v_id is not null then
    select d.date_from into v_old_from from public.shop_special_days d where d.id = v_id and d.shop_id = v_shop.id for update;
    if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  end if;
  -- A running holiday may keep its start in the past (e.g. to end it early).
  if v_from < v_today and v_old_from is distinct from v_from then raise exception 'special_past' using errcode = 'P0001'; end if;
  if v_to < v_from or (v_kind = 'tag' and v_to <> v_from) or char_length(v_note) > 80
     or not private.special_ranges_valid(v_closed, v_ranges) then
    raise exception 'special_invalid' using errcode = 'P0001';
  end if;
  if v_to < v_today then raise exception 'special_past' using errcode = 'P0001'; end if;
  if exists (select 1 from public.shop_special_days d
              where d.shop_id = v_shop.id and d.date_to >= v_today and d.id is distinct from v_id
                and d.date_from <= v_to and v_from <= d.date_to) then
    raise exception 'special_overlap' using errcode = 'P0001';
  end if;
  if v_id is null and (select count(*) from public.shop_special_days d where d.shop_id = v_shop.id and d.date_to >= v_today) >= 30 then
    raise exception 'special_max' using errcode = 'P0001';
  end if;

  if v_id is null then
    insert into public.shop_special_days (shop_id, kind, date_from, date_to, closed, ranges, note)
    values (v_shop.id, v_kind, v_from, v_to, v_closed, v_ranges, v_note)
    returning id into v_id;
  else
    update public.shop_special_days
       set kind = v_kind, date_from = v_from, date_to = v_to, closed = v_closed, ranges = v_ranges, note = v_note
     where id = v_id;
  end if;
  return v_id;
end;
$$;

-- Publishes the shop: required fields, fixed address at the first time, history entry.
create or replace function public.shop_publish()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_slug text := v_shop.slug;
  v_base text;
  v_city text;
  v_n integer := 2;
begin
  if v_shop.visibility = 'veroeffentlicht' then return; end if;
  if char_length(btrim(v_shop.name)) < 2
     or btrim(v_shop.street) = '' or btrim(v_shop.house_number) = '' or btrim(v_shop.city) = '' or v_shop.postal_code !~ '^\d{5}$'
     or char_length(btrim(v_shop.story)) < 150
     or v_shop.main_craft = ''
     or not exists (select 1 from public.shop_images i where i.shop_id = v_shop.id and i.kind = 'galerie') then
    raise exception 'missing' using errcode = 'P0001';
  end if;

  if v_slug is null then
    -- One publication at a time picks a free address.
    perform pg_advisory_xact_lock(hashtext('lokaly.shop_slug'));
    v_base := coalesce(nullif(private.shop_slugify(v_shop.name), ''), 'laden');
    if not exists (select 1 from public.shops s where s.slug = v_base) then
      v_slug := v_base;
    else
      v_city := coalesce(nullif(private.shop_slugify(v_shop.name || ' ' || v_shop.city), ''), v_base);
      v_slug := v_city;
      while exists (select 1 from public.shops s where s.slug = v_slug) loop
        v_slug := v_city || '-' || v_n;
        v_n := v_n + 1;
      end loop;
    end if;
  end if;

  update public.shops
     set visibility = 'veroeffentlicht', slug = v_slug, published_since = now(),
         first_published_at = coalesce(first_published_at, now())
   where id = v_shop.id;
  perform private.add_shop_event(v_shop, 'laden_veroeffentlicht', 'lokaly.de/laden/' || v_slug);
end;
$$;

create or replace function public.shop_unpublish()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
begin
  if v_shop.visibility <> 'veroeffentlicht' then return; end if;
  update public.shops set visibility = 'entwurf', published_since = null where id = v_shop.id;
  perform private.add_shop_event(v_shop, 'laden_offline');
end;
$$;

-- 6) Public read functions ------------------------------------------------------------------

-- A published, active shop with its public fields only (PROJ-12/13 use this).
-- Pictures as ids: the website serves them at /laden-bilder/<id>.
create or replace function public.public_shop(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_shop public.shops;
begin
  select * into v_shop from public.shops s
   where s.slug = p_slug and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
  if not found then return null; end if;
  return jsonb_build_object(
    'slug', v_shop.slug, 'name', v_shop.name, 'street', v_shop.street, 'house_number', v_shop.house_number,
    'postal_code', v_shop.postal_code, 'city', v_shop.city,
    'region', (select r.slug from public.regions r where r.id = v_shop.region_id),
    'story', v_shop.story, 'main_craft', v_shop.main_craft, 'extra_crafts', to_jsonb(v_shop.extra_crafts),
    'other_craft', v_shop.other_craft, 'highlights', to_jsonb(v_shop.highlights),
    'opening_hours', v_shop.opening_hours, 'opening_hours_note', v_shop.opening_hours_note,
    'phone', case when v_shop.show_phone then nullif(v_shop.public_phone, '') end,
    'email', case when v_shop.show_email then nullif(v_shop.public_email, '') end,
    'images', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'kind', i.kind, 'position', i.position, 'is_cover', i.is_cover)
                                         order by i.kind, i.position)
                          from public.shop_images i where i.shop_id = v_shop.id), '[]'::jsonb),
    'special_days', coalesce((select jsonb_agg(jsonb_build_object('kind', d.kind, 'from', d.date_from, 'to', d.date_to,
                                                                  'closed', d.closed, 'ranges', d.ranges, 'note', d.note)
                                               order by d.date_from)
                                from public.shop_special_days d
                               where d.shop_id = v_shop.id and d.date_to >= private.berlin_today()), '[]'::jsonb)
  );
end;
$$;

-- Storage path of a picture, only while its shop is published and active (else null).
create or replace function public.public_shop_image(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('path', i.storage_path, 'mime', i.mime_type)
    from public.shop_images i
    join public.shops s on s.id = i.shop_id
   where i.id = p_id and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
$$;

-- 7) Admin and cleanup --------------------------------------------------------------------

-- Files in shop-media no picture uses, older than a day (aborted uploads, replaced or
-- removed pictures whose deletion failed). Read by the daily cleanup job (secret key).
create or replace function public.shop_media_orphans(p_limit integer default 500)
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select o.name from storage.objects o
   where o.bucket_id = 'shop-media'
     and o.created_at < now() - interval '1 day'
     and not exists (select 1 from public.shop_images i where i.storage_path = o.name)
   order by o.created_at
   limit greatest(1, least(coalesce(p_limit, 500), 1000));
$$;

-- Admin list and detail: + name_address_changed_at (hint "Name/Adresse geändert am …").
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
             'has_earlier', exists (select 1 from public.seller_applications e where e.user_id = a.user_id and e.created_at < a.created_at),
             'name_address_changed_at', (select s.name_address_changed_at from public.shops s
                                          where s.owner_id = a.user_id and a.status = 'freigegeben')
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
              where s.owner_id = v_row.user_id and v_row.status = 'freigegeben'),
    'name_address_changed_at', (select s.name_address_changed_at from public.shops s
                                 where s.owner_id = v_row.user_id and v_row.status = 'freigegeben')
  );
end;
$$;

-- Rights: editor functions for signed-in accounts (each checks owner + active access),
-- public read functions for everyone, the cleanup helper for the secret key only.
revoke all on function public.shop_editor_state() from public, anon;
revoke all on function public.shop_init_images(jsonb) from public, anon;
revoke all on function public.shop_save_section(text, jsonb, jsonb, boolean) from public, anon;
revoke all on function public.shop_add_image(text, text) from public, anon;
revoke all on function public.shop_reorder_images(uuid[]) from public, anon;
revoke all on function public.shop_set_cover(uuid) from public, anon;
revoke all on function public.shop_save_special_day(jsonb) from public, anon;
revoke all on function public.shop_publish() from public, anon;
revoke all on function public.shop_unpublish() from public, anon;
grant execute on function public.shop_editor_state() to authenticated;
grant execute on function public.shop_init_images(jsonb) to authenticated;
grant execute on function public.shop_save_section(text, jsonb, jsonb, boolean) to authenticated;
grant execute on function public.shop_add_image(text, text) to authenticated;
grant execute on function public.shop_reorder_images(uuid[]) to authenticated;
grant execute on function public.shop_set_cover(uuid) to authenticated;
grant execute on function public.shop_save_special_day(jsonb) to authenticated;
grant execute on function public.shop_publish() to authenticated;
grant execute on function public.shop_unpublish() to authenticated;

revoke all on function public.public_shop(text) from public;
revoke all on function public.public_shop_image(uuid) from public;
grant execute on function public.public_shop(text) to anon, authenticated;
grant execute on function public.public_shop_image(uuid) to anon, authenticated;

revoke all on function public.shop_media_orphans(integer) from public, anon, authenticated;
grant execute on function public.shop_media_orphans(integer) to service_role;

-- 8) PART 2 (SQL editor) ------------------------------------------------------------------

-- New history kinds of the seller (PROJ-7).
alter table public.seller_review_events drop constraint seller_review_events_kind_check;
alter table public.seller_review_events add constraint seller_review_events_kind_check
  check (kind in ('abgesendet', 'rueckfrage', 'erneut_abgesendet', 'freigegeben', 'abgelehnt',
                  'zurueckgezogen', 'region_geaendert', 'freigabe_entzogen', 'wieder_freigeschaltet',
                  'laden_veroeffentlicht', 'laden_offline', 'laden_name_geaendert', 'laden_adresse_geaendert'));

-- BUG-3 (PROJ-6): no direct public reading of the shop table (it holds internal columns
-- like the application phone). Public pages use public_shop / public_shop_image.
drop policy if exists "Everyone reads published active shops" on public.shops;
revoke select on public.shops from anon;

-- Removes a picture. The cover moves to the next photo; a published shop keeps at least
-- one photo ('needs_photo'). Returns the file path; the caller deletes the file.
create or replace function public.shop_remove_image(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_img public.shop_images;
begin
  select * into v_img from public.shop_images i where i.id = p_id and i.shop_id = v_shop.id for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if v_img.kind = 'galerie' and v_shop.visibility = 'veroeffentlicht'
     and (select count(*) from public.shop_images i where i.shop_id = v_shop.id and i.kind = 'galerie') <= 1 then
    raise exception 'needs_photo' using errcode = 'P0001';
  end if;

  delete from public.shop_images where id = v_img.id;

  if v_img.kind = 'galerie' then
    update public.shop_images i set position = n.rn - 1
      from (select x.id, row_number() over (order by x.position, x.created_at) as rn
              from public.shop_images x where x.shop_id = v_shop.id and x.kind = 'galerie') n
     where i.id = n.id;
    if v_img.is_cover then
      update public.shop_images set is_cover = true
       where id = (select x.id from public.shop_images x where x.shop_id = v_shop.id and x.kind = 'galerie' order by x.position limit 1);
    end if;
  end if;
  return v_img.storage_path;
end;
$$;

create or replace function public.shop_delete_special_day(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
begin
  delete from public.shop_special_days where id = p_id and shop_id = v_shop.id;
end;
$$;

revoke all on function public.shop_remove_image(uuid) from public, anon;
revoke all on function public.shop_delete_special_day(uuid) from public, anon;
grant execute on function public.shop_remove_image(uuid) to authenticated;
grant execute on function public.shop_delete_special_day(uuid) to authenticated;
