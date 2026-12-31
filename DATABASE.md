# Supabase inspection snapshot

Project: POCKETMARKET (`knlvomzivtzxyeubaszt`), region `ap-south-1`, PostgreSQL 17, status ACTIVE_HEALTHY.

Existing public tables inspected: `profiles`, `admin_roles`, `categories`, `products`, `product_images`, `suppliers`, `supplier_products`, `addresses`, `cart_items`, `wishlist_items`, `orders`, `order_items`, `payments`, `payment_events`, `shipments`, `banners`, `store_settings`, `enquiries`.

Current observed row counts: 7 categories; 0 profiles, products, product images, suppliers, supplier-product mappings, addresses, carts, wishlists, orders, order items, payments, payment events, shipments, banners, enquiries. (Counts are a point-in-time inspection.)

Existing storage bucket: `product-images` (public; 5 MiB upload limit; image/jpeg, image/png, image/webp).

RLS was enabled on all inspected public tables. Existing policies include public reads for visible products/categories/images/active banners and public settings with `public.%` keys; customer ownership policies for profiles, addresses, cart, wishlist and own order reads; admin policies use `private.is_admin()`; supplier tables have admin-only policies. No edge functions were deployed at inspection time. One migration existed: `20261221044111_core_schema_rls`.

Important limitations from the inspected schema: customers currently have no INSERT policy for `orders`; no order-creation/payment-verification function exists; no delivery-zone table was present; `admin_roles` is protected by admin-only RLS. The frontend respects these constraints and does not attempt client-side privilege escalation.


## Homepage banner update
Apply `supabase/migrations/202612210001_banner_media_fields.sql` in the Supabase SQL Editor before using the admin banner manager. It adds optional `video_url` and `cta_label` columns to the existing `public.banners` table without replacing existing banner data. Banner media uploads use the existing `product-images` storage bucket; confirm its upload policy and file-size limits allow admin image/video uploads.

## Additive changes included in this project update

- `categories.image_path` supports category artwork in the existing `product-images` bucket.
- `banners.starts_at` and `banners.ends_at` support optional visibility scheduling; `is_active` remains the manual enable/disable switch.
- `orders.order_number` is populated by a database trigger using the `pm_order_number_seq` sequence and formatted as `#PM01-000001`.
- The storage migration expands the existing bucket to accept MP4/WebM banner media and 30 MiB files, with authenticated admin-only writes.

These changes are source files only until the owner applies the migrations to the live Supabase project. No live database schema or rows were changed during this local ZIP edit.
