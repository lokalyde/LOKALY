-- PROJ-3: Minimum app version per platform
--
-- The app reads this table at start-up. If the installed version is older than
-- min_version, it shows "Bitte aktualisiere LOKALY" with a button to the store.
-- Readable by everyone (also without an account), changed only server-side
-- with the secret key: `npm run admin -- app-version …`.

create table public.app_versions (
  platform text primary key check (platform in ('ios', 'android')),
  min_version text not null default '0.0.0' check (min_version ~ '^\d{1,4}\.\d{1,4}\.\d{1,4}$'),
  store_url text check (store_url is null or store_url ~ '^https://[^\s]+$'),
  updated_at timestamptz not null default now()
);

comment on table public.app_versions is
  'PROJ-3: Minimum app version per platform and store link. Read by the app, changed only with the secret key.';

alter table public.app_versions enable row level security;

create trigger app_versions_set_updated_at
  before update on public.app_versions
  for each row execute function private.set_updated_at();

-- Read for everyone; no insert/update/delete through the Data API.
grant select on public.app_versions to anon, authenticated;
grant select, insert, update, delete on public.app_versions to service_role;

create policy "Everyone can read app versions"
  on public.app_versions for select
  to anon, authenticated
  using (true);

-- Start: no version is blocked.
insert into public.app_versions (platform, min_version) values ('ios', '0.0.0'), ('android', '0.0.0')
on conflict (platform) do nothing;
