# Al Raouche — Website & App Plan

Lebanese restaurant · 4051 Rue des Palmiers, Sousse, Tunisia · ☎ 58 046 045
Stack: Next.js 16 (App Router, ISR on Vercel) · React 19 · Tailwind CSS v4 · Zustand · Leaflet + OpenStreetMap tiles · Sawi gateway (GraphQL)
Target: mobile-first web site, later wrapped as a mobile app with Capacitor loading the deployed site.

Legend: `[x]` done · `[ ]` to do · `(next)` planned for the API/app phase

---

## 0. Brand & logo

- [x] Cut the emblem out of the menu-cover photo (`logo.jpg`), flatten the lighting, remove paper background
- [x] Remove the "Tel: 58 046 045" ribbon (unreadable at small sizes, ages badly) and redraw the outer ring
- [x] Vectorize to SVG (`public/brand/emblem.svg`, ~105 KB, transparent) + cream variant for dark backgrounds
- [x] Transparent PNG (`public/brand/emblem.png`)
- [x] Favicon (16/32/48 on a cream disc), `icon.png` 512, `apple-icon.png` 180, maskable 512 (safe zone)
- [x] Capacitor source assets in `assets/` (`icon-only`, `icon-foreground`, `icon-background`, `splash`, `splash-dark`) for `@capacitor/assets`
- [x] Palette taken from the printed menu: ink `#3a2426`, cream `#f7f0e3`, gold `#b08a4a` (+ sumac red for promos, cedar green for veggie)
- [x] Wordmark rendered as live text (serif caps + gold tagline "Spécialités libanaises & grillades"), not raster

## 1. Foundation

- [x] Server rendering with ISR (`revalidate = 300`), `trailingSlash: true` (URLs unchanged from the former static export)
- [x] Next.js image optimization for the media bucket (`remotePatterns`), WebP, 30-day cache
- [x] Fonts via `next/font`: Fraunces (display), Manrope (body), Reem Kufi + IBM Plex Sans Arabic (Arabic)
- [x] Theme tokens in `globals.css` (`@theme`), logical properties everywhere (RTL-safe: `ms-/me-/ps-/pe-/start-/end-`)
- [x] Safe-area insets (`viewport-fit=cover`, `env(safe-area-inset-*)`), 44 px touch targets, no hover-only UI
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm build` green

## 2. Data layer (Sawi gateway)

- [x] `src/lib/data/repository.ts`: the only module pages import; reads the gateway (`SERVER_URL`, scope `ORG_ID:ETB_ID`)
      with the system token `SYS_TOKEN`, for reads only (hours, tags and blog are hidden from anonymous callers)
- [x] Catalogue in one query: categories, published articles, FR/EN/AR translations, current pricing, active discounts,
      tags, photos; delivery = the `isBillingExtra` article
- [x] Establishment (phone, address, coordinates, cover) and `WorkingHour`
- [x] Blog: posts per language (`language` + `translationOf`), categories, related dishes, reading time from the text
- [x] Answers cached 5 minutes (`CATALOG_REVALIDATE`); new dishes and posts render on their first visit
- [x] Back-office data to fill in: [docs/backend-data-changes.md](docs/backend-data-changes.md)
- [ ] English names and descriptions are still French copies in the database
- [ ] Exact restaurant coordinates: the stored pin (35.8304, 10.6046) is the geocoded Rue des Palmiers (postcode 4039, Sahloul)
- [ ] Confirm with the restaurant: hours, story copy
- [x] Site domain `https://alraouche.tn` (`NEXT_PUBLIC_SITE_URL`); `www.alraouche.tn` and `alraouche.vercel.app` redirect to it (Vercel domain redirects, 308)
- [ ] (next) On-demand revalidation webhook from the back office (instead of the 5-minute delay)

## 3. Internationalization (fr · en · ar)

- [x] Sub-path routing `/fr`, `/en`, `/ar`, static params for each locale
- [x] `/` on Vercel: server redirect (307) by `Accept-Language` (`vercel.json`): ar → `/ar/`, en → `/en/`, else `/fr/`
- [x] `/` elsewhere (Capacitor, static hosts): client redirect, saved choice first, then the browser language
- [x] `<html lang dir>` per locale, Arabic in RTL with Arabic fonts
- [x] Typed message namespaces (`src/i18n/messages/*`), FR as the reference shape
- [x] Content translated from the data (`*Translation` tables, blog per language)
- [x] Language switcher keeps the current page (blog posts jump to their translation)
- [x] Price format `12,500 DT` / `TND 12.500` / `12,500 د.ت` (Latin digits)
- [x] Language choice remembered (localStorage)

