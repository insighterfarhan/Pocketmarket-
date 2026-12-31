# POCKETMARKET — Homepage refinement report

## Implemented in this ZIP
- Preserved the existing React/Vite/Supabase architecture and all existing routes.
- Kept the compact category rail above the hero and added desktop previous/next scroll controls.
- Replaced the duplicate post-hero category rail with a separate visual category showcase grid.
- Added Unsplash fallback images for categories without an uploaded `image_path`.
- Added a large Unsplash hero fallback when no active Supabase banner exists. Active admin-managed Supabase banners always take precedence.
- Kept banner image/video fields and added an explicit pause/play control for multi-banner autoplay.
- Changed internal banner CTA navigation to React Router links; external HTTP(S) links open separately.
- Replaced the misleading "Trending products" label (which was using the `is_best_seller` flag) with "Best sellers".
- Added a Special Offers section based only on real `discount_price` values lower than the original price.
- Added recently viewed products using local browser storage, with no database migration.
- Improved product card and product detail stock handling: missing/null stock is not automatically treated as sold out.
- Preserved inline add-to-cart quantity controls, wishlist and existing cart storage.
- Added final light-theme styling, category image tiles, responsive grids, two-column mobile products, and reduced-motion handling.
- Added `setup-env.sh` to create a local `.env` from the existing Supabase project URL and a key entered privately by the owner.

## Not added because the inspected backend does not support it
- Customer reviews: no reviews table or verified review API exists in the inspected schema.
- True trending ranking: no trending score/event aggregation exists. Best sellers use the existing `is_best_seller` field.
- Admin-managed homepage section ordering/visibility: no verified setting schema exists for this.
- App promotion: no verified app-download configuration exists.

## Supabase and environment
- Project URL retained: `https://knlvomzivtzxyeubaszt.supabase.co`.
- No database migrations were modified or applied.
- The supplied ZIP does not contain the full publishable key. The ZIP therefore does not invent or embed one.
- Run `bash setup-env.sh` locally and enter the publishable/anon public key. The helper rejects obvious secret/service-role keys and creates the ignored `.env`.
- Never put a service-role key in a `VITE_` variable.

## Verification status
- Source-level changes and file references reviewed.
- A production Vite build could not be run in this environment because the archive's `node_modules` contained empty package directories and dependency installation did not complete here.
- Do not treat build, live Supabase, admin, or browser QA as passed. Run the setup and build commands in Termux after extracting the ZIP.
