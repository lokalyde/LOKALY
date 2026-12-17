-- PROJ-8: Versand- und Abholoptionen pro Shop (shipping and pickup per shop).
--
-- 1) Central price list (DHL tiers + age check service) with history, refreshed daily
-- 2) Shipping and pickup settings on the shop
-- 3) Helpers (whole numbers from JSON, current price list)
-- 4) Editor: section values, save 'versand', editor state, publish check
-- 5) Public read: shop with shipping/pickup, price list
-- 6) Daily refresh: functions for the Edge Function fetch-shipping-rates, admin status
-- 7) Schedule (pg_cron, daily 02:30 UTC)
--
-- No new RLS policies: the new tables have RLS switched on and no grants for anon or
-- authenticated; everything is read and written through security-definer functions.
-- The file contains no delete statements (can be applied with the Supabase tool).

-- 1) Price list --------------------------------------------------------------------------

create table public.shipping_rates (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[A-Z0-9_]{2,20}$'),
  kind text not null check (kind in ('stufe', 'service')),
  name text not null check (char_length(name) between 1 and 60),
  price_cents integer not null check (price_cents between 0 and 100000),
  max_weight_g integer check (max_weight_g > 0),
  max_length_cm integer check (max_length_cm > 0),
  max_width_cm integer check (max_width_cm > 0),
  max_height_cm integer check (max_height_cm > 0),
  source text not null check (source in ('dhl', 'deutsche_post')),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  constraint shipping_rates_tier_has_limits
    check (kind <> 'stufe' or (max_weight_g is not null and max_length_cm is not null
                                and max_width_cm is not null and max_height_cm is not null)),
  constraint shipping_rates_valid_range check (valid_to is null or valid_to >= valid_from)
);

create unique index shipping_rates_one_current_idx on public.shipping_rates (code) where valid_to is null;
create index shipping_rates_history_idx on public.shipping_rates (code, valid_from);

alter table public.shipping_rates enable row level security;
revoke all on public.shipping_rates from public, anon, authenticated;
grant select, insert, update on public.shipping_rates to service_role;

comment on table public.shipping_rates is
  'PROJ-8: DHL/Deutsche Post prices (gross, cents). Current = valid_to is null; changed prices keep the old row with valid_to (history). Written only by shipping_rates_apply.';

-- One row: when the daily refresh last worked / was tried (admin hint).
create table private.shipping_rate_status (
  id boolean primary key default true check (id),
  last_success_at timestamptz,
  last_attempt_at timestamptz,
  last_error text
);
insert into private.shipping_rate_status (id) values (true) on conflict do nothing;

-- 2) Shop settings -----------------------------------------------------------------------

alter table public.shops
  add column if not exists ship_enabled boolean not null default false,
  add column if not exists ship_warensendung boolean not null default false,
  add column if not exists ship_ready_from smallint check (ship_ready_from between 1 and 10),
  add column if not exists ship_ready_to smallint check (ship_ready_to between 1 and 10),
  add column if not exists ship_extra_item_cents integer not null default 0 check (ship_extra_item_cents between 0 and 500),
  add column if not exists ship_free_from_cents integer check (ship_free_from_cents between 1000 and 50000),
  add column if not exists pickup_enabled boolean not null default false,
  add column if not exists pickup_ready_days smallint check (pickup_ready_days between 0 and 10),
  add column if not exists pickup_hold_days smallint not null default 7 check (pickup_hold_days between 3 and 14),
  add column if not exists pickup_note text not null default '' check (char_length(pickup_note) <= 200);

alter table public.shops add constraint shops_ship_ready_order
  check (ship_ready_from is null or ship_ready_to is null or ship_ready_to >= ship_ready_from);
alter table public.shops add constraint shops_ship_needs_ready
  check (not ship_enabled or (ship_ready_from is not null and ship_ready_to is not null));
alter table public.shops add constraint shops_pickup_needs_ready
  check (not pickup_enabled or pickup_ready_days is not null);

