-- PROJ-9: Auszahlungen einrichten (Stripe Connect).
--
-- 1) shop_payouts: Stripe status per shop (server only; never bank or ID data)
-- 2) private.stripe_events: received Stripe messages (each one counts once)
-- 3) Helpers: payout fields for the editor and the admin panel
-- 4) Editor state, publish check ("Stripe accepts payments"), public "can_sell"
-- 5) Admin detail with the payout status (read only)
-- 6) Functions for the Edge Functions "payouts" and "stripe-webhook" (secret key only)
-- 7) Mail templates for the outbox
--
-- RLS (approved by the founder 2026-12-19): shop_payouts has RLS on and no grants and no
-- policies for anon or authenticated: only the server reads and writes it; owners and
-- admins see the status through the security-definer functions below.
-- "Stripe accepts payments" = capability "transfers" is active (separate charges and
-- transfers: the account only receives money from LOKALY).
-- Section 7 (PART 2) replaces a check constraint (drop + add): Claude's Supabase tool blocks
-- drop statements, so the founder runs that part in the SQL editor. Sections 1–6 can be
-- applied with the tool.

-- 1) Status per shop -------------------------------------------------------------------------

create table public.shop_payouts (
  shop_id uuid primary key references public.shops (id) on delete cascade,
  stripe_account_id text not null unique check (stripe_account_id ~ '^acct_[A-Za-z0-9]+$'),
  charges_enabled boolean not null default false,
  payouts_enabled boolean not null default false,
  details_submitted boolean not null default false,
  requirements text[] not null default '{}',
  deadline timestamptz,
  disabled_reason text,
  -- Last 4 digits of the payout bank account (for the info mail "Bankkonto geändert").
  bank_last4 text check (bank_last4 is null or bank_last4 ~ '^[0-9A-Za-z]{4}$'),
  -- Time of the Stripe state stored here; older messages arriving late are ignored.
  stripe_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.shop_payouts is
  'PROJ-9: Stripe Connect status per shop (no bank or ID data). Server only; owners and admins read it through functions.';

create trigger shop_payouts_set_updated_at
  before update on public.shop_payouts
  for each row execute function private.set_updated_at();

alter table public.shop_payouts enable row level security;
grant select, insert, update, delete on public.shop_payouts to service_role;

-- 2) Received Stripe messages --------------------------------------------------------------------

create table private.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

comment on table private.stripe_events is 'PROJ-9: Stripe webhook messages already handled (each event id once).';
create index stripe_events_received_idx on private.stripe_events (received_at);

-- True the first time an event id is seen (null id = no event, e.g. a status refresh).
create or replace function private.first_stripe_event(p_id text, p_type text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_id is null then return true; end if;
  insert into private.stripe_events (id, type) values (p_id, coalesce(p_type, '')) on conflict (id) do nothing;
  return found;
end;
$$;

revoke all on function private.first_stripe_event(text, text) from public;

-- 3) Helpers ------------------------------------------------------------------------------------

-- Payout fields as shared/shop-editor/payouts.ts reads them (payout_*).
create or replace function private.shop_payout_fields(p_shop_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select jsonb_build_object(
       'payout_has_account', true,
       'payout_charges_enabled', p.charges_enabled,
       'payout_payouts_enabled', p.payouts_enabled,
       'payout_details_submitted', p.details_submitted,
       'payout_requirements', to_jsonb(p.requirements),
       'payout_deadline', p.deadline,
       'payout_disabled_reason', p.disabled_reason,
       -- Money waiting for "versendet"/"abgeholt" comes with PROJ-15/16.
       'payout_held_cents', 0,
       'payout_updated_at', p.stripe_synced_at)
       from public.shop_payouts p where p.shop_id = p_shop_id),
    jsonb_build_object('payout_has_account', false, 'payout_charges_enabled', false, 'payout_payouts_enabled', false,
                       'payout_details_submitted', false, 'payout_requirements', '[]'::jsonb, 'payout_held_cents', 0));
$$;

revoke all on function private.shop_payout_fields(uuid) from public;

-- Products of the shop can be bought (PROJ-12/14/15 use this).
create or replace function private.shop_can_sell(p_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.charges_enabled from public.shop_payouts p where p.shop_id = p_shop_id), false);
$$;

revoke all on function private.shop_can_sell(uuid) from public;

-- 4) Editor -------------------------------------------------------------------------------------

-- Everything the editor shows (PROJ-7, PROJ-8) plus the payout status (PROJ-9).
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
      'pickup_hold_days', v_shop.pickup_hold_days, 'pickup_note', v_shop.pickup_note)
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

