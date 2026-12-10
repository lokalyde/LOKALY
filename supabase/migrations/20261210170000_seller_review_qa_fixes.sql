-- PROJ-6 QA BUG-2: the receipt mail after submitting is linked to the application,
-- so a failed delivery shows "Mail nicht zugestellt" in the review (like decision mails).

create or replace function public.submit_seller_application()
returns public.seller_applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_row public.seller_applications;
  v_missing text[];
  v_again boolean;
begin
  select * into v_row from public.seller_applications
   where user_id = v_uid and status in ('entwurf', 'rueckfrage')
   for update;
  if not found then raise exception 'not_editable' using errcode = 'P0001'; end if;

  if not exists (select 1 from auth.users u where u.id = v_uid and u.email_confirmed_at is not null) then
    raise exception 'email_unconfirmed' using errcode = 'P0001';
  end if;

  v_missing := private.seller_application_missing(v_row);
  if cardinality(v_missing) > 0 then
    raise exception 'incomplete' using errcode = 'P0001', detail = array_to_string(v_missing, ',');
  end if;

  update public.seller_applications
     set status = 'in_pruefung', submitted_at = now(), decided_at = null
   where id = v_row.id
   returning * into v_row;

  -- Files taken over from an earlier application are in use again: keep them.
  delete from public.trade_document_retention r
   where r.owner_id = v_uid
     and r.reason in ('rejected', 'withdrawn')
     and r.storage_path in (select f.storage_path from public.seller_application_files f where f.application_id = v_row.id);

  -- PROJ-6: copy for "Geändert seit der Rückfrage" and history entry.
  v_again := exists (select 1 from public.seller_application_submissions s where s.application_id = v_row.id);
  insert into public.seller_application_submissions (application_id, answers) values (v_row.id, private.application_answers(v_row));
  perform private.add_review_event(v_row, case when v_again then 'erneut_abgesendet' else 'abgesendet' end, null, null, null, false);

  perform private.enqueue_application_email(v_row, 'antrag_eingegangen');
  return v_row;
end;
$$;
