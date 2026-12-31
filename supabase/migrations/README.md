# Supabase migrations

Apply these migrations in numeric order in Supabase SQL Editor:

1. `202612210001_banner_media_fields.sql`
2. `202612210002_order_numbers_categories_banners.sql`
3. `202612210003_banner_video_storage.sql`

The order-number trigger assigns `#PM01-000001`, `#PM01-000002`, etc. using a PostgreSQL sequence, so concurrent inserts cannot receive the same number. Existing orders are not rewritten; the first new number begins at the sequence's initial value. Existing RLS remains in force. Customers must only read their own orders under the project's existing ownership policies.

The storage migration allows admin-only upload/update/delete of images and MP4/WebM videos in the existing public `product-images` bucket and raises its file limit to 30 MiB. Public read access for product and banner media remains as configured on that bucket.

Google OAuth must also be enabled in Supabase Auth and the production/local redirect URLs must be allow-listed. Payment/order creation is not activated by these migrations; the Edge Function intentionally refuses to create unpaid orders until a real payment provider and verified webhook are configured.