-- Publishes the shop (PROJ-7); PROJ-8: shipping or pickup; PROJ-9: Stripe accepts payments.
-- Shops published before PROJ-9 stay published (no change here).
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
     or not private.shop_can_sell(v_shop.id) then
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

-- A published, active shop with its public fields only (PROJ-12/13/14 use this).
-- PROJ-8: 'shipping' and 'pickup' are null when the option is off.
-- PROJ-9: 'can_sell' = false while payouts are missing or stopped ("Zurzeit nicht bestellbar").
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
                'note', nullif(v_shop.pickup_note, '')) end,
    'can_sell', private.shop_can_sell(v_shop.id)
  );
end;
$$;

-- 5) Admin detail -----------------------------------------------------------------------------------

-- Same as PROJ-7, the shop object adds the payout status (no bank or ID data).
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
    'shop', (select jsonb_build_object('access', s.access, 'visibility', s.visibility) || private.shop_payout_fields(s.id)
               from public.shops s
              where s.owner_id = v_row.user_id and v_row.status = 'freigegeben'),
    'name_address_changed_at', (select s.name_address_changed_at from public.shops s
                                 where s.owner_id = v_row.user_id and v_row.status = 'freigegeben')
  );
end;
$$;

-- 6) Functions for the Edge Functions (secret key only) ------------------------------------------

