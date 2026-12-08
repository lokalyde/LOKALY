-- PROJ-1: Regions as data (not hard-coded), so new regions need no schema change (PROJ-40).

create table public.regions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name text not null check (char_length(name) between 1 and 100),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.regions is 'PROJ-1: Marketplace regions (e.g. Lübeck, Ostholstein). Merchants are assigned to a region in PROJ-5.';

create index regions_active_sort_idx on public.regions (is_active, sort_order);

-- keep updated_at current
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger regions_set_updated_at
  before update on public.regions
  for each row execute function private.set_updated_at();

-- Access: explicit grants (defaults are revoked) + Row Level Security
alter table public.regions enable row level security;

grant select on public.regions to anon, authenticated;
grant insert, update, delete on public.regions to authenticated;
grant select, insert, update, delete on public.regions to service_role;

create policy "Everyone can read active regions"
  on public.regions for select
  to anon, authenticated
  using (is_active);

create policy "Admins can read all regions"
  on public.regions for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can create regions"
  on public.regions for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update regions"
  on public.regions for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete regions"
  on public.regions for delete
  to authenticated
  using ((select private.is_admin()));

-- Launch regions (reference data — belongs in both Test and Live)
insert into public.regions (slug, name, sort_order) values
  ('luebeck', 'Lübeck', 10),
  ('ostholstein', 'Ostholstein', 20);
