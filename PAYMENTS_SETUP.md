# Razorpay (server side only; NOT connected to checkout, never run against Razorpay or Supabase)
1. Before anything: confirm customers cannot insert or update `orders` directly (especially total_amount), and that order status starts as `pending`.
2. Apply `supabase/migrations/20270101000000_payments.sql`.
3. `supabase secrets set RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=... SITE_URL=https://your-domain`
4. `supabase functions deploy razorpay-order` and `supabase functions deploy razorpay-webhook --no-verify-jwt`
5. In Razorpay, add the webhook URL for events payment.captured and payment.failed.
6. Still to build: checkout button, admin view of payment status. Use test keys first.
