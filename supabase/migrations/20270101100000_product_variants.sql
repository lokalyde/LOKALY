-- PROJ-11: Produktvarianten
-- Options ("Farbe"), their values ("Blau") and variants (one value per option) of a product.
-- Owners (active access) and admins read their rows, like products; changes only through the
-- product_* functions. Customers only through public_product (active variants, no article
-- numbers, no parcels). Variants are marked as deleted, never removed (orders, PROJ-15/16).

-- 1) Tables ----------------------------------------------------------------------------------

alter table public.products add column has_variants boolean;

comment on column public.products.has_variants is
  'PROJ-11: null = not asked yet (no variants), false = one version, true = sold in variants (price_cents is then the base price, stock is not used).';

create table public.product_options (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  position integer not null default 0 check (position between 0 and 3),
  photos boolean not null default false,
  created_at timestamptz not null default now()
);

comment on table public.product_options is
  'PROJ-11: Options of a product (at most 4, in order; photos = the values of this option carry photos). Owner with active access and admins read; changed only by the product_* functions.';

create index product_options_product_idx on public.product_options (product_id, position);

create table public.product_option_values (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.product_options (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  position integer not null default 0 check (position between 0 and 19),
  surcharge_cents integer check (surcharge_cents between -1000000 and 1000000),
  image_id uuid references public.product_images (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.product_option_values is
  'PROJ-11: Values of an option (at most 20, in order) with surcharge and photo. Owner with active access and admins read; changed only by the product_* functions.';

create index product_option_values_option_idx on public.product_option_values (option_id, position);
create index product_option_values_product_idx on public.product_option_values (product_id);
create index product_option_values_image_idx on public.product_option_values (image_id) where image_id is not null;

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  shop_id uuid not null references public.shops (id) on delete cascade,
  value_ids uuid[] not null check (cardinality(value_ids) between 1 and 4),
  price_cents integer check (price_cents between 50 and 1000000),
  price_custom boolean not null default false,
  stock integer check (stock between 0 and 9999),
  sku text not null default '' check (char_length(sku) <= 40),
  active boolean not null default true,
  quantity_amount numeric(9, 3) check (quantity_amount > 0 and quantity_amount <= 100000),
  weight_g integer check (weight_g between 1 and 100000),
  length_cm integer check (length_cm between 1 and 300),
  width_cm integer check (width_cm between 1 and 300),
  height_cm integer check (height_cm between 1 and 300),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((weight_g is null) = (length_cm is null) and (length_cm is null) = (width_cm is null) and (width_cm is null) = (height_cm is null))
);

comment on table public.product_variants is
  'PROJ-11: Variants of a product (value_ids one per option, in the order of the options; deleted_at = removed). Owner with active access and admins read; changed only by the product_* functions.';

create index product_variants_product_idx on public.product_variants (product_id, created_at, id) where deleted_at is null;
create unique index product_variants_combo_idx on public.product_variants (product_id, value_ids) where deleted_at is null;
create unique index product_variants_sku_idx on public.product_variants (shop_id, lower(sku)) where deleted_at is null and sku <> '';

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function private.set_updated_at();

alter table public.product_options enable row level security;
alter table public.product_option_values enable row level security;
alter table public.product_variants enable row level security;
grant select on public.product_options, public.product_option_values, public.product_variants to authenticated;
grant select, insert, update, delete on public.product_options, public.product_option_values, public.product_variants to service_role;

create policy "Owners read options of their active shop's products, admins read all"
  on public.product_options for select
  to authenticated
  using (
    exists (select 1 from public.products p join public.shops s on s.id = p.shop_id
             where p.id = product_id and s.owner_id = (select auth.uid()) and s.access = 'aktiv')
    or (select private.is_admin())
  );

create policy "Owners read option values of their active shop's products, admins read all"
  on public.product_option_values for select
  to authenticated
  using (
    exists (select 1 from public.products p join public.shops s on s.id = p.shop_id
             where p.id = product_id and s.owner_id = (select auth.uid()) and s.access = 'aktiv')
    or (select private.is_admin())
  );

create policy "Owners read variants of their active shop, admins read all"
  on public.product_variants for select
  to authenticated
  using (
    exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid()) and s.access = 'aktiv')
    or (select private.is_admin())
  );

-- 2) Helpers ---------------------------------------------------------------------------------

-- Options, values and variants in the shape of shared/products/state.ts (OptionRow, VariantRow).
create or replace function private.product_options_json(p_product uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', o.id, 'name', o.name, 'photos', o.photos,
           'values', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'surcharge_cents', v.surcharge_cents, 'image_id', v.image_id)
                                                order by v.position)
                                 from public.product_option_values v where v.option_id = o.id), '[]'::jsonb))
           order by o.position), '[]'::jsonb)
    from public.product_options o where o.product_id = p_product;
$$;

revoke all on function private.product_options_json(uuid) from public;

create or replace function private.product_variants_json(p_product uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', x.id, 'value_ids', to_jsonb(x.value_ids), 'price_cents', x.price_cents, 'price_custom', x.price_custom,
           'stock', x.stock, 'sku', x.sku, 'active', x.active, 'quantity_amount', x.quantity_amount,
           'weight_g', x.weight_g, 'length_cm', x.length_cm, 'width_cm', x.width_cm, 'height_cm', x.height_cm)
           order by x.created_at, x.id), '[]'::jsonb)
    from public.product_variants x where x.product_id = p_product and x.deleted_at is null;
$$;

revoke all on function private.product_variants_json(uuid) from public;

