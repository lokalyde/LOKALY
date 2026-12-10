-- PROJ-5 QA fixes (2026-12-10)
-- BUG-1: uploads into the own folder were unlimited while a draft was editable.
--        Now at most 12 files per account that are not already planned for deletion;
--        uploads never added to an application are cleaned up after 24 hours.
-- BUG-2: size and type of a file entry came from the browser. The database now takes
--        them from the uploaded file itself.
-- BUG-3: applicants could read the internal id of the reviewing admin (reviewed_by).
--        The unused column is removed; PROJ-6 adds an admin-only review log instead.

-- BUG-1 ------------------------------------------------------------------------------

-- Number of files in the account folder that are still in use (not planned for deletion).
create or replace function private.trade_files_in_use(p_owner uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
    from storage.objects o
   where o.bucket_id = 'trade-documents'
     and o.name like p_owner::text || '/%'
     and not exists (select 1 from public.trade_document_retention r where r.storage_path = o.name);
$$;

revoke all on function private.trade_files_in_use(uuid) from public;
grant execute on function private.trade_files_in_use(uuid) to authenticated;

alter policy "Applicants upload application files into their own folder"
  on storage.objects
  with check (
    bucket_id = 'trade-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1
    and exists (
      select 1 from public.seller_applications a
       where a.user_id = (select auth.uid())
         and a.status in ('entwurf', 'rueckfrage')
    )
    and private.trade_files_in_use((select auth.uid())) < 12
  );

-- BUG-2 ------------------------------------------------------------------------------

create or replace function private.seller_application_file_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb;
begin
  -- Lock the application so two uploads at once cannot exceed the limit.
  perform 1 from public.seller_applications a where a.id = new.application_id for update;
  if (select count(*) from public.seller_application_files f
       where f.application_id = new.application_id and f.kind = new.kind) >= 3 then
    raise exception 'too_many_files' using errcode = '23514';
  end if;
  select o.metadata into v_meta from storage.objects o
   where o.bucket_id = 'trade-documents' and o.name = new.storage_path;
  if not found or v_meta is null or v_meta->>'size' is null then
    raise exception 'file_not_uploaded' using errcode = '23514';
  end if;
  -- Trust the stored file, not the browser (the table checks then apply to these values).
  new.size_bytes := (v_meta->>'size')::integer;
  new.mime_type := lower(coalesce(v_meta->>'mimetype', ''));
  return new;
end;
$$;

-- BUG-1: daily job also removes uploads that never became part of an application ----

create or replace function private.cleanup_seller_applications()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
begin
  -- Warn 14 days before deletion (drafts unchanged for 6 months are deleted).
  perform set_config('lokaly.keep_updated_at', 'on', true);
  for v in
    select a.id, a.user_id, a.business_name, a.updated_at from public.seller_applications a
     where a.status = 'entwurf' and a.deletion_warned_at is null
       and a.updated_at < now() - interval '6 months' + interval '14 days'
  loop
    perform private.enqueue_email(v.user_id, 'entwurf_wird_geloescht',
      jsonb_build_object('business_name', v.business_name,
                         'delete_on', to_char(greatest(v.updated_at + interval '6 months', now() + interval '14 days'), 'YYYY-MM-DD')));
    update public.seller_applications set deletion_warned_at = now() where id = v.id;
  end loop;
  perform set_config('lokaly.keep_updated_at', 'off', true);

  for v in
    select a.id, a.user_id from public.seller_applications a
     where a.status = 'entwurf'
       and a.updated_at < now() - interval '6 months'
       and a.deletion_warned_at < now() - interval '14 days'
  loop
    perform private.discard_application(v.id, v.user_id);
  end loop;

  -- Application uploads older than 24 hours that were never added to an application
  -- (aborted step, closed tab, misuse): plan them for immediate deletion.
  for v in
    select (storage.foldername(o.name))[1]::uuid as owner_id, array_agg(o.name) as paths
      from storage.objects o
     where o.bucket_id = 'trade-documents'
       and o.name ~ '^[0-9a-f-]{36}/antrag-'
       and o.created_at < now() - interval '24 hours'
       and not exists (select 1 from public.seller_application_files f where f.storage_path = o.name)
       and not exists (select 1 from public.trade_document_retention r where r.storage_path = o.name)
     group by 1
  loop
    perform private.schedule_trade_files(v.owner_id, v.paths, 'discarded', now());
  end loop;

  -- Outbox: keep finished mails 90 days for questions, then remove them.
  delete from public.email_outbox
   where status <> 'wartet' and created_at < now() - interval '90 days';
end;
$$;

revoke all on function private.cleanup_seller_applications() from public;

-- BUG-3 (contains a DROP: run by the founder in the SQL editor) ------------------------

alter table public.seller_applications drop column if exists reviewed_by;
