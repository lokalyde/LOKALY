-- PROJ-10: Produktverwaltung
-- Products and their photos. Owners (active access) and admins read their rows; changes only
-- through the product_* functions below. Customers only through public_product /
-- public_product_image. Photos lie in shop-media under <owner>/produkte/<id>.<ext>.

-- 1) Tables ----------------------------------------------------------------------------------

create table public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  status text not null default 'entwurf' check (status in ('entwurf', 'online', 'ausgeblendet')),
  name text not null default '' check (char_length(name) <= 80),
  description text not null default '' check (char_length(description) <= 2000),
  category text references public.crafts (slug) on update cascade,
  material text not null default '' check (char_length(material) <= 60),
  price_cents integer check (price_cents between 50 and 1000000),
  stock integer not null default 1 check (stock between 0 and 9999),
  alcohol boolean,
  alcohol_volume numeric(3, 1) check (alcohol_volume between 0.1 and 80),
  quantity_amount numeric(9, 3) check (quantity_amount > 0 and quantity_amount <= 100000),
  quantity_unit text check (quantity_unit in ('g', 'kg', 'ml', 'l')),
  ingredients text not null default '' check (char_length(ingredients) <= 1000),
  allergens text[] not null default '{}' check (cardinality(allergens) <= 14),
  no_allergens boolean not null default false,
  weight_g integer check (weight_g between 1 and 100000),
  length_cm integer check (length_cm between 1 and 300),
  width_cm integer check (width_cm between 1 and 300),
  height_cm integer check (height_cm between 1 and 300),
  last_step text check (char_length(last_step) <= 20),
  first_published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((quantity_amount is null) = (quantity_unit is null)),
  check (not (no_allergens and cardinality(allergens) > 0)),
  check (alcohol is true or alcohol_volume is null),
  check (status = 'entwurf' or (char_length(btrim(name)) >= 3 and char_length(btrim(description)) >= 30
                                and category is not null and price_cents is not null))
);

comment on table public.products is
  'PROJ-10: Products of a shop (draft, online, hidden; deleted_at = deleted). Owner with active access and admins read; changed only by the product_* functions. Customers read through public_product.';

create index products_shop_idx on public.products (shop_id, created_at desc) where deleted_at is null;
create index products_online_idx on public.products (shop_id) where status = 'online' and deleted_at is null;
create index products_category_idx on public.products (category);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

alter table public.products enable row level security;
grant select on public.products to authenticated;
grant select, insert, update, delete on public.products to service_role;
create policy "Owners read products of their active shop, admins read all"
  on public.products for select
  to authenticated
  using (
    exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid()) and s.access = 'aktiv')
    or (select private.is_admin())
  );

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null unique check (storage_path ~ ('^' || owner_id::text || '/produkte/[0-9a-f-]{36}\.(jpg|png|webp)$')),
  position integer not null default 0 check (position between 0 and 9),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz not null default now()
);

comment on table public.product_images is
  'PROJ-10: Photos of a product (1–10, the first is the title photo). Files in shop-media/<owner>/produkte. Owner with active access and admins read; changed only by the product_* functions.';

create index product_images_product_idx on public.product_images (product_id, position);
create index product_images_owner_idx on public.product_images (owner_id);

alter table public.product_images enable row level security;
grant select on public.product_images to authenticated;
grant select, insert, update, delete on public.product_images to service_role;
create policy "Owners read photos of their active shop's products, admins read all"
  on public.product_images for select
  to authenticated
  using ((owner_id = (select auth.uid()) and (select private.is_active_merchant())) or (select private.is_admin()));

-- 2) Storage: product photos in the owner's subfolder "produkte" ------------------------------

create policy "Active merchants upload product photos into their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] = 'produkte'
    and array_length(storage.foldername(name), 1) = 2
    and (select private.is_active_merchant())
  );

-- A file still used by a shop picture or a product photo may not be deleted by the owner.
create or replace function private.shop_media_in_use(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.shop_images i where i.storage_path = p_name)
      or exists (select 1 from public.product_images i where i.storage_path = p_name);