-- A product in the shape of shared/products/state.ts (ProductRow), now with variants.
create or replace function private.product_row(p public.products)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'status', p.status, 'name', p.name, 'description', p.description, 'category', p.category,
    'material', p.material, 'tags', to_jsonb(p.tags), 'price_cents', p.price_cents, 'stock', p.stock, 'alcohol', p.alcohol,
    'alcohol_volume', p.alcohol_volume, 'quantity_amount', p.quantity_amount, 'quantity_unit', p.quantity_unit,
    'ingredients', p.ingredients, 'allergens', to_jsonb(p.allergens), 'no_allergens', p.no_allergens,
    'weight_g', p.weight_g, 'length_cm', p.length_cm, 'width_cm', p.width_cm, 'height_cm', p.height_cm,
    'last_step', p.last_step, 'first_published_at', p.first_published_at, 'updated_at', p.updated_at,
    'images', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'storage_path', i.storage_path) order by i.position)
                          from public.product_images i where i.product_id = p.id), '[]'::jsonb),
    'has_variants', p.has_variants,
    'options', private.product_options_json(p.id),
    'variants', private.product_variants_json(p.id));
$$;

-- The values of one page as the devices send them as "state when opened" (stepBase in
-- shared/products/state.ts, camelCase).
create or replace function private.product_step_values(p public.products, p_step text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case p_step
    when 'name' then jsonb_build_object('name', p.name, 'description', p.description)
    when 'kategorie' then jsonb_build_object('category', p.category)
    when 'alkohol' then jsonb_build_object('alcohol', p.alcohol)
    when 'lebensmittel' then jsonb_build_object(
      'quantity', case when p.quantity_amount is null then null
                       else jsonb_build_object('amount', p.quantity_amount, 'unit', p.quantity_unit) end,
      'ingredients', p.ingredients, 'allergens', to_jsonb(p.allergens), 'noAllergens', p.no_allergens,
      'alcoholVolume', p.alcohol_volume)
    when 'fuellmenge' then jsonb_build_object(
      'quantity', case when p.quantity_amount is null then null
                       else jsonb_build_object('amount', p.quantity_amount, 'unit', p.quantity_unit) end)
    when 'material' then jsonb_build_object('material', p.material)
    when 'tags' then jsonb_build_object('tags', to_jsonb(p.tags))
    when 'preis' then jsonb_build_object('priceCents', p.price_cents, 'stock', p.stock)
    when 'versand' then jsonb_build_object(
      'weightG', p.weight_g,
      'sizeCm', case when p.length_cm is null or p.width_cm is null or p.height_cm is null then null
                     else jsonb_build_array(p.length_cm, p.width_cm, p.height_cm) end,
      'variantParcels', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'weightG', x.weight_g,
                                                                      'sizeCm', jsonb_build_array(x.length_cm, x.width_cm, x.height_cm))
                                                   order by x.created_at, x.id)
                                    from public.product_variants x
                                   where x.product_id = p.id and x.deleted_at is null and x.weight_g is not null), '[]'::jsonb))
    when 'ausfuehrungen' then jsonb_build_object('hasVariants', p.has_variants)
    when 'merkmale' then jsonb_build_object('options', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', o.id, 'name', o.name, 'photos', o.photos,
               'values', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'surchargeCents', v.surcharge_cents, 'imageId', v.image_id)
                                                    order by v.position)
                                     from public.product_option_values v where v.option_id = o.id), '[]'::jsonb))
               order by o.position)
        from public.product_options o where o.product_id = p.id), '[]'::jsonb))
    when 'varianten' then jsonb_build_object('variants', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', x.id, 'valueIds', to_jsonb(x.value_ids), 'priceCents', x.price_cents, 'priceCustom', x.price_custom,
               'stock', x.stock, 'sku', x.sku, 'active', x.active, 'quantityAmount', x.quantity_amount, 'weightG', x.weight_g,
               'sizeCm', case when x.length_cm is null then null else jsonb_build_array(x.length_cm, x.width_cm, x.height_cm) end)
               order by x.created_at, x.id)
        from public.product_variants x where x.product_id = p.id and x.deleted_at is null), '[]'::jsonb))
  end;
$$;

-- Base price + the surcharges of the values (null without base price).
create or replace function private.variant_price(p_base integer, p_value_ids uuid[])
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when p_base is null then null
              else p_base + coalesce((select sum(v.surcharge_cents)::integer from public.product_option_values v
                                       where v.id = any (p_value_ids)), 0) end;
$$;

revoke all on function private.variant_price(integer, uuid[]) from public;

