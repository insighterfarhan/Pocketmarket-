# POCKETMARKET

Responsive React + Vite marketplace frontend connected to the existing Supabase project `knlvomzivtzxyeubaszt` (ap-south-1).

## Quick start (Android Termux)

```bash
pkg update -y && pkg upgrade -y
pkg install nodejs-lts unzip -y
unzip POCKETMARKET.zip
cd POCKETMARKET
cp .env.example .env
nano .env
npm install
npm run dev -- --host 0.0.0.0
```

Open the local URL printed by Vite. For production:

```bash
npm run build
npm run preview -- --host 0.0.0.0
```

## Environment

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`. The URL is already set to the existing project. Obtain a publishable key from Supabase Project Settings → API Keys. Only a publishable/anon key belongs in the browser. Never place a service-role/secret key in a `VITE_` variable.

## Current implementation

- Live catalogue/category/banner reads from existing Supabase tables.
- Product details and product image paths from the `product-images` bucket.
- Email/password signup, sign-in, reset email and sign-out.
- Guest cart persisted in browser local storage; quantity changes are immediate.
- Local wishlist, expandable live product search suggestions, category filtering and price sorting.
- Responsive brand-led navbar, menu drawer, footer accordions and animated mobile bottom navigation.
- Admin category image management and scheduled image/video banner controls.
- Google OAuth launch through Supabase Auth (provider setup required).
- Customer order history and secure own-account order tracking UI.
- Admin route protected by checking the existing RLS-protected `admin_roles` table.
- Admin product creation and image upload, order status updates, private supplier read view.
- Responsive mobile layout and bottom navigation.

## Not enabled yet

The database currently has no product rows or order rows. It has seven categories. Checkout is intentionally not allowed to create an order yet: the current policies do not allow customer inserts into `orders`, there is no deployed order Edge Function, delivery-zone fees are not configured in this project schema, and no payment gateway credentials/webhook verification were supplied. The Edge Function in `supabase/functions/create-order` is a guarded scaffold that refuses to create fake orders or payments.

Google sign-in depends on enabling/configuring the provider in Supabase Auth. Reviews, coupons, customer cross-account listing, full content editing and delivery management are not present in the inspected schema and are not represented as working features.

## Brand assets

`public/assets/logo/` contains the untouched original plus generated PNG presentations: primary-horizontal, icon-only, compact, light-background, dark-background-panel, favicon-source, admin-dashboard, mobile-app-icon, footer-logo and loading-screen. All are raster derivatives from the supplied logo; no hand-traced or vector SVG is claimed.


## Homepage banner update
Apply all SQL files in `supabase/migrations/` in numeric order before using category images, scheduled banners or order numbers. The migrations add optional columns, a unique atomic order-number sequence and admin-only media write policies to the existing public `product-images` bucket.


## Local Supabase setup

Run `bash setup-env.sh` in Termux and enter your Supabase publishable/anon key when prompted. The script creates the ignored local `.env` file. Do not use a service-role or secret key in frontend environment variables. See `SETUP.md`.
