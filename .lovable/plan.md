# ZedShop Improvement Plan

This is a large, multi-area overhaul. I'll group the work into focused batches so each ships cleanly and you can review as we go.

## Batch A — Homepage & Product Card Fixes
- Remove the two hero images that don't fit; rework hero for stronger first impression + clear value prop.
- Add spacing between hero slider and content below.
- Fix navbar alignment (no stacked/wrapped text like "How it / works", "Sign / up") — resize labels/padding, ensure single-line pills.
- Extend homepage: add **Categories** section (before Featured), then a section per category (Featured / New / by-category rows), each with a **View All → /shop** button.
- Every `ProductCard` gets two buttons: **Add to Cart** and **Buy Now** (Buy Now = add + navigate to /checkout).
- Add stock line: "Availability: X in stock" on product cards + product detail page.

## Batch B — Admin, Discounts & Variants Bug
- Fix variants save error `foreign key constraint product_variants_product_id_fkey` — migration to set `ON DELETE CASCADE` and change the save flow to upsert (delete-then-insert in a transaction, or diff) so updating a product with existing cart/order references works.
- Admin: enable **Delete product** (with confirm dialog; only if no orders reference it, else soft-hide).
- Add `discount_percent` (0–90) column on `products`. Admin editor exposes it.
- Compute discounted price everywhere: ProductCard, product page, cart, checkout, orders. Show strike-through original + discounted price + `-XX%` badge.

## Batch C — Content, Pages & Copy
- **How It Works** page (`/how-it-works`) — dedicated route, 3 steps (Place Order → Secure Payment → Delivery), plain English. Replace all "How it works" links currently pointing at FAQ.
- **Privacy Policy** — replace current content. *(Please paste the policy text you want used — my plan assumes you'll provide it; otherwise I'll draft a standard e-commerce privacy policy tailored to ZedShop/Rwanda + Mobile Money.)*
- Add **Terms & Conditions**, **Return & Refund Policy**, **Shipping Policy** routes with clear, factual copy.
- Update Payments section: remove the "Your payment is held in ZedShop escrow…" sentence.
- Update Partnership section copy to the new wording.
- Update Footer copyright to `© 2026 ZedShop. All rights reserved.` and add links: Privacy, Terms, Returns, Shipping, FAQ, Contact, About.
- Rewrite customer-facing microcopy across homepage, navbar, product page, cart, checkout, account, tracking, empty states, error messages, and form helper text — clear, simple, reassuring English, action-oriented buttons.

## Batch D — Trust & First Impression
- Trust bar under hero: **Secure Payments · Fast Delivery · Easy Returns · Customer Support** (icons + short labels).
- "Why Shop With ZedShop" + "Our Promise" sections on homepage.
- Product detail page: specs block, delivery estimate line, return info line, reviews with **Verified Purchase** badge for reviewers who have a delivered order for that product.
- Checkout: progress indicator (Cart → Details → Payment → Confirm), security messaging near payment, accepted-methods row (MTN MoMo, Airtel Money, Visa, Mastercard logos).
- Welcome popup: small bottom-corner card on first visit (localStorage flag), on-brand emerald/amber, friendly copy, dismissible.
- No fake stats/testimonials — reviews only from real users; any counters use live DB counts or are omitted.

## Batch E — Polish
- Consistent spacing/typography pass.
- Accessibility: aria-labels on icon buttons, focus states, contrast check.
- Mobile-first review of new sections.

---

## Technical notes
- New migration: `products.discount_percent int default 0 check (between 0 and 90)`; `alter table product_variants drop constraint product_variants_product_id_fkey, add ... on delete cascade`; same for `cart_items`/`order_items` variant FKs (order_items keeps variant_id nullable + `on delete set null` to preserve order history).
- New routes: `/how-it-works`, `/privacy`, `/terms`, `/returns`, `/shipping` (some may already exist — will reuse).
- New component: `WelcomePopup`, `TrustBar`, `CategoryRow`.
- `formatPrice` helper stays as-is; add `effectivePrice(product)` helper for discount math.
- Verified Purchase = join `reviews` × `orders` (delivered) × `order_items` on user_id + product_id.

## Order of delivery
I'll ship **Batch A + B together** first (fixes the blocking variants bug and the most-visible UI issues), then B's discount UI, then **C**, then **D**, then **E**. Each batch is one round of edits you can review before the next.

## One question before I start
**Privacy Policy text** — you said "replace with the one provided," but I don't see policy text attached. Please either:
1. Paste your Privacy Policy text in the next message, or
2. Say "draft one for me" and I'll write a standard Rwanda/e-commerce/Mobile Money privacy policy for ZedShop that you can edit.

Reply with the policy (or "draft it") and any batch reordering, and I'll start with Batch A + B.
