# Database requirements
Live schema NOT inspected: Supabase refused access (no permission) for project hyymrfccsmsxqubfspwx. Lists below come from the frontend code.

Tables used: notifications, order_items (nested), addresses, banners, blog_posts, cart_items, categories, enquiries, newsletter_subscribers, orders, product_images, products, profiles, reviews, wishlist_items
RPCs used: admin_product_costs (see migrations), is_admin, place_order, track_order
Storage buckets named in code: category-images, product-images

## To verify
- RLS on every table above: customers only their own rows; writes to store data admin-only.
- reviews: owner UPDATE policy (needed for review editing); an edit should return to unapproved.
- Storage policies: admin-only upload and delete.

## Needed for unbuilt features (check for existing equivalents first)
- Notification read flag and preferences; default address flag.
- Return and refund tables, extra order statuses, admin-only transition RPC.
- Coupons table, with validation inside place_order.
- Server functions (Edge Functions) for account deletion, Razorpay order and webhook verification, Resend email.
