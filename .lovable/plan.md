
Three big features, shipped in order. Each is landed and verified before the next starts.

## 1. Product Variants (biggest change)

**Approach:** Additive. Existing products keep working exactly as they do today. A product only uses variants if the seller/admin adds at least one variant to it. No data migration, no forced default variant.

**Database (one migration)**
- New table `product_variants`: `id`, `product_id → products`, `size` (text, nullable), `color` (text, nullable), `color_hex` (text, nullable, for swatches), `price` (numeric), `stock` (int), `sku` (text), `image_url` (text, nullable), `sort_order` (int), `created_at`.
- Extend `cart_items` and `order_items` with a nullable `variant_id → product_variants` and nullable `variant_label` (frozen "Size 39 · Red" string for order history).
- RLS: public read on `product_variants`; admin write. Standard grants.
- Trigger: on `orders` completion, decrement `product_variants.stock` for lines that have a `variant_id` (existing product stock path stays for non-variant lines).

**Admin (`/admin` → Products tab)**
- On the product editor, add a "Variants" panel below base fields.
- Table with inline add/edit/remove rows: Size · Color (+ swatch color picker) · Price · Stock · SKU · Image (optional upload). "Add variant" button appends a blank row.
- Bulk helpers: "Generate from sizes" (paste `37,38,39,40` → creates 4 rows at base price), "Duplicate row".

**Product page (`/product/$id`)**
- If the product has variants: render size buttons and color swatches. Selecting a combination updates displayed price, stock text ("Only N left"), and the main image (if the variant has one). Unavailable / OOS combinations are disabled with strikethrough.
- "Add to cart" is disabled until a valid variant is selected (when variants exist). Products without variants behave exactly as today.

**Cart & checkout**
- Cart lines show the variant label under the product name.
- Same product with two different variants = two separate cart lines (keyed by `product_id + variant_id`).
- Checkout persists `variant_id` + frozen `variant_label` into `order_items` so order history is stable even if the seller later edits the variant.

**UI/UX**
- Rounded size chips (selected = filled, disabled = strikethrough), circular color swatches with hex, subtle scale-in on selection, "Out of stock" pill on unavailable options.

## 2. Hero Slideshow

- Replace the static hero background on `/` with a rotating slideshow: 4 royalty-free Unsplash e-commerce images (shopping bags, fashion, electronics, marketplace), 5s per slide, fade transitions, infinite loop.
- Dark overlay `bg-black/50` behind the existing heading and CTA (kept fixed above the slideshow).
- First image `<link rel="preload">` in the root head; the rest lazy-load. Respects `prefers-reduced-motion` (no auto-advance).
- Fully responsive — same slideshow on mobile with smaller heading.

## 3. Multi-currency (RWF / USD / EUR)

- Currency switcher in navbar (globe icon → RWF / USD / EUR).
- On first load, fetch live rates from `exchangerate.host` (no key needed), cache in `localStorage` for 12h with USD as base.
- Selection persisted in `localStorage`, exposed via a tiny `useCurrency()` hook + `formatPrice(usd)` helper.
- Replace every hardcoded `${product.price}` across `ProductCard`, `product.$id`, `cart`, `checkout`, `admin` order lists, and account with `formatPrice(price)`.
- Underlying storage stays in USD — no schema change, no order rewrites.

## Technical details

- Variants query key: `["variants", productId]`; invalidated on admin edit.
- Cart identity changes from `productId` → `${productId}:${variantId ?? "base"}` so line dedup works.
- `fetchProducts` returns a `hasVariants` flag (computed via `count` on `product_variants`) so the card can show "From $X" for variant products.
- Slideshow uses a single `<div>` stack with `opacity` transitions (no library), driven by a `useEffect` interval that pauses on tab hide.
- Currency conversion is display-only; all writes/reads to DB stay numeric USD.

## Order of work

1. Variants migration → wait for approval → regenerate types.
2. Admin variant editor + fetchers.
3. Product page variant selector.
4. Cart/checkout/order-items wiring + stock trigger.
5. Hero slideshow.
6. Multi-currency switcher + `formatPrice` sweep.

PWA + push notifications are deferred — they need FCM/VAPID keys from you and are a separate turn.
