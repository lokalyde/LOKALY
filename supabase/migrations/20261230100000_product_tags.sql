-- PROJ-10 (2026-12-30): Tags of a product (founder's prototype): up to 10 short words that help
-- customers find it ("Handgemacht", "Ostholstein" …). Saved on their own page "tags" of
-- "Produkt einstellen" and in the editor. Row level security stays as it is; only the
-- product_* functions change the column.

alter table public.products
  add column tags text[] not null default '{}' check (cardinality(tags) <= 10);

comment on column public.products.tags is 'PROJ-10: up to 10 tags (1 to 24 characters, none twice), set by product_save step ''tags''.';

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
                          from public.product_images i where i.product_id = p.id), '[]'::jsonb));
$$;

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
    when 'tags' then jsonb_build_object('tags', to_jsonb(p.tags))
    when 'preis' then jsonb_build_object('priceCents', p.price_cents, 'stock', p.stock)
    when 'versand' then jsonb_build_object(
      'weightG', p.weight_g,
      'sizeCm', case when p.length_cm is null or p.width_cm is null or p.height_cm is null then null
                     else jsonb_build_array(p.length_cm, p.width_cm, p.height_cm) end)
  end;
$$;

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
begin
  select * into v_shop from public.shops where id = v_product.shop_id;
  if p_step in ('galerie', 'ueberpruefen') then
    if v_product.status = 'entwurf' then update public.products set last_step = p_step where id = v_product.id; end if;
    return;
  end if;
  if p_step is null or p_step not in ('name', 'kategorie', 'alkohol', 'lebensmittel', 'fuellmenge', 'material', 'tags', 'preis', 'versand')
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
  insert into public.products (shop_id, name, description, category, material, tags, price_cents, stock, alcohol, alcohol_volume,
                               quantity_amount, quantity_unit, ingredients, allergens, no_allergens,
                               weight_g, length_cm, width_cm, height_cm, last_step)
  values (v_product.shop_id, left('Kopie von ' || v_product.name, 80), v_product.description, v_product.category,
          v_product.material, v_product.tags, v_product.price_cents, 1, v_product.alcohol, v_product.alcohol_volume,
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
    'image_ids', coalesce((select jsonb_agg(i.id order by i.position) from public.product_images i where i.product_id = p.id), '[]'::jsonb))
    from public.products p
    join public.shops s on s.id = p.shop_id
   where p.id = p_id and p.status = 'online' and p.deleted_at is null
     and s.visibility = 'veroeffentlicht' and s.access = 'aktiv';
$$;