$$;

-- Daily cleanup: files no shop picture and no product photo uses, older than a day.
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
     and not exists (select 1 from public.product_images i where i.storage_path = o.name)
   order by o.created_at
   limit greatest(1, least(coalesce(p_limit, 500), 1000));
$$;

-- 3) Helpers -----------------------------------------------------------------------------------

-- An uploaded product photo in the owner's folder: size and type from the storage record.
create or replace function private.product_media_object(p_owner uuid, p_path text)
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
  if coalesce(p_path, '') !~ ('^' || p_owner::text || '/produkte/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    raise exception 'invalid_file' using errcode = 'P0001';
  end if;
  select (o.metadata ->> 'size')::bigint, o.metadata ->> 'mimetype' into v_size, v_mime
    from storage.objects o where o.bucket_id = 'shop-media' and o.name = p_path;
  if not found or v_size is null or v_size not between 1 and 10485760 or v_mime is distinct from v_expected then
    raise exception 'invalid_file' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.product_images i where i.storage_path = p_path)
     or exists (select 1 from public.shop_images i where i.storage_path = p_path) then
    raise exception 'invalid_file' using errcode = 'P0001';
  end if;
  return jsonb_build_object('size', v_size, 'mime', v_mime);
end;
$$;

revoke all on function private.product_media_object(uuid, text) from public;

-- The caller's product (not deleted), locked for the change; the shop must be active.
create or replace function private.own_product_for_update(p_id uuid)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_product public.products;
begin
  select * into v_product from public.products p
   where p.id = p_id and p.shop_id = v_shop.id and p.deleted_at is null
   for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  return v_product;
end;
$$;

revoke all on function private.own_product_for_update(uuid) from public;

-- A product in the shape of shared/products/state.ts (ProductRow).
create or replace function private.product_row(p public.products)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'status', p.status, 'name', p.name, 'description', p.description, 'category', p.category,
    'material', p.material, 'price_cents', p.price_cents, 'stock', p.stock, 'alcohol', p.alcohol,
    'alcohol_volume', p.alcohol_volume, 'quantity_amount', p.quantity_amount, 'quantity_unit', p.quantity_unit,
    'ingredients', p.ingredients, 'allergens', to_jsonb(p.allergens), 'no_allergens', p.no_allergens,
    'weight_g', p.weight_g, 'length_cm', p.length_cm, 'width_cm', p.width_cm, 'height_cm', p.height_cm,
    'last_step', p.last_step, 'first_published_at', p.first_published_at, 'updated_at', p.updated_at,
    'images', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'storage_path', i.storage_path) order by i.position)
                          from public.product_images i where i.product_id = p.id), '[]'::jsonb));
$$;

revoke all on function private.product_row(public.products) from public;

-- The values of one page as the devices send them as "state when opened" (stepBase).
create or replace function private.product_step_values(p public.products, p_step text)
returns jsonb
language sql
stable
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
    when 'preis' then jsonb_build_object('priceCents', p.price_cents, 'stock', p.stock)
    when 'versand' then jsonb_build_object(
      'weightG', p.weight_g,
      'sizeCm', case when p.length_cm is null or p.width_cm is null or p.height_cm is null then null
                     else jsonb_build_array(p.length_cm, p.width_cm, p.height_cm) end)
  end;
$$;

revoke all on function private.product_step_values(public.products, text) from public;

-- Same as asksAlcohol / needsFoodInfo / asksCosmeticQuantity in shared/products/product.ts.
create or replace function private.product_asks_alcohol(p_category text)
returns boolean language sql immutable set search_path = ''
as $$ select coalesce(p_category in ('getraenke', 'lebensmittel'), false); $$;

create or replace function private.product_needs_food(p_category text)
returns boolean language sql immutable set search_path = ''
as $$ select coalesce(p_category in ('getraenke', 'lebensmittel'), false); $$;

create or replace function private.product_asks_quantity(p_category text)
returns boolean language sql immutable set search_path = ''
as $$ select coalesce(p_category in ('getraenke', 'lebensmittel', 'naturkosmetik'), false); $$;

