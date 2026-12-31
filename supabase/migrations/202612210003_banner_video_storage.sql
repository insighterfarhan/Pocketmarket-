-- Expand the existing public product-images bucket to support admin banner media.
-- Existing product images and bucket permissions are retained.
update storage.buckets
set file_size_limit = 31457280,
    allowed_mime_types = array[
      'image/jpeg','image/png','image/webp',
      'video/mp4','video/webm'
    ]
where id = 'product-images';

-- Storage writes remain admin-only. The bucket's existing public read behaviour is unchanged.
drop policy if exists "PocketMarket admins upload marketplace media" on storage.objects;
create policy "PocketMarket admins upload marketplace media"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and private.is_admin());

drop policy if exists "PocketMarket admins update marketplace media" on storage.objects;
create policy "PocketMarket admins update marketplace media"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and private.is_admin())
with check (bucket_id = 'product-images' and private.is_admin());

drop policy if exists "PocketMarket admins delete marketplace media" on storage.objects;
create policy "PocketMarket admins delete marketplace media"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and private.is_admin());
