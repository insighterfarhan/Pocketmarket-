# Testing, 31 Dec 2026
Tested (headless Chromium, local server imitating a GitHub project site, 360px and 1280px): unknown and nested URLs show the branded 404; /shop/ redirects to shop.html; about.html renders; signed-out account.html goes to sign-in; no horizontal overflow on those screens. JavaScript syntax checked.
Not tested: the live GitHub site, any live Supabase data (blocked in the test machine), home/shop loaded state, error/retry screen, signed-in account menu, admin menu, signup, checkout, orders, uploads, 390px and tablet.

## Done in this round
404 and routing, loading and recovery screens, image fallback, account menu (new), admin section menu, old CityMart text in the logo fallback.
## Not done
Full admin module list, visual store editor, coupons, analytics, theme customizer, extra order statuses and returns, variants, privacy and terms pages, service worker, security audit.
## Needs external credentials
Online payments (Razorpay), email sending (Resend).

## 2026-12-31
Local Chromium, Supabase blocked: all HTML pages and one unknown URL at 360/390/768/1280 showed no page errors or horizontal overflow (index, shop, product, blog were still loading at 0.7s; rechecked at 360 after 23s). The later product.html network-error fix passed a syntax check only.
Not tested: live Supabase, sign-in, cart with stock, checkout, admin, RLS, real Cloudflare hosting.