revoke all on function private.product_asks_alcohol(text) from public;
revoke all on function private.product_needs_food(text) from public;
revoke all on function private.product_asks_quantity(text) from public;

-- Whether a parcel fits any DHL tier of the current price list (like tierFor; without the
-- Warensendung, which is never larger). Without a price list: true (nothing to check against).
create or replace function private.product_fits_dhl(p_weight integer, p_l integer, p_w integer, p_h integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with parcel as (select array_agg(v order by v desc) as cm from unnest(array[p_l, p_w, p_h]) v),
       tiers as (
         select r.max_weight_g, array_agg(v order by v desc) as cm
           from public.shipping_rates r, unnest(array[r.max_length_cm, r.max_width_cm, r.max_height_cm]) v
          where r.valid_to is null and r.kind = 'stufe' and r.code <> 'WARENSENDUNG'
          group by r.id, r.max_weight_g)
  select not exists (select 1 from tiers)
      or exists (select 1 from tiers t, parcel p
                  where p_weight <= t.max_weight_g and p.cm[1] <= t.cm[1] and p.cm[2] <= t.cm[2] and p.cm[3] <= t.cm[3]);
$$;

revoke all on function private.product_fits_dhl(integer, integer, integer, integer) from public;

-- Everything needed for "online"; p_shipping = with the shipping data (publishing) (same rules as missingForPublish in shared/products/product.ts).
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
     and (not p_shipping or not s.ship_enabled or (
           p.weight_g is not null and p.length_cm is not null and p.width_cm is not null and p.height_cm is not null
           and (s.pickup_enabled or private.product_fits_dhl(p.weight_g, p.length_cm, p.width_cm, p.height_cm))));
$$;

revoke all on function private.product_complete(public.products, public.shops, boolean) from public;

-- A whole number within limits from a JSON value; 'invalid' otherwise.
create or replace function private.product_quantity(p jsonb)
returns table (amount numeric, unit text)
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_amount numeric;
  v_unit text;
begin
  if p is null or jsonb_typeof(p) <> 'object' or jsonb_typeof(p -> 'amount') <> 'number' then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  v_amount := (p ->> 'amount')::numeric;
  v_unit := p ->> 'unit';
  if v_unit in ('g', 'ml') then
    if v_amount <> trunc(v_amount) or v_amount not between 1 and 100000 then raise exception 'invalid' using errcode = 'P0001'; end if;
  elsif v_unit in ('kg', 'l') then
    if v_amount not between 0.01 and 1000 or v_amount <> round(v_amount, 3) then raise exception 'invalid' using errcode = 'P0001'; end if;
  else
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  return query select v_amount, v_unit;
end;
$$;

revoke all on function private.product_quantity(jsonb) from public;

-- Numbers of the own products for "Heute" and the publish check.
create or replace function private.shop_product_counts(p_shop public.shops)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'online', count(*) filter (where p.status = 'online'),
    'sold_out', count(*) filter (where p.status = 'online' and p.stock = 0),
    'need_shipping', count(*) filter (where p.status <> 'entwurf' and p_shop.ship_enabled
                                       and (p.weight_g is null or p.length_cm is null or p.width_cm is null or p.height_cm is null)))
    from public.products p
   where p.shop_id = p_shop.id and p.deleted_at is null;
$$;

revoke all on function private.shop_product_counts(public.shops) from public;

-- 4) Functions for the seller -----------------------------------------------------------------

-- All own products, newest first (also for a locked shop, to look at).
create or replace function public.product_list()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_shop public.shops;
begin
  select * into v_shop from public.shops where owner_id = v_uid;
  if not found then raise exception 'no_shop' using errcode = 'P0001'; end if;
  return coalesce((select jsonb_agg(private.product_row(p) order by p.created_at desc, p.id)
                     from public.products p where p.shop_id = v_shop.id and p.deleted_at is null), '[]'::jsonb);
end;
$$;

