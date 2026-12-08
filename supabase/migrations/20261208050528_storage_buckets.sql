-- PROJ-1: File storage
--
-- public-media     Product, shop and logo photos. Readable by everyone (public bucket).
-- trade-documents  Trade licences (Gewerbenachweise). Private.
--                  Path convention: <owner user id>/<file name>
--                  Readable only by the owner and LOKALY admins.
--
-- Upload rules are added by the features that upload files (PROJ-5, PROJ-7, PROJ-10).
-- Deletion of trade documents happens only through the cleanup job (secret key).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('trade-documents', 'trade-documents', false, 10485760,
    array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Owners can read their own trade documents"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'trade-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Admins can read all trade documents"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'trade-documents'
    and (select private.is_admin())
  );
