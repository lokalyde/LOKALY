-- PROJ-5 fix: opening hours were checked by a CHECK constraint calling private.opening_hours_valid.
-- Constraints run with the rights of the signed-in user, who may not call private functions,
-- so every save failed ("permission denied"). The check now runs in the write trigger
-- (security definer) instead.

alter table public.seller_applications drop constraint seller_applications_opening_hours_check;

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

  -- Opening hours: checked here (the trigger may call the private helper, signed-in users may not).
  if new.opening_hours is not null and not private.opening_hours_valid(new.opening_hours) then
    raise exception 'invalid_opening_hours' using errcode = '23514';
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