## 4. Layout & navigation

- [x] Mobile: compact top bar (logo, language, cart) + bottom tab bar (Home, Menu, Promos, Cart, More)
- [x] Desktop: sticky top navigation, wide grids, cart side panel on the menu
- [x] Footer: address, phone (tap to call), hours, page links
- [ ] Social links (accounts to provide)
- [x] Floating cart summary on mobile when the cart is not empty

## 5. Pages

- [x] **Home**: hero with emblem and tagline, quick actions (order, call, directions), category carousel,
      today's deals, signature dishes, "Can't decide? Spin the mezze wheel" random dish picker,
      story teaser, Beirut ↔ Sousse section, hours + map, blog teaser
- [x] **Menu**: sticky category chips with scroll-spy, search, tag filters, product cards with quick add
- [x] **Product page** (`/menu/[slug]`): gallery, translated description, discount badge, quantity, related dishes
- [x] **Promotions**: all discounted dishes + coupon hint
- [x] **Cart**: quantities, line totals, savings, empty state
- [x] **Checkout**: name, phone (Tunisian 8-digit check), address, notes, coupon, cash on delivery only,
      delivery fee line (billing extra 8 DT), order summary
- [x] **Order confirmation**: order reference, summary, call button
- [x] **Our story**: Raouché (Beirut's Pigeon Rocks) → Sousse, cedar, values, timeline of a day in the kitchen
- [x] **Blog**: list with categories, post page with related dishes
- [x] **Contact / Location**: interactive map, Google Maps / Waze / Apple Maps links, hours, phone, delivery info
- [ ] (next) Map tiles: OSM's free tiles are for light traffic — switch to a keyed provider (CARTO, MapTiler…) before launch
- [x] 404 page

## 6. Cart, coupon & checkout rules

- [x] Cart persisted in localStorage; items snapshot names in all 3 languages so switching language keeps the cart
- [x] Line price = sale price − active article discount (PERCENT or VALUE), never below 0
- [x] Coupon applies to the dishes subtotal (after article discounts), not to delivery
- [x] Coupons checked live against the database `vouchers` (`src/lib/vouchers.ts`): active, in date, public, minimum
      order, usage limit; PERCENTAGE, FIXED_AMOUNT, FREE_SHIPPING. Checked again when the order is placed
- [ ] (next) Usage count: the gateway does not record redemptions, so `usedCount` never increases
- [x] Cart lines refreshed from the current catalogue on the menu, cart and checkout (price, discount, photo); removed dishes dropped
- [x] Delivery: the "Livraison" article (`isBillingExtra`) added as an order line, price from the database
- [x] Payment: cash on delivery only, no online payment
- [x] Order sent with the gateway's `placeOrder` (guest), after re-checking prices on the server; on a price change the cart
      is refreshed and the customer confirms again
- [x] Coupon code and amount to collect written in the order note and `metadata` (the gateway does not apply coupons)
- [ ] (next) Coupons applied by the gateway; push notifications for order status

## 7. Quality

- [x] Every route prerendered at build and regenerated in the background (ISR), lazy images with `sizes` and fixed dimensions
- [ ] Lighthouse audit on the deployed site
- [x] Accessibility: landmarks, labels, focus styles, `prefers-reduced-motion`
- [x] SEO: per-locale metadata, `alternates.languages` (hreflang), Open Graph, restaurant JSON-LD
- [x] Browser check at 390 px, 1024 px, 1440 px, in French and Arabic (RTL)

## 8. Capacitor (next step)

- [ ] (next) `pnpm add @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`
- [ ] (next) `npx cap init "Al Raouche" tn.alraouche.app`, `server.url` = the deployed site
- [ ] (next) `npx cap add android && npx cap add ios && npx cap sync`
- [ ] (next) `npx @capacitor/assets generate` (uses `assets/`)
- [ ] (next) Status bar color `#3a2426`, splash, `tel:` / maps intents, offline fallback