comment on column public.shops.ship_enabled is 'PROJ-8: ships with DHL (Germany only).';
comment on column public.shops.ship_extra_item_cents is 'PROJ-8: every further item of an order from this shop costs this (most expensive tier in full).';
comment on column public.shops.ship_free_from_cents is 'PROJ-8: free shipping (incl. age check) from this goods value of the shop; null = off.';
comment on column public.shops.pickup_ready_days is 'PROJ-8: usually ready for pickup after … working days (0 = same day).';

-- 3) Helpers ------------------------------------------------------------------------------

-- A whole number between p_min and p_max from a JSON value ('invalid' otherwise).
create or replace function private.json_int(p jsonb, p_min integer, p_max integer, p_nullable boolean)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v numeric;
begin
  if p is null or p = 'null'::jsonb then
    if p_nullable then return null; end if;
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p) <> 'number' then raise exception 'invalid' using errcode = 'P0001'; end if;
  v := (p #>> '{}')::numeric;
  if v <> trunc(v) or v < p_min or v > p_max then raise exception 'invalid' using errcode = 'P0001'; end if;
  return v::integer;
end;
$$;

revoke all on function private.json_int(jsonb, integer, integer, boolean) from public;

-- Current price list in the shape of shared/shop-editor/state.ts (ShippingRatesRow).
create or replace function private.current_shipping_rates()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'tiers', coalesce((select jsonb_agg(jsonb_build_object('code', r.code, 'name', r.name, 'price_cents', r.price_cents,
                                                           'max_weight_g', r.max_weight_g, 'max_length_cm', r.max_length_cm,
                                                           'max_width_cm', r.max_width_cm, 'max_height_cm', r.max_height_cm)
                                        order by r.price_cents, r.code)
                         from public.shipping_rates r where r.valid_to is null and r.kind = 'stufe'), '[]'::jsonb),
    'age_check_cents', (select r.price_cents from public.shipping_rates r where r.valid_to is null and r.code = 'ASP'),
    'updated_at', (select s.last_success_at from private.shipping_rate_status s)
  );
$$;

revoke all on function private.current_shipping_rates() from public;

-- 4) Editor -------------------------------------------------------------------------------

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
    when 'versand' then jsonb_build_object('shipEnabled', s.ship_enabled, 'warensendung', s.ship_warensendung,
                                           'readyFrom', s.ship_ready_from, 'readyTo', s.ship_ready_to,
                                           'extraItemCents', s.ship_extra_item_cents, 'freeFromCents', s.ship_free_from_cents,
                                           'pickupEnabled', s.pickup_enabled, 'pickupReadyDays', s.pickup_ready_days,
                                           'pickupHoldDays', s.pickup_hold_days, 'pickupNote', s.pickup_note)
  end;
$$;

revoke all on function private.shop_section_values(public.shops, text) from public;

-- Saves one form section (PROJ-7) – now also 'versand' (PROJ-8).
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
  v_ship boolean;
  v_wares boolean;
  v_pickup boolean;
  v_from integer;
  v_to integer;
  v_extra_cents integer;
  v_free integer;
  v_ready integer;
  v_hold integer;
begin
  if p_section is null
     or p_section not in ('name', 'adresse', 'geschichte', 'gewerk', 'highlights', 'oeffnungszeiten', 'kontakt', 'versand')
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

  when 'versand' then
    if jsonb_typeof(v -> 'shipEnabled') is distinct from 'boolean'
       or jsonb_typeof(v -> 'warensendung') is distinct from 'boolean'
       or jsonb_typeof(v -> 'pickupEnabled') is distinct from 'boolean'
       or jsonb_typeof(v -> 'pickupNote') is distinct from 'string' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_ship := (v ->> 'shipEnabled')::boolean;
    v_wares := (v ->> 'warensendung')::boolean;
    v_pickup := (v ->> 'pickupEnabled')::boolean;
    v_from := private.json_int(v -> 'readyFrom', 1, 10, true);
    v_to := private.json_int(v -> 'readyTo', 1, 10, true);
    v_extra_cents := private.json_int(v -> 'extraItemCents', 0, 500, false);
    v_free := private.json_int(v -> 'freeFromCents', 1000, 50000, true);
    v_ready := private.json_int(v -> 'pickupReadyDays', 0, 10, true);
    v_hold := private.json_int(v -> 'pickupHoldDays', 3, 14, false);
    v_text := btrim(v ->> 'pickupNote');
    if char_length(v_text) > 200
       or (v_ship and (v_from is null or v_to is null))
       or (v_from is not null and v_to is not null and v_to < v_from)
       or (v_pickup and v_ready is null)
       -- Warensendung can only be switched on once its price is known (stays on if it was).
       or (v_wares and not v_shop.ship_warensendung
           and not exists (select 1 from public.shipping_rates r where r.code = 'WARENSENDUNG' and r.valid_to is null)) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    if v_shop.visibility = 'veroeffentlicht' and not v_ship and not v_pickup then
      raise exception 'needs_option' using errcode = 'P0001';
    end if;
    update public.shops
       set ship_enabled = v_ship, ship_warensendung = v_wares, ship_ready_from = v_from, ship_ready_to = v_to,
           ship_extra_item_cents = v_extra_cents, ship_free_from_cents = v_free,
           pickup_enabled = v_pickup, pickup_ready_days = v_ready, pickup_hold_days = v_hold, pickup_note = v_text
     where id = v_shop.id;
  end case;
