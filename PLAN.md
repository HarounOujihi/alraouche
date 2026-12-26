# Al Raouche — Website & App Plan

Lebanese restaurant · 4051 Rue des Palmiers, Sousse, Tunisia · ☎ 58 046 045
Stack: Next.js 16 (App Router, static export) · React 19 · Tailwind CSS v4 · Zustand · Leaflet + OpenStreetMap tiles
Target: mobile-first web site, later wrapped as a mobile app with Capacitor (`out/` = `webDir`).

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

- [x] `output: 'export'`, `trailingSlash: true`, `images.unoptimized` (Capacitor-compatible, no server)
- [x] `cacheComponents` / `partialPrefetching` disabled (not supported with static export)
- [x] Fonts via `next/font`: Fraunces (display), Manrope (body), Reem Kufi + IBM Plex Sans Arabic (Arabic)
- [x] Theme tokens in `globals.css` (`@theme`), logical properties everywhere (RTL-safe: `ms-/me-/ps-/pe-/start-/end-`)
- [x] Safe-area insets (`viewport-fit=cover`, `env(safe-area-inset-*)`), 44 px touch targets, no hover-only UI
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm build` green

## 2. Data layer (static now, SoldX/Sawi API next)

- [x] Types mirroring `sawi/studio/schema.prisma` (`src/types/schema.ts`): Organization, Establishment, Currency,
      WorkingHour, Category, CategoryTranslation, Article, ArticleTranslation, ArticleCategories, Pricing, Tax,
      Discount, Media, Unit, Tag, ArticleTag, Voucher, BlogPost, BlogPostCategory, BlogPostRelatedArticles,
      Cart, CartItem, Header, Movement
- [x] Import script `scripts/import-soldx.mjs`: SoldX export JSON + translations → `src/data/seed/catalog.json`, images → `public/images/`
- [x] FR/EN/AR copy for 13 categories and 100 articles (`ArticleTranslation`, `CategoryTranslation`)
- [x] Delivery article "Livraison" with `isBillingExtra: true`, price 8.000 TND
- [x] Article discounts (`Discount`, PERCENT and VALUE) on a selection of dishes
- [x] Tags (signature, spicy, vegetarian, sharing, best-seller) via `Tag` / `ArticleTag`
- [x] Vouchers (`Voucher`): a few named codes + **test mode: any code is accepted** (10 %)
- [x] Blog: 4 posts × 3 languages (`BlogPost.language` + `translationOf`), per-language `BlogPostCategory`
- [x] Working hours (`WorkingHour`) — **placeholder hours (11:00–00:00, Fri–Sat until 01:00), to confirm with the restaurant**
- [ ] Exact restaurant coordinates: current pin (35.8304, 10.6046) is the geocoded Rue des Palmiers (postcode 4039, Sahloul); used by the map, JSON-LD and Waze/Apple links
- [ ] Confirm with the restaurant: hours, email, site domain (`NEXT_PUBLIC_SITE_URL`, default `https://alraouche.vercel.app`), story copy
- [x] `src/lib/data/repository.ts`: the only module pages import; async functions with the API's shapes
- [ ] (next) Swap repository internals for `fetch()` to the multi-tenant API (`idOrg`/`idEtb` = `al-raouche`)
- [ ] (next) Re-validate prices and vouchers server-side at order time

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
- [x] Voucher types: PERCENTAGE, FIXED_AMOUNT (with `minOrderAmount`), FREE_SHIPPING
- [x] Test mode: any non-empty code → 10 % (flag `ACCEPT_ANY_COUPON` in `src/lib/vouchers.ts`)
- [x] Delivery: the "Livraison" article (`isBillingExtra`) added as an order line, 8.000 TND
- [x] Payment: cash on delivery only, no online payment
- [x] Order built with the API shapes (`Header` docType ORDER + `Movement[]`), stored locally for now
- [ ] (next) POST the order to the API; push notifications for order status

## 7. Quality

- [x] Static HTML for every route (346 pages), lazy images with `sizes` and fixed dimensions
- [ ] Lighthouse audit on the deployed site
- [x] Accessibility: landmarks, labels, focus styles, `prefers-reduced-motion`
- [x] SEO: per-locale metadata, `alternates.languages` (hreflang), Open Graph, restaurant JSON-LD
- [x] Browser check at 390 px, 1024 px, 1440 px, in French and Arabic (RTL)

## 8. Capacitor (next step)

- [ ] (next) `pnpm add @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`
- [ ] (next) `npx cap init "Al Raouche" tn.alraouche.app --web-dir out`
- [ ] (next) `pnpm build && npx cap add android && npx cap add ios && npx cap sync`
- [ ] (next) `npx @capacitor/assets generate` (uses `assets/`)
- [ ] (next) Status bar color `#3a2426`, splash, `tel:` / maps intents, offline fallback