-- Who is calling and what Stripe needs to create the account (prefill from shop + application).
-- Answer: {error: 'kein-zugang' | 'gesperrt'} or the shop with its Stripe account (if any).
create or replace function public.payouts_owner_context(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_shop public.shops;
begin
  select * into v_shop from public.shops where owner_id = p_user;
  if not found then return jsonb_build_object('error', 'kein-zugang'); end if;
  if v_shop.access <> 'aktiv' then return jsonb_build_object('error', 'gesperrt'); end if;
  return jsonb_build_object(
    'shop_id', v_shop.id,
    'stripe_account_id', (select p.stripe_account_id from public.shop_payouts p where p.shop_id = v_shop.id),
    'prefill', jsonb_build_object(
      'email', (select u.email from auth.users u where u.id = p_user),
      'name', v_shop.name,
      'street', btrim(v_shop.street || ' ' || v_shop.house_number),
      'postal_code', v_shop.postal_code,
      'city', v_shop.city,
      'phone', v_shop.phone,
      'website', v_shop.website,
      'first_name', (select a.owner_first_name from public.seller_applications a where a.id = v_shop.application_id),
      'last_name', (select a.owner_last_name from public.seller_applications a where a.id = v_shop.application_id)));
end;
$$;

-- Remembers the new Stripe account of a shop. Two devices at once: the first one wins,
-- the answer is the account to use.
create or replace function public.payouts_link_account(p_shop uuid, p_account text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_account text;
begin
  insert into public.shop_payouts (shop_id, stripe_account_id) values (p_shop, p_account)
  on conflict (shop_id) do nothing;
  select p.stripe_account_id into v_account from public.shop_payouts p where p.shop_id = p_shop;
  return v_account;
end;
$$;

-- Mail to the shop owner (first name from the application).
create or replace function private.enqueue_payout_email(p_shop_id uuid, p_template text, p_payload jsonb default '{}'::jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop public.shops;
begin
  select * into v_shop from public.shops where id = p_shop_id;
  if not found then return; end if;
  perform private.enqueue_email(v_shop.owner_id, p_template,
    jsonb_build_object('business_name', v_shop.name,
                       'first_name', (select a.owner_first_name from public.seller_applications a where a.id = v_shop.application_id))
    || coalesce(p_payload, '{}'::jsonb));
end;
$$;

revoke all on function private.enqueue_payout_email(uuid, text, jsonb) from public;

-- Stores the account state Stripe reported (webhook "account.updated" or a fresh fetch) and
-- sends the mails of the spec on changes:
--   Stripe needs something while payments go on → payout_braucht_etwas
--   payments stopped                            → payout_zahlungen_gestoppt
--   only payouts paused                         → payout_auszahlungen_pausiert
--   bank account changed (other last 4)         → payout_bankkonto_geaendert
-- p_state: charges_enabled, payouts_enabled, details_submitted, requirements[], deadline,
-- disabled_reason, bank_last4 (see supabase/functions/payouts/rules.ts).
-- Returns the payout fields of the shop (payout_*), or null for an unknown account.
create or replace function public.payouts_apply_account(p_account text, p_state jsonb, p_at timestamptz,
                                                        p_event_id text default null, p_event_type text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.shop_payouts;
  v_new public.shop_payouts;
  v_requirements text[];
begin
  select * into v_old from public.shop_payouts where stripe_account_id = p_account for update;
  if not found then return null; end if;
  if not private.first_stripe_event(p_event_id, p_event_type) then return private.shop_payout_fields(v_old.shop_id); end if;
  -- An older state arriving late changes nothing.
  if v_old.stripe_synced_at is not null and p_at < v_old.stripe_synced_at then
    return private.shop_payout_fields(v_old.shop_id);
  end if;

  select coalesce(array_agg(r order by r), '{}') into v_requirements
    from (select distinct jsonb_array_elements_text(coalesce(p_state->'requirements', '[]'::jsonb)) as r) x;

  update public.shop_payouts
     set charges_enabled = coalesce((p_state->>'charges_enabled')::boolean, false),
         payouts_enabled = coalesce((p_state->>'payouts_enabled')::boolean, false),
         details_submitted = coalesce((p_state->>'details_submitted')::boolean, false),
         requirements = v_requirements,
         deadline = nullif(p_state->>'deadline', '')::timestamptz,
         disabled_reason = nullif(p_state->>'disabled_reason', ''),
         bank_last4 = coalesce(nullif(p_state->>'bank_last4', ''), bank_last4),
         stripe_synced_at = p_at
   where shop_id = v_old.shop_id
  returning * into v_new;

  if v_old.charges_enabled and not v_new.charges_enabled then
    perform private.enqueue_payout_email(v_new.shop_id, 'payout_zahlungen_gestoppt');
  elsif v_new.charges_enabled and cardinality(v_new.requirements) > 0 and cardinality(v_old.requirements) = 0 then
    perform private.enqueue_payout_email(v_new.shop_id, 'payout_braucht_etwas', jsonb_build_object('deadline', v_new.deadline));
  end if;
  if v_old.payouts_enabled and not v_new.payouts_enabled and v_new.charges_enabled then
    perform private.enqueue_payout_email(v_new.shop_id, 'payout_auszahlungen_pausiert');
  end if;
  if v_old.bank_last4 is not null and v_new.bank_last4 is distinct from v_old.bank_last4 then
    perform private.enqueue_payout_email(v_new.shop_id, 'payout_bankkonto_geaendert', jsonb_build_object('last4', v_new.bank_last4));
  end if;

  return private.shop_payout_fields(v_new.shop_id);
end;
$$;

-- A payout to the bank failed (webhook "payout.failed"): mail with the hint to check the bank account.
create or replace function public.payouts_payout_failed(p_account text, p_amount_cents integer, p_event_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop_id uuid;
begin
  select p.shop_id into v_shop_id from public.shop_payouts p where p.stripe_account_id = p_account;
  if not found then return false; end if;
  if not private.first_stripe_event(p_event_id, 'payout.failed') then return false; end if;
  perform private.enqueue_payout_email(v_shop_id, 'payout_fehlgeschlagen', jsonb_build_object('amount_cents', p_amount_cents));
  return true;
end;
$$;

revoke all on function public.payouts_owner_context(uuid) from public, anon, authenticated;
revoke all on function public.payouts_link_account(uuid, text) from public, anon, authenticated;
revoke all on function public.payouts_apply_account(text, jsonb, timestamptz, text, text) from public, anon, authenticated;
revoke all on function public.payouts_payout_failed(text, integer, text) from public, anon, authenticated;
grant execute on function public.payouts_owner_context(uuid) to service_role;
grant execute on function public.payouts_link_account(uuid, text) to service_role;
grant execute on function public.payouts_apply_account(text, jsonb, timestamptz, text, text) to service_role;
grant execute on function public.payouts_payout_failed(text, integer, text) to service_role;

-- 7) PART 2 (SQL editor): mail templates ---------------------------------------------------------------------------------

alter table public.email_outbox drop constraint if exists email_outbox_template_check;
alter table public.email_outbox add constraint email_outbox_template_check check (template in (
  'antrag_eingegangen', 'entwurf_wird_geloescht',
  'verkaeufer_freigegeben', 'antrag_rueckfrage', 'antrag_abgelehnt', 'freigabe_entzogen', 'wieder_freigeschaltet',
  'payout_braucht_etwas', 'payout_zahlungen_gestoppt', 'payout_auszahlungen_pausiert',
  'payout_fehlgeschlagen', 'payout_bankkonto_geaendert'));