end;
$$;

-- Everything the editor shows (PROJ-7) plus shipping settings and the price list (PROJ-8).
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
      'visibility', v_shop.visibility, 'published_since', v_shop.published_since, 'slug', v_shop.slug,
      'ship_enabled', v_shop.ship_enabled, 'ship_warensendung', v_shop.ship_warensendung,
      'ship_ready_from', v_shop.ship_ready_from, 'ship_ready_to', v_shop.ship_ready_to,
      'ship_extra_item_cents', v_shop.ship_extra_item_cents, 'ship_free_from_cents', v_shop.ship_free_from_cents,
      'pickup_enabled', v_shop.pickup_enabled, 'pickup_ready_days', v_shop.pickup_ready_days,
      'pickup_hold_days', v_shop.pickup_hold_days, 'pickup_note', v_shop.pickup_note),
    'images', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'kind', i.kind, 'storage_path', i.storage_path,
                                                            'position', i.position, 'is_cover', i.is_cover)
                                         order by i.kind, i.position)
                          from public.shop_images i where i.shop_id = v_shop.id), '[]'::jsonb),
    'special_days', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'kind', d.kind, 'from', d.date_from, 'to', d.date_to,
                                                                  'closed', d.closed, 'ranges', d.ranges, 'note', d.note)
                                               order by d.date_from, d.date_to)
                                from public.shop_special_days d where d.shop_id = v_shop.id and d.date_to >= v_today), '[]'::jsonb),
    'pending_photos', case when v_shop.images_initialized_at is null then to_jsonb(v_shop.photo_paths) end,
    'shipping_rates', private.current_shipping_rates(),
    'today', v_today
  );
end;
$$;

-- Publishes the shop (PROJ-7); PROJ-8 adds "shipping or pickup is set up".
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
     or not exists (select 1 from public.shop_images i where i.shop_id = v_shop.id and i.kind = 'galerie')
     or not (v_shop.ship_enabled or v_shop.pickup_enabled) then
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

-- 5) Public read -------------------------------------------------------------------------

-- A published, active shop with its public fields only (PROJ-12/13/14 use this).
-- PROJ-8: 'shipping' and 'pickup' are null when the option is off.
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
                               where d.shop_id = v_shop.id and d.date_to >= private.berlin_today()), '[]'::jsonb),
    'shipping', case when v_shop.ship_enabled then jsonb_build_object(
                  'warensendung', v_shop.ship_warensendung,
                  'ready_from', v_shop.ship_ready_from, 'ready_to', v_shop.ship_ready_to,
                  'extra_item_cents', v_shop.ship_extra_item_cents, 'free_from_cents', v_shop.ship_free_from_cents) end,
    'pickup', case when v_shop.pickup_enabled then jsonb_build_object(
                'ready_days', v_shop.pickup_ready_days, 'hold_days', v_shop.pickup_hold_days,
                'note', nullif(v_shop.pickup_note, '')) end
  );
end;
$$;

