-- PROJ-1: Retention of trade documents (DSGVO)
--
-- Rule (spec PROJ-1):
--   * account closed           -> delete immediately (delete_after = now())
--   * application rejected     -> delete 30 days after the rejection
--   * new document within 30 d -> the schedule entry is removed again (PROJ-5/PROJ-6)
--
-- Features PROJ-2 (account closure) and PROJ-6 (rejection) create entries in
-- trade_document_retention via the server (secret key). The daily cleanup job
-- (Edge Function "cleanup-trade-documents") deletes due files through the
-- Storage API and writes one row per deletion to trade_document_deletion_log.
-- The document itself is gone afterwards; the log remains as evidence.
--
-- owner_id deliberately has no foreign key: entries must survive the deletion
-- of the user account they belong to.

create table public.trade_document_retention (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  storage_path text not null unique check (storage_path like owner_id::text || '/%'),
  reason text not null check (reason in ('account_closed', 'rejected')),
  delete_after timestamptz not null,
  created_at timestamptz not null default now()
);

comment on table public.trade_document_retention is
  'PROJ-1: Trade documents scheduled for deletion. Filled by PROJ-2/PROJ-6, processed daily by the cleanup job.';

create index trade_document_retention_due_idx on public.trade_document_retention (delete_after);
create index trade_document_retention_owner_idx on public.trade_document_retention (owner_id);

create table public.trade_document_deletion_log (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  storage_path text not null,
  reason text not null check (reason in ('account_closed', 'rejected')),
  scheduled_for timestamptz not null,
  deleted_at timestamptz not null default now(),
  file_was_missing boolean not null default false
);

comment on table public.trade_document_deletion_log is
  'PROJ-1: Evidence of DSGVO-compliant deletion of trade documents. Written only by the cleanup job.';

create index trade_document_deletion_log_owner_idx on public.trade_document_deletion_log (owner_id);
create index trade_document_deletion_log_deleted_at_idx on public.trade_document_deletion_log (deleted_at desc);

-- Access: only the server (service_role) writes; admins may read.
alter table public.trade_document_retention enable row level security;
alter table public.trade_document_deletion_log enable row level security;

grant select, insert, update, delete on public.trade_document_retention to service_role;
grant select, insert on public.trade_document_deletion_log to service_role;
grant select on public.trade_document_retention to authenticated;
grant select on public.trade_document_deletion_log to authenticated;

create policy "Admins can read the retention schedule"
  on public.trade_document_retention for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can read the deletion log"
  on public.trade_document_deletion_log for select
  to authenticated
  using ((select private.is_admin()));
