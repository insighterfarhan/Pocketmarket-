# Setup and deployment

1. Install Node.js LTS and unzip the archive.
2. Copy `.env.example` to `.env`.
3. Set the existing project URL and Supabase publishable key.
4. Run `npm install`, then `npm run dev -- --host 0.0.0.0`.
5. Add the deployed site URL and local development URL to Supabase Auth → URL Configuration.
6. Verify email confirmation and password reset templates in Supabase Auth.
7. Upload product images to the existing `product-images` bucket; it is currently public with a 5 MB limit and allows JPEG/PNG/WebP.

Deploy with any static host that supports Vite output. Build output is `dist/`.


## Homepage banner update
Apply `supabase/migrations/202612210001_banner_media_fields.sql` in the Supabase SQL Editor before using the admin banner manager. It adds optional `video_url` and `cta_label` columns to the existing `public.banners` table without replacing existing banner data. Banner media uploads use the existing `product-images` storage bucket; confirm its upload policy and file-size limits allow admin image/video uploads.

## New migration and authentication setup

Apply every SQL file in `supabase/migrations/` in numeric order. Then deploy the `track-order` Edge Function if you want to use its API endpoint; the customer UI also reads only the signed-in customer's orders through existing RLS.

For Google login, open Supabase Dashboard → Authentication → Providers → Google, enable the provider, and add the OAuth Client ID/Secret from Google Cloud Console. Add local and production callback URLs in Supabase Auth → URL Configuration. The website's Google button uses a real Supabase OAuth redirect and will not work until this is configured.

Order IDs are assigned by a PostgreSQL sequence/trigger when a row is inserted into `orders`. This does not enable checkout: payment provider order creation and webhook verification are still required before the guarded create-order function can create an order.


## Supabase environment setup (Android Termux)

This ZIP intentionally does not contain a copied API key. Run the helper from the project folder:

```bash
bash setup-env.sh
```

Paste the project's **publishable key** (or legacy anon public key) when prompted. The input is hidden and the script writes the local `.env` file. The key is not sent to this chat or printed in the terminal.

The project URL is already configured as:

`https://knlvomzivtzxyeubaszt.supabase.co`

Never paste a `service_role` key or any secret key into a `VITE_` variable. Vite variables are included in browser code.

After setup:

```bash
npm install
npm run build
npm run dev -- --host 0.0.0.0
```

The `.env` file is excluded from the ZIP and Git by design. `setup-env.sh` creates it locally.
