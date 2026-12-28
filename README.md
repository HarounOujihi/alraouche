# Al Raouche · الروشة

Mobile-first, trilingual (fr / en / ar) website for Al Raouche, a Lebanese restaurant in Sousse.
Data comes from the Sawi gateway; deployed on Vercel, where the Capacitor app loads it. Plan and checklists: [PLAN.md](PLAN.md).

```bash
pnpm install
cp .env.example .env.local   # then fill in SYS_TOKEN
pnpm dev            # http://localhost:3000 → redirects to /fr/, /en/ or /ar/
pnpm build
pnpm lint
```

## Data

- Everything the site shows is read from the Sawi gateway (GraphQL, `SERVER_URL`) for the tenant
  `ORG_ID` / `ETB_ID`: categories, dishes, prices, discounts, tags, translations, opening hours, address, blog.
  Edit them in the back office; see [docs/backend-data-changes.md](docs/backend-data-changes.md).
- Pages only call `src/lib/data/repository.ts`. Answers are cached and pages regenerated at most every 5 minutes
  (`CATALOG_REVALIDATE`); a change in the back office shows up within that delay, without a deploy.
- Photos are served from the media bucket (`src/lib/media.ts`) through Next.js image optimization.
  Link previews use a JPEG copy from `/og-photo/…`.
- Checkout sends a guest, cash-on-delivery order with the gateway's `placeOrder` (server action
  `src/app/[locale]/checkout/actions.ts`). Prices are re-checked first; the delivery fee is the billing-extra article.
- Coupons are checked against the restaurant's `vouchers` in the database (active, in date, public, minimum order,
  usage limit; percentage, fixed amount or free delivery), when entered and again at order time. The gateway does not apply coupons,
  so the code and the amount to collect are written in the order note and metadata.

## Brand

`public/brand/emblem.svg` (vector, transparent) and `emblem-cream.svg` for dark backgrounds,
traced from the menu cover photo with the phone ribbon removed. App icons in `public/icons/`,
Capacitor source assets in `assets/` (`npx @capacitor/assets generate`).