-- Prices of the variants that follow base price + surcharges, worked out again.
create or replace function private.variants_reprice(p_product uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.product_variants x
     set price_cents = case when n.price between 50 and 1000000 then n.price end
    from (select y.id, private.variant_price(p.price_cents, y.value_ids) as price
            from public.product_variants y join public.products p on p.id = y.product_id
           where y.product_id = p_product and y.deleted_at is null and not y.price_custom) n
   where x.id = n.id and x.price_cents is distinct from n.price;
$$;

revoke all on function private.variants_reprice(uuid) from public;

-- Whether the variants allow "online" (same rules as variantsMissing in shared/products/product.ts):
-- at least 2, one active, every active one with price and stock; with p_shipping and a shop that
-- only ships, every active variant's own parcel fits DHL.
create or replace function private.variants_complete(p public.products, s public.shops, p_shipping boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p.has_variants is not true or (
        (select count(*) from public.product_variants x where x.product_id = p.id and x.deleted_at is null) >= 2
    and exists (select 1 from public.product_variants x where x.product_id = p.id and x.deleted_at is null and x.active)
    and not exists (select 1 from public.product_variants x
                     where x.product_id = p.id and x.deleted_at is null and x.active and (x.stock is null or x.price_cents is null))
    and (not p_shipping or not s.ship_enabled or s.pickup_enabled or not exists (
          select 1 from public.product_variants x
           where x.product_id = p.id and x.deleted_at is null and x.active and x.weight_g is not null
             and not private.product_fits_dhl(x.weight_g, x.length_cm, x.width_cm, x.height_cm))));
$$;

revoke all on function private.variants_complete(public.products, public.shops, boolean) from public;

-- Everything needed for "online"; p_shipping = with the shipping data (publishing), now with variants.
create or replace function private.product_complete(p public.products, s public.shops, p_shipping boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.product_images i where i.product_id = p.id)
     and char_length(btrim(p.name)) >= 3
     and char_length(btrim(p.description)) >= 30
     and p.category is not null
     and (not private.product_asks_alcohol(p.category) or p.alcohol is not null)
     and (not private.product_needs_food(p.category) or (
           p.quantity_amount is not null
           and char_length(btrim(p.ingredients)) >= 3
           and (p.no_allergens or cardinality(p.allergens) > 0)
           and (p.alcohol is not true or p.alcohol_volume is not null)))
     and p.price_cents is not null
     and private.variants_complete(p, s, p_shipping)
     and (not p_shipping or not s.ship_enabled or (
           p.weight_g is not null and p.length_cm is not null and p.width_cm is not null and p.height_cm is not null
           and (s.pickup_enabled or private.product_fits_dhl(p.weight_g, p.length_cm, p.width_cm, p.height_cm))));
$$;

-- A published product that is no longer complete waits as a draft at the given page.
create or replace function private.product_to_draft_if_incomplete(p_id uuid, p_step text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products;
  v_shop public.shops;
begin
  select * into v_product from public.products where id = p_id;
  select * into v_shop from public.shops where id = v_product.shop_id;
  if v_product.status <> 'entwurf' and not private.product_complete(v_product, v_shop, false) then
    update public.products set status = 'entwurf', last_step = p_step where id = p_id;
    return true;
  end if;
  return false;
end;
$$;

revoke all on function private.product_to_draft_if_incomplete(uuid, text) from public;

-- A name of an option or value: 1 to 30 characters, no "#", angle brackets or control characters.
create or replace function private.variant_name(p jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text;
begin
  if p is null or jsonb_typeof(p) <> 'string' then raise exception 'invalid' using errcode = 'P0001'; end if;
  v := btrim(p #>> '{}');
  if char_length(v) not between 1 and 30 or v ~ '[#<>[:cntrl:]]' then raise exception 'invalid' using errcode = 'P0001'; end if;
  return v;
end;
$$;

revoke all on function private.variant_name(jsonb) from public;

-- A uuid from JSON (null allowed when p_nullable); 'invalid' otherwise.
create or replace function private.json_uuid(p jsonb, p_nullable boolean)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p is null or p = 'null'::jsonb then
    if p_nullable then return null; end if;
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p) <> 'string' or (p #>> '{}') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then raise exception 'invalid' using errcode = 'P0001'; end if;
  return (p #>> '{}')::uuid;
end;
$$;

revoke all on function private.json_uuid(jsonb, boolean) from public;

-- Saves the options page: options and values (new ones without id), then the variants are
-- made from them. A new or removed option makes all variants new (old ones marked deleted);
-- removing a value removes its variants; the others keep price and stock.
create or replace function private.variants_save_options(p_product public.products, v jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_options jsonb := v -> 'options';
  v_option jsonb;
  v_value jsonb;
  v_oid uuid;
  v_vid uuid;
  v_img uuid;
  v_names text[] := '{}';
  v_vnames text[];
  v_keep_options uuid[] := '{}';
  v_keep_values uuid[] := '{}';
  v_structural boolean;
  v_count integer := 1;
  v_photos integer := 0;
  v_i integer := 0;
  v_j integer;
  v_name text;
  v_draft boolean := p_product.status = 'entwurf';
begin
  if p_product.has_variants is not true or jsonb_typeof(v_options) <> 'array'
     or jsonb_array_length(v_options) not between 1 and 4 then
    raise exception 'invalid' using errcode = 'P0001';
  end if;

  -- Check everything first.
  for v_option in select e.value from jsonb_array_elements(v_options) e loop
    if jsonb_typeof(v_option) <> 'object' or jsonb_typeof(v_option -> 'values') <> 'array'
       or jsonb_array_length(v_option -> 'values') not between 1 and 20 or jsonb_typeof(v_option -> 'photos') <> 'boolean' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_name := private.variant_name(v_option -> 'name');
    if lower(v_name) = any (v_names) then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_names := v_names || lower(v_name);
    v_oid := private.json_uuid(v_option -> 'id', true);
    if v_oid is not null then
      if not exists (select 1 from public.product_options o where o.id = v_oid and o.product_id = p_product.id) or v_oid = any (v_keep_options) then
        raise exception 'conflict' using errcode = 'P0001';
      end if;
      v_keep_options := v_keep_options || v_oid;
    end if;
    if (v_option ->> 'photos')::boolean then v_photos := v_photos + 1; end if;
    v_vnames := '{}';
    for v_value in select e.value from jsonb_array_elements(v_option -> 'values') e loop
      if jsonb_typeof(v_value) <> 'object' then raise exception 'invalid' using errcode = 'P0001'; end if;
      v_name := private.variant_name(v_value -> 'name');
      if lower(v_name) = any (v_vnames) then raise exception 'invalid' using errcode = 'P0001'; end if;
      v_vnames := v_vnames || lower(v_name);
      v_vid := private.json_uuid(v_value -> 'id', true);
      if v_vid is not null then
        if v_oid is null or v_vid = any (v_keep_values)
           or not exists (select 1 from public.product_option_values x where x.id = v_vid and x.option_id = v_oid) then
          raise exception 'conflict' using errcode = 'P0001';
        end if;
        v_keep_values := v_keep_values || v_vid;
      end if;
      v_img := private.json_uuid(v_value -> 'imageId', true);
      if v_img is not null and (not (v_option ->> 'photos')::boolean
                                or not exists (select 1 from public.product_images i where i.id = v_img and i.product_id = p_product.id)) then
        raise exception 'invalid' using errcode = 'P0001';
      end if;
    end loop;
    v_count := v_count * jsonb_array_length(v_option -> 'values');
  end loop;
  if v_photos > 1 or v_count not between 2 and 100 then raise exception 'invalid' using errcode = 'P0001'; end if;

  v_structural := exists (select 1 from jsonb_array_elements(v_options) e where e.value -> 'id' is null or e.value -> 'id' = 'null'::jsonb)
               or exists (select 1 from public.product_options o where o.product_id = p_product.id and not (o.id = any (v_keep_options)));

  -- Variants that lose a value (or all, when the options change) are marked deleted.
  update public.product_variants x set deleted_at = now()
   where x.product_id = p_product.id and x.deleted_at is null
     and (v_structural or exists (select 1 from unnest(x.value_ids) u(vid) where not (u.vid = any (v_keep_values))));
  delete from public.product_options o where o.product_id = p_product.id and not (o.id = any (v_keep_options));
  delete from public.product_option_values x where x.product_id = p_product.id and not (x.id = any (v_keep_values));

  -- Options and values in their new order.
  for v_option in select e.value from jsonb_array_elements(v_options) e loop
    v_oid := private.json_uuid(v_option -> 'id', true);
    if v_oid is null then
      insert into public.product_options (product_id, name, position, photos)
      values (p_product.id, private.variant_name(v_option -> 'name'), v_i, (v_option ->> 'photos')::boolean)
      returning id into v_oid;
    else
      update public.product_options set name = private.variant_name(v_option -> 'name'), position = v_i, photos = (v_option ->> 'photos')::boolean
       where id = v_oid;
    end if;
    v_j := 0;
    for v_value in select e.value from jsonb_array_elements(v_option -> 'values') e loop
      v_vid := private.json_uuid(v_value -> 'id', true);
      v_img := case when (v_option ->> 'photos')::boolean then private.json_uuid(v_value -> 'imageId', true) end;
      if v_vid is null then
        insert into public.product_option_values (option_id, product_id, name, position, image_id)
        values (v_oid, p_product.id, private.variant_name(v_value -> 'name'), v_j, v_img);
      else
        update public.product_option_values set name = private.variant_name(v_value -> 'name'), position = v_j, image_id = v_img
         where id = v_vid;
      end if;
      v_j := v_j + 1;
    end loop;
    v_i := v_i + 1;
  end loop;

  -- The kept variants' values in the (possibly new) order of the options.
  update public.product_variants x
     set value_ids = (select array_agg(val.id order by o.position)
                        from unnest(x.value_ids) u(vid)
                        join public.product_option_values val on val.id = u.vid
                        join public.product_options o on o.id = val.option_id)
   where x.product_id = p_product.id and x.deleted_at is null;

  -- New combinations become variants: base price + surcharges; stock empty for a draft or a
  -- new set of options, 0 for new values of a published product (spec).
  insert into public.product_variants (product_id, shop_id, value_ids, price_cents, stock)
  with recursive opts as (
         select o.id, row_number() over (order by o.position) as n from public.product_options o where o.product_id = p_product.id),
       combos(n, ids) as (
         select 0::bigint, array[]::uuid[]
         union all
         select c.n + 1, c.ids || val.id
           from combos c
           join opts o on o.n = c.n + 1
           join public.product_option_values val on val.option_id = o.id)
  select p_product.id, p_product.shop_id, c.ids,
         case when private.variant_price(p_product.price_cents, c.ids) between 50 and 1000000
              then private.variant_price(p_product.price_cents, c.ids) end,
         case when v_draft or v_structural then null else 0 end
    from combos c
   where c.n = (select count(*) from opts)
     and not exists (select 1 from public.product_variants x where x.product_id = p_product.id and x.deleted_at is null and x.value_ids = c.ids);

  perform private.variants_reprice(p_product.id);
  update public.products set updated_at = now() where id = p_product.id;
  perform private.product_to_draft_if_incomplete(p_product.id, 'varianten');
end;
$$;

revoke all on function private.variants_save_options(public.products, jsonb) from public;

-- Saves the table: surcharges of the values and price (null = base price + surcharges), stock,
-- article number, active and fill quantity of every variant. The list must be exactly the
-- product's variants ('conflict' otherwise).
create or replace function private.variants_save_table(p_product public.products, v jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_id uuid;
  v_ids uuid[] := '{}';
  v_skus text[] := '{}';
  v_seen text[] := '{}';
  v_sku text;
  v_price integer;
  v_stock integer;
  v_amount numeric;
  v_active boolean;
  v_any_active boolean := false;
  v_quantity boolean := private.product_asks_quantity(p_product.category) and p_product.quantity_unit is not null;
begin
  if p_product.has_variants is not true or jsonb_typeof(v -> 'variants') <> 'array' or jsonb_typeof(v -> 'surcharges') <> 'array'
     or jsonb_array_length(v -> 'variants') not between 2 and 100 or jsonb_array_length(v -> 'surcharges') > 80 then
    raise exception 'invalid' using errcode = 'P0001';
  end if;

  -- Surcharges of the product's values.
  for v_item in select e.value from jsonb_array_elements(v -> 'surcharges') e loop
    v_id := private.json_uuid(v_item -> 'valueId', false);
    if not exists (select 1 from public.product_option_values x where x.id = v_id and x.product_id = p_product.id) then
      raise exception 'conflict' using errcode = 'P0001';
    end if;
    update public.product_option_values set surcharge_cents = nullif(private.json_int(v_item -> 'cents', -1000000, 1000000, true), 0)
     where id = v_id;
  end loop;

  -- Article numbers: none taken by another product of the shop; this product's numbers are
  -- cleared first so two variants can swap theirs.
  v_skus := array(select lower(btrim(e.value ->> 'sku')) from jsonb_array_elements(v -> 'variants') e
                   where jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> 'sku') = 'string' and btrim(e.value ->> 'sku') <> '');
  if exists (select 1 from public.product_variants x
              where x.shop_id = p_product.shop_id and x.product_id <> p_product.id and x.deleted_at is null and x.sku <> ''
                and lower(x.sku) = any (v_skus)) then
    raise exception 'sku_taken' using errcode = 'P0001';
  end if;
  update public.product_variants set sku = '' where product_id = p_product.id and deleted_at is null and sku <> '';

  for v_item in select e.value from jsonb_array_elements(v -> 'variants') e loop
    if jsonb_typeof(v_item) <> 'object' or jsonb_typeof(v_item -> 'active') <> 'boolean' or jsonb_typeof(v_item -> 'sku') <> 'string' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_id := private.json_uuid(v_item -> 'id', false);
    if v_id = any (v_ids) or not exists (select 1 from public.product_variants x where x.id = v_id and x.product_id = p_product.id and x.deleted_at is null) then
      raise exception 'conflict' using errcode = 'P0001';
    end if;
    v_ids := v_ids || v_id;
    v_price := private.json_int(v_item -> 'priceCents', 50, 1000000, true);
    v_stock := private.json_int(v_item -> 'stock', 0, 9999, true);
    v_active := (v_item ->> 'active')::boolean;
    v_sku := btrim(v_item ->> 'sku');
    if char_length(v_sku) > 40 or v_sku !~ '^[A-Za-z0-9ÄÖÜäöüß._/-]*$' or (v_sku <> '' and lower(v_sku) = any (v_seen)) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    if v_sku <> '' then v_seen := v_seen || lower(v_sku); end if;
    v_amount := null;
    if v_item -> 'quantityAmount' is not null and v_item -> 'quantityAmount' <> 'null'::jsonb then
      if not v_quantity or jsonb_typeof(v_item -> 'quantityAmount') <> 'number' then raise exception 'invalid' using errcode = 'P0001'; end if;
      v_amount := (v_item ->> 'quantityAmount')::numeric;
      if p_product.quantity_unit in ('g', 'ml') and (v_amount <> trunc(v_amount) or v_amount not between 1 and 100000) then
        raise exception 'invalid' using errcode = 'P0001';
      end if;
      if p_product.quantity_unit in ('kg', 'l') and (v_amount not between 0.01 and 1000 or v_amount <> round(v_amount, 3)) then
        raise exception 'invalid' using errcode = 'P0001';
      end if;
    end if;
    if v_active and v_stock is null then raise exception 'invalid' using errcode = 'P0001'; end if;
    v_any_active := v_any_active or v_active;
    update public.product_variants
       set price_custom = v_price is not null,
           price_cents = coalesce(v_price, case when private.variant_price(p_product.price_cents, value_ids) between 50 and 1000000
                                                then private.variant_price(p_product.price_cents, value_ids) end),
           stock = v_stock, sku = v_sku, active = v_active, quantity_amount = v_amount
     where id = v_id;
  end loop;

  if not v_any_active then raise exception 'invalid' using errcode = 'P0001'; end if;
  if (select count(*) from public.product_variants x where x.product_id = p_product.id and x.deleted_at is null) <> cardinality(v_ids) then
    raise exception 'conflict' using errcode = 'P0001';
  end if;
  perform private.variants_reprice(p_product.id);
  -- An active variant without price (surcharges below 0,50 €) keeps a published product from staying online.
  if p_product.status <> 'entwurf' and exists (select 1 from public.product_variants x
                                                where x.product_id = p_product.id and x.deleted_at is null and x.active and x.price_cents is null) then
    raise exception 'required' using errcode = 'P0001';
  end if;
  update public.products set updated_at = now() where id = p_product.id;
end;
$$;

revoke all on function private.variants_save_table(public.products, jsonb) from public;

-- Own parcels of variants (the others use the product's parcel).
create or replace function private.variants_save_parcels(p_product public.products, p_shop public.shops, v jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_id uuid;
  v_ids uuid[] := '{}';
  v_weight integer;
  v_sides integer[];
begin
  if v is null or v = 'null'::jsonb then return; end if;
  if jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 100 then raise exception 'invalid' using errcode = 'P0001'; end if;
  for v_item in select e.value from jsonb_array_elements(v) e loop
    v_id := private.json_uuid(v_item -> 'id', false);
    if v_id = any (v_ids) or not exists (select 1 from public.product_variants x where x.id = v_id and x.product_id = p_product.id and x.deleted_at is null) then
      raise exception 'conflict' using errcode = 'P0001';
    end if;
    v_ids := v_ids || v_id;
    v_weight := private.json_int(v_item -> 'weightG', 1, 100000, false);
    if jsonb_typeof(v_item -> 'sizeCm') <> 'array' or jsonb_array_length(v_item -> 'sizeCm') <> 3 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_sides := array[private.json_int(v_item -> 'sizeCm' -> 0, 1, 300, false),
                     private.json_int(v_item -> 'sizeCm' -> 1, 1, 300, false),
                     private.json_int(v_item -> 'sizeCm' -> 2, 1, 300, false)];
    if p_product.status <> 'entwurf' and p_shop.ship_enabled and not p_shop.pickup_enabled
       and exists (select 1 from public.product_variants x where x.id = v_id and x.active)
       and not private.product_fits_dhl(v_weight, v_sides[1], v_sides[2], v_sides[3]) then
      raise exception 'required' using errcode = 'P0001';
    end if;
    update public.product_variants set weight_g = v_weight, length_cm = v_sides[1], width_cm = v_sides[2], height_cm = v_sides[3]
     where id = v_id;
  end loop;
  update public.product_variants set weight_g = null, length_cm = null, width_cm = null, height_cm = null
   where product_id = p_product.id and deleted_at is null and weight_g is not null and not (id = any (v_ids));
end;
$$;

revoke all on function private.variants_save_parcels(public.products, public.shops, jsonb) from public;

-- Numbers of the own products for "Heute" and the publish check; with variants a product is
-- sold out only when no active variant has stock.
create or replace function private.shop_product_counts(p_shop public.shops)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'online', count(*) filter (where p.status = 'online'),
    'sold_out', count(*) filter (where p.status = 'online' and (
                  (p.has_variants is not true and p.stock = 0)
                  or (p.has_variants is true and not exists (select 1 from public.product_variants x
                                                             where x.product_id = p.id and x.deleted_at is null and x.active and x.stock > 0)))),
    'need_shipping', count(*) filter (where p.status <> 'entwurf' and p_shop.ship_enabled
                                       and (p.weight_g is null or p.length_cm is null or p.width_cm is null or p.height_cm is null)))
    from public.products p
   where p.shop_id = p_shop.id and p.deleted_at is null;
$$;

-- 3) Functions for the seller -----------------------------------------------------------------

-- Saves one page of "Produkt einstellen" or one area of the editor (PROJ-10, with the pages
-- of PROJ-11: ausfuehrungen, merkmale, varianten, and own parcels in versand).
create or replace function public.product_save(p_id uuid, p_step text, p_values jsonb, p_before jsonb, p_force boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
  v_shop public.shops;
  v jsonb := p_values;
  v_text text;
  v_desc text;
  v_category text;
  v_amount numeric;
  v_unit text;
  v_allergens text[];
  v_no boolean;
  v_volume numeric;
  v_price integer;
  v_stock integer;
  v_weight integer;
  v_sides integer[];
  v_tags text[];
  v_now jsonb;
begin
  select * into v_shop from public.shops where id = v_product.shop_id;
  if p_step in ('galerie', 'ueberpruefen') then
    if v_product.status = 'entwurf' then update public.products set last_step = p_step where id = v_product.id; end if;
    return;
  end if;
  if p_step is null or p_step not in ('name', 'kategorie', 'alkohol', 'lebensmittel', 'fuellmenge', 'material', 'tags', 'preis',
                                      'ausfuehrungen', 'merkmale', 'varianten', 'versand')
     or v is null or jsonb_typeof(v) <> 'object' then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  if not coalesce(p_force, false) then
    v_now := private.product_step_values(v_product, p_step);
    -- Devices from before PROJ-11 send the shipping page without the variants' parcels.
    if p_step = 'versand' and p_before is not null and not (p_before ? 'variantParcels') then v_now := v_now - 'variantParcels'; end if;
    if v_now is distinct from p_before then raise exception 'conflict' using errcode = 'P0001'; end if;
  end if;

  case p_step
  when 'name' then
    v_text := btrim(coalesce(v ->> 'name', ''));
    v_desc := btrim(coalesce(v ->> 'description', ''));
    if char_length(v_text) not between 3 and 80 or char_length(v_desc) not between 30 and 2000 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.products set name = v_text, description = v_desc where id = v_product.id;

  when 'kategorie' then
    v_category := v ->> 'category';
    if not exists (select 1 from public.crafts c where c.slug = v_category and c.is_active) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    -- Answers the new category does not ask are removed (the device asked before).
    update public.products
       set category = v_category,
           alcohol = case when private.product_asks_alcohol(v_category) then alcohol end,
           alcohol_volume = case when private.product_asks_alcohol(v_category) and private.product_needs_food(v_category) then alcohol_volume end,
           quantity_amount = case when private.product_asks_quantity(v_category) then quantity_amount end,
           quantity_unit = case when private.product_asks_quantity(v_category) then quantity_unit end,
           ingredients = case when private.product_needs_food(v_category) then ingredients else '' end,
           allergens = case when private.product_needs_food(v_category) then allergens else '{}' end,
           no_allergens = private.product_needs_food(v_category) and no_allergens
     where id = v_product.id
    returning * into v_product;
    if not private.product_asks_quantity(v_category) then
      update public.product_variants set quantity_amount = null where product_id = v_product.id and quantity_amount is not null;
    end if;
    -- A published product whose new category asks for more becomes a draft until it is complete.
    if v_product.status <> 'entwurf' and not private.product_complete(v_product, v_shop, false) then
      update public.products set status = 'entwurf', last_step = 'kategorie' where id = v_product.id;
      return;
    end if;

  when 'alkohol' then
    if not private.product_asks_alcohol(v_product.category) or jsonb_typeof(v -> 'alcohol') <> 'boolean' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.products
       set alcohol = (v ->> 'alcohol')::boolean,
           alcohol_volume = case when (v ->> 'alcohol')::boolean then alcohol_volume end
     where id = v_product.id;
    -- "Enthält Alkohol" on a published food product needs the alcohol content: draft until given.
    if v_product.status <> 'entwurf' and (v ->> 'alcohol')::boolean and private.product_needs_food(v_product.category)
       and v_product.alcohol_volume is null then
      update public.products set status = 'entwurf', last_step = 'alkohol' where id = v_product.id;
      return;
    end if;

  when 'lebensmittel' then
    if not private.product_needs_food(v_product.category) or jsonb_typeof(v -> 'allergens') <> 'array'
       or jsonb_typeof(v -> 'noAllergens') <> 'boolean' then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    select q.amount, q.unit into v_amount, v_unit from private.product_quantity(v -> 'quantity') q;
    v_text := btrim(coalesce(v ->> 'ingredients', ''));
    v_allergens := array(select jsonb_array_elements_text(v -> 'allergens'));
    v_no := (v ->> 'noAllergens')::boolean;
    if char_length(v_text) not between 3 and 1000
       or cardinality(v_allergens) <> (select count(distinct a) from unnest(v_allergens) a)
       or exists (select 1 from unnest(v_allergens) a
                   where a not in ('gluten', 'krebstiere', 'eier', 'fisch', 'erdnuesse', 'soja', 'milch', 'schalenfruechte',
                                   'sellerie', 'senf', 'sesam', 'sulfite', 'lupinen', 'weichtiere'))
       or (v_no and cardinality(v_allergens) > 0) or (not v_no and cardinality(v_allergens) = 0) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    if v_product.alcohol is true then
      if jsonb_typeof(v -> 'alcoholVolume') <> 'number' then raise exception 'invalid' using errcode = 'P0001'; end if;
      v_volume := (v ->> 'alcoholVolume')::numeric;
      if v_volume not between 0.1 and 80 or v_volume <> round(v_volume, 1) then raise exception 'invalid' using errcode = 'P0001'; end if;
    end if;
    -- A new unit makes the variants' own amounts meaningless: they follow the product again.
    if v_unit is distinct from v_product.quantity_unit then
      update public.product_variants set quantity_amount = null where product_id = v_product.id and quantity_amount is not null;
    end if;
    update public.products
       set quantity_amount = v_amount, quantity_unit = v_unit, ingredients = v_text,
           allergens = v_allergens, no_allergens = v_no, alcohol_volume = v_volume
     where id = v_product.id;

  when 'fuellmenge' then
    if not private.product_asks_quantity(v_product.category) then raise exception 'invalid' using errcode = 'P0001'; end if;
    if v -> 'quantity' is null or v -> 'quantity' = 'null'::jsonb then
      if private.product_needs_food(v_product.category) and v_product.status <> 'entwurf' then
        raise exception 'required' using errcode = 'P0001';
      end if;
      update public.products set quantity_amount = null, quantity_unit = null where id = v_product.id;
      update public.product_variants set quantity_amount = null where product_id = v_product.id and quantity_amount is not null;
    else
      select q.amount, q.unit into v_amount, v_unit from private.product_quantity(v -> 'quantity') q;
      if v_unit is distinct from v_product.quantity_unit then
        update public.product_variants set quantity_amount = null where product_id = v_product.id and quantity_amount is not null;
      end if;
      update public.products set quantity_amount = v_amount, quantity_unit = v_unit where id = v_product.id;
    end if;

  when 'material' then
    v_text := btrim(coalesce(v ->> 'material', ''));
    if char_length(v_text) > 60 then raise exception 'invalid' using errcode = 'P0001'; end if;
    update public.products set material = v_text where id = v_product.id;

  when 'tags' then
    -- Up to 10 tags of 1 to 24 characters, no "#", comma or angle brackets, none twice (any case).
    if jsonb_typeof(v -> 'tags') <> 'array' or jsonb_array_length(v -> 'tags') > 10
       or exists (select 1 from jsonb_array_elements(v -> 'tags') e where jsonb_typeof(e.value) <> 'string') then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_tags := array(select btrim(t) from jsonb_array_elements_text(v -> 'tags') with ordinality x(t, n) order by n);
    if exists (select 1 from unnest(v_tags) t where char_length(t) not between 1 and 24 or t ~ '[#,<>[:cntrl:]]')
       or cardinality(v_tags) <> (select count(distinct lower(t)) from unnest(v_tags) t) then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    update public.products set tags = v_tags where id = v_product.id;

  when 'preis' then
    v_price := private.json_int(v -> 'priceCents', 50, 1000000, false);
    v_stock := private.json_int(v -> 'stock', 0, 9999, false);
    update public.products set price_cents = v_price, stock = v_stock where id = v_product.id;
    -- PROJ-11: the base price moves every variant that follows base price + surcharges.
    perform private.variants_reprice(v_product.id);
    if v_product.status <> 'entwurf' and v_product.has_variants is true
       and exists (select 1 from public.product_variants x where x.product_id = v_product.id and x.deleted_at is null and x.active and x.price_cents is null) then
      raise exception 'required' using errcode = 'P0001';
    end if;

  when 'ausfuehrungen' then
    if jsonb_typeof(v -> 'hasVariants') <> 'boolean' then raise exception 'invalid' using errcode = 'P0001'; end if;
    if (v ->> 'hasVariants')::boolean then
      update public.products set has_variants = true where id = v_product.id;
      -- A published product without options yet waits as a draft until its variants are set.
      if private.product_to_draft_if_incomplete(v_product.id, 'merkmale') then return; end if;
    else
      -- No variants (any more): they are marked deleted, options and values removed.
      update public.product_variants set deleted_at = now() where product_id = v_product.id and deleted_at is null;
      delete from public.product_options where product_id = v_product.id;
      update public.products set has_variants = false where id = v_product.id;
      -- Price and stock are then asked again for the whole product (spec).
      if v_product.status <> 'entwurf' and v_product.has_variants is true then
        update public.products set status = 'entwurf', last_step = 'preis' where id = v_product.id;
        return;
      end if;
    end if;

  when 'merkmale' then
    perform private.variants_save_options(v_product, v);
    select * into v_product from public.products where id = v_product.id;
    if v_product.status = 'entwurf' then return; end if;

  when 'varianten' then
    perform private.variants_save_table(v_product, v);

  when 'versand' then
    v_weight := private.json_int(v -> 'weightG', 1, 100000, false);
    if jsonb_typeof(v -> 'sizeCm') <> 'array' or jsonb_array_length(v -> 'sizeCm') <> 3 then
      raise exception 'invalid' using errcode = 'P0001';
    end if;
    v_sides := array[private.json_int(v -> 'sizeCm' -> 0, 1, 300, false),
                     private.json_int(v -> 'sizeCm' -> 1, 1, 300, false),
                     private.json_int(v -> 'sizeCm' -> 2, 1, 300, false)];
    if v_product.status <> 'entwurf' and v_shop.ship_enabled and not v_shop.pickup_enabled
       and not private.product_fits_dhl(v_weight, v_sides[1], v_sides[2], v_sides[3]) then
      raise exception 'required' using errcode = 'P0001';
    end if;
    update public.products set weight_g = v_weight, length_cm = v_sides[1], width_cm = v_sides[2], height_cm = v_sides[3]
     where id = v_product.id;
    if v ? 'variantParcels' then perform private.variants_save_parcels(v_product, v_shop, v -> 'variantParcels'); end if;
  end case;

  if v_product.status = 'entwurf' then
    update public.products set last_step = p_step where id = v_product.id;
  end if;
end;
$$;

-- Stock of one variant (list), right away.
create or replace function public.product_set_variant_stock(p_variant_id uuid, p_stock integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_variant public.product_variants;
  v_product public.products;
begin
  if p_stock is null or p_stock not between 0 and 9999 then raise exception 'invalid' using errcode = 'P0001'; end if;
  select * into v_variant from public.product_variants x where x.id = p_variant_id and x.deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  v_product := private.own_product_for_update(v_variant.product_id);
  update public.product_variants set stock = p_stock where id = v_variant.id;
  update public.products set updated_at = now() where id = v_product.id;
end;
$$;

-- A draft "Kopie von …" with the given copies of the photos (uploaded before, in order); with
-- variants also options, values (photos mapped to the copies), variants with stock 1 and
-- without article numbers, and own parcels.
create or replace function public.product_duplicate(p_id uuid, p_paths text[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
  v_owner uuid := (select s.owner_id from public.shops s where s.id = v_product.shop_id);
  v_id uuid;
  v_path text;
  v_file jsonb;
  v_n integer := 0;
  v_images uuid[] := '{}';
  v_old_images uuid[];
  v_option public.product_options;
  v_oid uuid;
  v_value public.product_option_values;
  v_map jsonb := '{}';
  v_vid uuid;
begin
  if (select count(*) from public.products p where p.shop_id = v_product.shop_id and p.deleted_at is null) >= 500 then
    raise exception 'products_full' using errcode = 'P0001';
  end if;
  if coalesce(cardinality(p_paths), 0) > 10 or coalesce(cardinality(p_paths), 0) <> (select count(distinct x) from unnest(p_paths) x) then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  insert into public.products (shop_id, name, description, category, material, tags, price_cents, stock, alcohol, alcohol_volume,
                               quantity_amount, quantity_unit, ingredients, allergens, no_allergens,
                               weight_g, length_cm, width_cm, height_cm, last_step, has_variants)
  values (v_product.shop_id, left('Kopie von ' || v_product.name, 80), v_product.description, v_product.category,
          v_product.material, v_product.tags, v_product.price_cents, 1, v_product.alcohol, v_product.alcohol_volume,
          v_product.quantity_amount, v_product.quantity_unit, v_product.ingredients, v_product.allergens, v_product.no_allergens,
          v_product.weight_g, v_product.length_cm, v_product.width_cm, v_product.height_cm, 'ueberpruefen', v_product.has_variants)
  returning id into v_id;
  foreach v_path in array coalesce(p_paths, '{}') loop
    v_file := private.product_media_object(v_owner, v_path);
    insert into public.product_images (product_id, owner_id, storage_path, position, size_bytes, mime_type)
    values (v_id, v_owner, v_path, v_n, (v_file ->> 'size')::integer, v_file ->> 'mime')
    returning id into v_vid;
    v_images := v_images || v_vid;
    v_n := v_n + 1;
  end loop;

  if v_product.has_variants is true then
    v_old_images := array(select i.id from public.product_images i where i.product_id = v_product.id order by i.position);
    for v_option in select * from public.product_options o where o.product_id = v_product.id order by o.position loop
      insert into public.product_options (product_id, name, position, photos)
      values (v_id, v_option.name, v_option.position, v_option.photos) returning id into v_oid;
      for v_value in select * from public.product_option_values x where x.option_id = v_option.id order by x.position loop
        insert into public.product_option_values (option_id, product_id, name, position, surcharge_cents, image_id)
        values (v_oid, v_id, v_value.name, v_value.position, v_value.surcharge_cents,
                -- the copy of the photo at the same place (photos are copied in order)
                v_images[array_position(v_old_images, v_value.image_id)])
        returning id into v_vid;
        v_map := v_map || jsonb_build_object(v_value.id::text, v_vid);
      end loop;
    end loop;
    insert into public.product_variants (product_id, shop_id, value_ids, price_cents, price_custom, stock, sku, active,
                                         quantity_amount, weight_g, length_cm, width_cm, height_cm, created_at)
    select v_id, x.shop_id, array(select (v_map ->> id::text)::uuid from unnest(x.value_ids) with ordinality u(id, n) order by n),
           x.price_cents, x.price_custom, 1, '', x.active, x.quantity_amount, x.weight_g, x.length_cm, x.width_cm, x.height_cm,
           now() + (row_number() over (order by x.created_at, x.id)) * interval '1 microsecond'
      from public.product_variants x
     where x.product_id = v_product.id and x.deleted_at is null;
  end if;
  return v_id;
end;
$$;

-- Deletes a product: marked as deleted (orders will point to it, PROJ-15), its variants too
-- (their article numbers become free); its photos are removed, the daily cleanup deletes the files.
create or replace function public.product_delete(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
begin
  delete from public.product_images where product_id = v_product.id;
  update public.product_variants set deleted_at = now() where product_id = v_product.id and deleted_at is null;
  update public.products set deleted_at = now() where id = v_product.id;
end;
$$;

-- 4) For customers ---------------------------------------------------------------------------

-- A product that is online in a published, active shop, with its public fields only
-- (PROJ-12/13 build on this); with variants the options and the active variants (no article
-- numbers, no parcels). null otherwise.
create or replace function public.public_product(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'shop_slug', s.slug, 'name', p.name, 'description', p.description, 'category', p.category,
    'material', p.material, 'tags', to_jsonb(p.tags), 'price_cents', p.price_cents, 'stock', p.stock, 'alcohol', p.alcohol is true,
    'alcohol_volume', p.alcohol_volume, 'quantity_amount', p.quantity_amount, 'quantity_unit', p.quantity_unit,
    'ingredients', p.ingredients, 'allergens', to_jsonb(p.allergens), 'no_allergens', p.no_allergens,
    'weight_g', p.weight_g, 'length_cm', p.length_cm, 'width_cm', p.width_cm, 'height_cm', p.height_cm,
    'image_ids', coalesce((select jsonb_agg(i.id order by i.position) from public.product_images i where i.product_id = p.id), '[]'::jsonb),
    'has_variants', p.has_variants is true,
    'options', case when p.has_variants is true then coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', o.id, 'name', o.name, 'photos', o.photos,
               'values', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'image_id', v.image_id) order by v.position)
                                     from public.product_option_values v where v.option_id = o.id), '[]'::jsonb))
               order by o.position)
        from public.product_options o where o.product_id = p.id), '[]'::jsonb) else '[]'::jsonb end,
    'variants', case when p.has_variants is true then coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'value_ids', to_jsonb(x.value_ids), 'price_cents', x.price_cents,
                                          'stock', x.stock, 'quantity_amount', x.quantity_amount)
               order by x.created_at, x.id)
        from public.product_variants x where x.product_id = p.id and x.deleted_at is null and x.active), '[]'::jsonb) else '[]'::jsonb end)
    from public.products p
    join public.shops s on s.id = p.shop_id
   where p.id = p_id and p.status = 'online' and p.deleted_at is null
     and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
$$;

-- 5) Rights -----------------------------------------------------------------------------------

revoke all on function public.product_set_variant_stock(uuid, integer) from public, anon;
grant execute on function public.product_set_variant_stock(uuid, integer) to authenticated;
