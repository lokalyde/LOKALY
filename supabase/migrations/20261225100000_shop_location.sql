-- PROJ-7 "Ort" (founder's request 2026-12-25): where the shop is and what is around it, after
-- the Airbnb "Ort" screen adapted to LOKALY. New columns on public.shops (no new table, no change
-- to row level security: shops stay readable/writable only through the existing functions).
--   latitude/longitude              the pin on the map (null until the address was found)
--   anchor_latitude/anchor_longitude where the address was found; the pin stays within 150 m
--   surroundings                    "Rund um den Laden" (fixed list)
--   nearby_sights                   "Ausflugsziele in der Nähe" (fixed list)
--   neighbourhood                   "Beschreibung der Nachbarschaft" (≤ 500 characters)
--   directions                      "Anfahrt" (≤ 500 characters)
-- Changing the address forgets the pin (the editor finds the new address again).

alter table public.shops
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists anchor_latitude double precision,
  add column if not exists anchor_longitude double precision,
  add column if not exists surroundings text[] not null default '{}',
  add column if not exists nearby_sights text[] not null default '{}',
  add column if not exists neighbourhood text not null default '',
  add column if not exists directions text not null default '';

alter table public.shops
  add constraint shops_location_pair check ((latitude is null) = (longitude is null)
                                            and (anchor_latitude is null) = (anchor_longitude is null)),
  add constraint shops_neighbourhood_len check (char_length(neighbourhood) <= 500),
  add constraint shops_directions_len check (char_length(directions) <= 500);

-- Distance in metres between two points (haversine), for the 150 m rule of the pin.
create or replace function private.distance_m(p_lat1 double precision, p_lon1 double precision,
                                               p_lat2 double precision, p_lon2 double precision)
returns double precision
language sql
immutable
set search_path = ''
as $$
  select 2 * 6371000 * asin(least(1, sqrt(
    power(sin(radians(p_lat2 - p_lat1) / 2), 2)
    + cos(radians(p_lat1)) * cos(radians(p_lat2)) * power(sin(radians(p_lon2 - p_lon1) / 2), 2))));
$$;

revoke all on function private.distance_m(double precision, double precision, double precision, double precision) from public;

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
    when 'standort' then jsonb_build_object('latitude', s.latitude, 'longitude', s.longitude,
                                            'anchorLatitude', s.anchor_latitude, 'anchorLongitude', s.anchor_longitude)
    when 'umgebung' then jsonb_build_object('surroundings', to_jsonb(s.surroundings))
    when 'ausflugsziele' then jsonb_build_object('sights', to_jsonb(s.nearby_sights))
    when 'nachbarschaft' then jsonb_build_object('neighbourhood', s.neighbourhood)
    when 'anfahrt' then jsonb_build_object('directions', s.directions)
  end;
$$;

revoke all on function private.shop_section_values(public.shops, text) from public;

-- Saves one form section (PROJ-7, PROJ-8) – now also the five parts of "Ort".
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
  v_lat double precision;
  v_lon double precision;
  v_alat double precision;
  v_alon double precision;
begin
  if p_section is null
     or p_section not in ('name', 'adresse', 'geschichte', 'gewerk', 'highlights', 'oeffnungszeiten', 'kontakt', 'versand',
                          'standort', 'umgebung', 'ausflugsziele', 'nachbarschaft', 'anfahrt')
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
             name_address_changed_at = now(),
             -- The map point belonged to the old address; the editor finds the new one (PROJ-7 "Ort")
             latitude = null, longitude = null, anchor_latitude = null, anchor_longitude = null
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

  -- PROJ-7 "Ort" (2026-12-25) ----------------------------------------------------------------
  when 'standort' then
    if jsonb_typeof(v -> 'latitude') is distinct from 'number' or jsonb_typeof(v -> 'longitude') is distinct from 'number'
       or jsonb_typeof(v -> 'anchorLatitude') is distinct from 'number' or jsonb_typeof(v -> 'anchorLongitude') is distinct from 'number' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_lat := (v ->> 'latitude')::double precision;
    v_lon := (v ->> 'longitude')::double precision;
    v_alat := (v ->> 'anchorLatitude')::double precision;
    v_alon := (v ->> 'anchorLongitude')::double precision;
    -- Germany and surroundings only; the pin at most 150 m (+ a little rounding) from the found address
    if v_lat not between 47 and 56 or v_alat not between 47 and 56 or v_lon not between 5 and 16 or v_alon not between 5 and 16
       or private.distance_m(v_lat, v_lon, v_alat, v_alon) > 155 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set latitude = v_lat, longitude = v_lon, anchor_latitude = v_alat, anchor_longitude = v_alon
     where id = v_shop.id;

  when 'umgebung' then
    if jsonb_typeof(v -> 'surroundings') is distinct from 'array' then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_list := array(select distinct x from jsonb_array_elements_text(v -> 'surroundings') x order by x);
    if not v_list <@ array['altstadt', 'fussgaengerzone', 'marktplatz', 'am-wasser', 'hof', 'werkstatt-hinterhof',
                           'einkaufsstrasse', 'gastronomie', 'ladestation', 'wohnmobil'] then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set surroundings = v_list where id = v_shop.id;

  when 'ausflugsziele' then
    if jsonb_typeof(v -> 'sights') is distinct from 'array' then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_list := array(select distinct x from jsonb_array_elements_text(v -> 'sights') x order by x);
    if not v_list <@ array['ostseestrand', 'see', 'hafen', 'altstadt', 'schloss', 'kirche', 'museum', 'park', 'wald',
                           'wanderweg', 'radweg', 'wochenmarkt', 'freizeitpark', 'theater'] then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.shops set nearby_sights = v_list where id = v_shop.id;

  when 'nachbarschaft' then
    v_text := btrim(coalesce(v ->> 'neighbourhood', ''));
    if char_length(v_text) > 500 then raise exception 'invalid' using errcode = 'P0001'; end if;
    update public.shops set neighbourhood = v_text where id = v_shop.id;

  when 'anfahrt' then
    v_text := btrim(coalesce(v ->> 'directions', ''));
    if char_length(v_text) > 500 then raise exception 'invalid' using errcode = 'P0001'; end if;
    update public.shops set directions = v_text where id = v_shop.id;
  end case;
end;
$$;

-- Everything the editor shows – now also the "Ort" columns.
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
      'pickup_hold_days', v_shop.pickup_hold_days, 'pickup_note', v_shop.pickup_note,
      'latitude', v_shop.latitude, 'longitude', v_shop.longitude,
      'anchor_latitude', v_shop.anchor_latitude, 'anchor_longitude', v_shop.anchor_longitude,
      'surroundings', to_jsonb(v_shop.surroundings), 'nearby_sights', to_jsonb(v_shop.nearby_sights),
      'neighbourhood', v_shop.neighbourhood, 'directions', v_shop.directions)
      || private.shop_payout_fields(v_shop.id),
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