-- Current price list for everyone (product pages, cart).
create or replace function public.public_shipping_rates()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_shipping_rates();
$$;

-- 6) Daily refresh -----------------------------------------------------------------------

-- Called by the Edge Function fetch-shipping-rates with the prices it read.
-- p_rates: [{"code","kind","name","price_cents","max_weight_g","max_length_cm","max_width_cm","max_height_cm","source"}]
-- Writes only changes: the old row gets valid_to, a new row is added. Codes not in the
-- list stay as they are (a partial answer never removes prices).
create or replace function public.shipping_rates_apply(p_rates jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_old public.shipping_rates;
  v_new public.shipping_rates;
  v_changed integer := 0;
  v_now timestamptz := now();
begin
  if jsonb_typeof(p_rates) is distinct from 'array' or jsonb_array_length(p_rates) = 0 or jsonb_array_length(p_rates) > 30 then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('lokaly.shipping_rates'));

  for v_item in select value from jsonb_array_elements(p_rates) loop
    v_new := jsonb_populate_record(null::public.shipping_rates, v_item);
    select * into v_old from public.shipping_rates r where r.code = v_new.code and r.valid_to is null;
    if found and v_old.kind = v_new.kind and v_old.name = v_new.name and v_old.price_cents = v_new.price_cents
       and v_old.max_weight_g is not distinct from v_new.max_weight_g
       and v_old.max_length_cm is not distinct from v_new.max_length_cm
       and v_old.max_width_cm is not distinct from v_new.max_width_cm
       and v_old.max_height_cm is not distinct from v_new.max_height_cm
       and v_old.source = v_new.source then
      continue;
    end if;
    if found then
      update public.shipping_rates set valid_to = v_now where id = v_old.id;
    end if;
    insert into public.shipping_rates (code, kind, name, price_cents, max_weight_g, max_length_cm, max_width_cm, max_height_cm,
                                       source, valid_from)
    values (v_new.code, v_new.kind, v_new.name, v_new.price_cents, v_new.max_weight_g, v_new.max_length_cm,
            v_new.max_width_cm, v_new.max_height_cm, v_new.source, v_now);
    v_changed := v_changed + 1;
  end loop;

  update private.shipping_rate_status
     set last_success_at = v_now, last_attempt_at = v_now, last_error = null
   where id;
  return jsonb_build_object('changed', v_changed);
end;
$$;

-- Called by the Edge Function when DHL could not be read; the price list stays as it is.
create or replace function public.shipping_rates_failed(p_message text)
returns void
language sql
security definer
set search_path = ''
as $$
  update private.shipping_rate_status set last_attempt_at = now(), last_error = left(coalesce(p_message, ''), 500) where id;
$$;

-- Admin start page: when the prices were last refreshed; 'stale' after 2 days.
create or replace function public.admin_shipping_rates_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v private.shipping_rate_status;
begin
  perform private.require_admin();
  select * into v from private.shipping_rate_status where id;
  return jsonb_build_object(
    'last_success_at', v.last_success_at,
    'last_attempt_at', v.last_attempt_at,
    'last_error', v.last_error,
    'stale', v.last_success_at is null or v.last_success_at < now() - interval '2 days'
  );
end;
$$;

-- Rights
revoke all on function public.public_shipping_rates() from public;
grant execute on function public.public_shipping_rates() to anon, authenticated;

revoke all on function public.shipping_rates_apply(jsonb) from public, anon, authenticated;
revoke all on function public.shipping_rates_failed(text) from public, anon, authenticated;
grant execute on function public.shipping_rates_apply(jsonb) to service_role;
grant execute on function public.shipping_rates_failed(text) to service_role;

revoke all on function public.admin_shipping_rates_status() from public, anon;
grant execute on function public.admin_shipping_rates_status() to authenticated;

-- 7) Schedule ------------------------------------------------------------------------------

-- Daily at 02:30 UTC (night in Germany). Same token as the cleanup jobs.
select cron.schedule(
  'fetch-shipping-rates-daily',
  '30 2 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/fetch-shipping-rates',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cleanup-token', (select decrypted_secret from vault.decrypted_secrets where name = 'cleanup_cron_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  ) as request_id;
  $$
);
