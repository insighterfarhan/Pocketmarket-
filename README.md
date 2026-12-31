# PocketMarket
- Customer-facing brand: PocketMarket.
- Backend: the existing CityMart Supabase project, ref `hyymrfccsmsxqubfspwx`; database names unchanged.
- Stack: static HTML, CSS and vanilla JavaScript (not yet React/Vite).
- Config: `js/config.js` / `js/supabase.js` hold public client settings only. Never add a service-role key.
- Deploy: upload the folder to any static host, or serve locally with `python -m http.server`.
- Admin: sign in as an allowlisted owner, then open the button on the Account page.

## Update 2 (partial)
Done: cross-page fade via View Transitions (supported browsers only, pages still reload), live search with typo tolerance over up to 500 products, rotating placeholders, email-initial avatar, banner swipe/drag, category alignment, smaller wishlist button with fly animation, one open footer group, darker orange footer with white text, clear missing-photo placeholder, dark drawer header.
Tested: JS syntax; 390px headless Chromium with stubbed data: typo search returned a result, one footer group open, category circles aligned, no page errors or horizontal scroll.
Not tested: live Supabase, login/avatar, banner swipe, page transitions, other screen widths, ZIP on a device.
Not done: React migration, video section, Store Editor, themes, entry animation, admin sidebar, Realtime, upload progress, account menu redesign, wishlist count badge, recent/popular searches.
External credentials: none needed for the items above.

## GitHub Pages
Put these files at the ROOT of the publishing branch or folder (index.html and 404.html must not be inside a subfolder). Settings > Pages > Deploy from a branch. No build step or environment file.
## Testing and status (31 Dec 2026)
See TESTING.md.

## Cloudflare Pages
Connect the GitHub repo. Framework: none. Build command: empty. Output directory: `/`. Serve from a domain root. No environment variables: the public Supabase URL and publishable key are in `js/config.js`. Never add a service-role key.
Razorpay and Resend are not integrated. They will need RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET and RESEND_API_KEY, kept as Supabase Edge Function secrets.
The Privacy and Terms pages are drafts: review them before launch.


## WIP2 completion pass (31 Dec 2026)

Added an admin operations area using existing frontend-referenced tables: order-derived sales summary, review moderation, blog post create/edit/delete, and newsletter subscriber search/export. These features are protected by the existing `is_admin` gate and rely on the current Supabase RLS policies. The admin dashboard also retains product/category, banner, order and enquiry tools.

### Important release limitations

This ZIP is a tested code update, not a verified production launch. The live Supabase project could not be accessed from the build environment, so the new admin modules must be checked against the live table columns and RLS policies after deployment. In particular, the blog manager expects `blog_posts` fields `title`, `slug`, `excerpt`, `content`, `cover_image_url`, `status`, `published_at`, and `created_at`; the newsletter list expects `email` and `created_at`; review moderation expects `is_approved`.

Not implemented as live features: persistent store-wide visual theme editor, customer default-address column, account deletion, read-state notification controls, returns/refunds workflow, coupon validation, Razorpay payment processing, Resend email delivery, or server-side automation. These require verified schema changes and/or provider secrets/Edge Functions. No fake UI has been added for them. See `DATABASE_REQUIREMENTS.md`.