-- One own product.
create or replace function public.product_state(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_product public.products;
begin
  select p.* into v_product from public.products p join public.shops s on s.id = p.shop_id
   where p.id = p_id and s.owner_id = v_uid and p.deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  return private.product_row(v_product);
end;
$$;

-- A new draft with its first photo (at most 500 products per shop).
create or replace function public.product_create(p_path text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops := private.own_shop_for_update();
  v_file jsonb := private.product_media_object(v_shop.owner_id, p_path);
  v_id uuid;
begin
  if (select count(*) from public.products p where p.shop_id = v_shop.id and p.deleted_at is null) >= 500 then
    raise exception 'products_full' using errcode = 'P0001';
  end if;
  insert into public.products (shop_id, last_step) values (v_shop.id, 'galerie') returning id into v_id;
  insert into public.product_images (product_id, owner_id, storage_path, position, size_bytes, mime_type)
  values (v_id, v_shop.owner_id, p_path, 0, (v_file ->> 'size')::integer, v_file ->> 'mime');
  return v_id;
end;
$$;

-- Saves one page of "Produkt einstellen" or one area of the editor.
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
begin
  select * into v_shop from public.shops where id = v_product.shop_id;
  if p_step in ('galerie', 'ueberpruefen') then
    if v_product.status = 'entwurf' then update public.products set last_step = p_step where id = v_product.id; end if;
    return;
  end if;
  if p_step is null or p_step not in ('name', 'kategorie', 'alkohol', 'lebensmittel', 'fuellmenge', 'material', 'preis', 'versand')
     or v is null or jsonb_typeof(v) <> 'object' then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  if not coalesce(p_force, false) and private.product_step_values(v_product, p_step) is distinct from p_before then
    raise exception 'conflict' using errcode = 'P0001';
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
    else
      select q.amount, q.unit into v_amount, v_unit from private.product_quantity(v -> 'quantity') q;
      update public.products set quantity_amount = v_amount, quantity_unit = v_unit where id = v_product.id;
    end if;

  when 'material' then
    v_text := btrim(coalesce(v ->> 'material', ''));
    if char_length(v_text) > 60 then raise exception 'invalid' using errcode = 'P0001'; end if;
    update public.products set material = v_text where id = v_product.id;

  when 'preis' then
    v_price := private.json_int(v -> 'priceCents', 50, 1000000, false);
    v_stock := private.json_int(v -> 'stock', 0, 9999, false);
    update public.products set price_cents = v_price, stock = v_stock where id = v_product.id;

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
  end case;

  if v_product.status = 'entwurf' then
    update public.products set last_step = p_step where id = v_product.id;
  end if;
end;
$$;

-- Registers a photo the device uploaded (at most 10 per product).
create or replace function public.product_add_image(p_id uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
  v_owner uuid := (select s.owner_id from public.shops s where s.id = v_product.shop_id);
  v_file jsonb := private.product_media_object(v_owner, p_path);
  v_count integer;
begin
  select count(*) into v_count from public.product_images i where i.product_id = v_product.id;
  if v_count >= 10 then raise exception 'photos_full' using errcode = 'P0001'; end if;
  insert into public.product_images (product_id, owner_id, storage_path, position, size_bytes, mime_type)
  values (v_product.id, v_owner, p_path, v_count, (v_file ->> 'size')::integer, v_file ->> 'mime');
  update public.products set updated_at = now() where id = v_product.id;
end;
$$;

-- Removes a photo and answers its file path (the device deletes the file).
-- A published product keeps at least one photo.
create or replace function public.product_remove_image(p_image_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_image public.product_images;
  v_product public.products;
begin
  select * into v_image from public.product_images i where i.id = p_image_id;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  v_product := private.own_product_for_update(v_image.product_id);
  if v_product.status <> 'entwurf' and (select count(*) from public.product_images i where i.product_id = v_product.id) <= 1 then
    raise exception 'needs_photo' using errcode = 'P0001';
  end if;
  delete from public.product_images where id = v_image.id;
  update public.product_images i set position = o.n - 1
    from (select id, row_number() over (order by position, created_at) as n from public.product_images where product_id = v_product.id) o
   where i.id = o.id;
  update public.products set updated_at = now() where id = v_product.id;
  return v_image.storage_path;
end;
$$;

-- New order of the photos: p_ids must be exactly the product's photos, else 'conflict'.
create or replace function public.product_reorder_images(p_id uuid, p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
begin
  if p_ids is null or cardinality(p_ids) <> (select count(distinct x) from unnest(p_ids) x)
     or (select array_agg(i.id order by i.id) from public.product_images i where i.product_id = v_product.id)
        is distinct from (select array_agg(x order by x) from unnest(p_ids) x) then
    raise exception 'conflict' using errcode = 'P0001';
  end if;
  update public.product_images i set position = o.n - 1
    from unnest(p_ids) with ordinality as o(id, n)
   where i.id = o.id;
  update public.products set updated_at = now() where id = v_product.id;
end;
$$;

-- "Veröffentlichen": checks everything (shipping data only if the shop ships).
create or replace function public.product_publish(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
  v_shop public.shops;
begin
  if v_product.status <> 'entwurf' then return; end if;
  select * into v_shop from public.shops where id = v_product.shop_id;
  if not private.product_complete(v_product, v_shop, true) then raise exception 'missing' using errcode = 'P0001'; end if;
  update public.products
     set status = 'online', last_step = 'fertig', first_published_at = coalesce(first_published_at, now())
   where id = v_product.id;
end;
$$;

create or replace function public.product_set_hidden(p_id uuid, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
begin
  if v_product.status = 'entwurf' or p_hidden is null then raise exception 'invalid' using errcode = 'P0001'; end if;
  update public.products set status = case when p_hidden then 'ausgeblendet' else 'online' end where id = v_product.id;
end;
$$;

create or replace function public.product_set_stock(p_id uuid, p_stock integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products := private.own_product_for_update(p_id);
begin
  if p_stock is null or p_stock not between 0 and 9999 then raise exception 'invalid' using errcode = 'P0001'; end if;
  update public.products set stock = p_stock where id = v_product.id;
end;
$$;

-- A draft "Kopie von …" with the given copies of the photos (uploaded before, in order).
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
begin
  if (select count(*) from public.products p where p.shop_id = v_product.shop_id and p.deleted_at is null) >= 500 then
    raise exception 'products_full' using errcode = 'P0001';
  end if;
  if coalesce(cardinality(p_paths), 0) > 10 or coalesce(cardinality(p_paths), 0) <> (select count(distinct x) from unnest(p_paths) x) then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  insert into public.products (shop_id, name, description, category, material, price_cents, stock, alcohol, alcohol_volume,
                               quantity_amount, quantity_unit, ingredients, allergens, no_allergens,
                               weight_g, length_cm, width_cm, height_cm, last_step)
  values (v_product.shop_id, left('Kopie von ' || v_product.name, 80), v_product.description, v_product.category,
          v_product.material, v_product.price_cents, 1, v_product.alcohol, v_product.alcohol_volume,
          v_product.quantity_amount, v_product.quantity_unit, v_product.ingredients, v_product.allergens, v_product.no_allergens,
          v_product.weight_g, v_product.length_cm, v_product.width_cm, v_product.height_cm, 'ueberpruefen')
  returning id into v_id;
  foreach v_path in array coalesce(p_paths, '{}') loop
    v_file := private.product_media_object(v_owner, v_path);
    insert into public.product_images (product_id, owner_id, storage_path, position, size_bytes, mime_type)
    values (v_id, v_owner, v_path, v_n, (v_file ->> 'size')::integer, v_file ->> 'mime');
    v_n := v_n + 1;
  end loop;
  return v_id;
end;
$$;

-- Deletes a product: marked as deleted (orders will point to it, PROJ-15); its photos are
-- removed, the daily cleanup deletes the files.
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
  update public.products set deleted_at = now() where id = v_product.id;
end;
$$;

-- 5) For customers ---------------------------------------------------------------------------

-- A product that is online in a published, active shop, with its public fields only
-- (PROJ-12/13 build on this). null otherwise.
create or replace function public.public_product(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'shop_slug', s.slug, 'name', p.name, 'description', p.description, 'category', p.category,
    'material', p.material, 'price_cents', p.price_cents, 'stock', p.stock, 'alcohol', p.alcohol is true,
    'alcohol_volume', p.alcohol_volume, 'quantity_amount', p.quantity_amount, 'quantity_unit', p.quantity_unit,
    'ingredients', p.ingredients, 'allergens', to_jsonb(p.allergens), 'no_allergens', p.no_allergens,
    'weight_g', p.weight_g, 'length_cm', p.length_cm, 'width_cm', p.width_cm, 'height_cm', p.height_cm,
    'image_ids', coalesce((select jsonb_agg(i.id order by i.position) from public.product_images i where i.product_id = p.id), '[]'::jsonb))
    from public.products p
    join public.shops s on s.id = p.shop_id
   where p.id = p_id and p.status = 'online' and p.deleted_at is null
     and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
$$;

-- File of a public product photo, for the address /produkt-bilder/<id>.
create or replace function public.public_product_image(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('path', i.storage_path, 'mime', i.mime_type)
    from public.product_images i
    join public.products p on p.id = i.product_id
    join public.shops s on s.id = p.shop_id
   where i.id = p_id and p.status = 'online' and p.deleted_at is null
     and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
$$;


-- 6) Shop: publishing needs a product online; the editor state carries the product numbers ----

-- As in PROJ-9, plus: at least one product online (PROJ-10).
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
     or not (v_shop.ship_enabled or v_shop.pickup_enabled)
     or not private.shop_can_sell(v_shop.id)
     or not exists (select 1 from public.products p where p.shop_id = v_shop.id and p.status = 'online' and p.deleted_at is null) then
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

-- As in PROJ-8/9 and the location, plus 'products': online, sold_out, need_shipping (PROJ-10).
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
    'products', private.shop_product_counts(v_shop),
    'today', v_today
  );
end;
$$;

-- 7) Grants ------------------------------------------------------------------------------------

revoke all on function public.product_list() from public, anon;
revoke all on function public.product_state(uuid) from public, anon;
revoke all on function public.product_create(text) from public, anon;
revoke all on function public.product_save(uuid, text, jsonb, jsonb, boolean) from public, anon;
revoke all on function public.product_add_image(uuid, text) from public, anon;
revoke all on function public.product_remove_image(uuid) from public, anon;
revoke all on function public.product_reorder_images(uuid, uuid[]) from public, anon;
revoke all on function public.product_publish(uuid) from public, anon;
revoke all on function public.product_set_hidden(uuid, boolean) from public, anon;
revoke all on function public.product_set_stock(uuid, integer) from public, anon;
revoke all on function public.product_duplicate(uuid, text[]) from public, anon;
revoke all on function public.product_delete(uuid) from public, anon;
revoke all on function public.public_product(uuid) from public;
revoke all on function public.public_product_image(uuid) from public;

grant execute on function public.product_list() to authenticated;
grant execute on function public.product_state(uuid) to authenticated;
grant execute on function public.product_create(text) to authenticated;
grant execute on function public.product_save(uuid, text, jsonb, jsonb, boolean) to authenticated;
grant execute on function public.product_add_image(uuid, text) to authenticated;
grant execute on function public.product_remove_image(uuid) to authenticated;
grant execute on function public.product_reorder_images(uuid, uuid[]) to authenticated;
grant execute on function public.product_publish(uuid) to authenticated;
grant execute on function public.product_set_hidden(uuid, boolean) to authenticated;
grant execute on function public.product_set_stock(uuid, integer) to authenticated;
grant execute on function public.product_duplicate(uuid, text[]) to authenticated;
grant execute on function public.product_delete(uuid) to authenticated;
grant execute on function public.public_product(uuid) to anon, authenticated;
grant execute on function public.public_product_image(uuid) to anon, authenticated;
