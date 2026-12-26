# Al Raouche · الروشة

Mobile-first, trilingual (fr / en / ar) website for Al Raouche, a Lebanese restaurant in Sousse.
Static export (`out/`), ready to be wrapped with Capacitor. Plan and checklists: [PLAN.md](PLAN.md).

```bash
pnpm install
pnpm dev            # http://localhost:3000 → redirects to /fr/, /en/ or /ar/
pnpm build          # static site in out/
pnpm lint
```

## Data

- `src/types/schema.ts` mirrors the Prisma models of the multi-tenant API (`sawi/studio/schema.prisma`).
- `node scripts/import-soldx.mjs [export-dir]` rebuilds `src/data/seed/catalog.json` from the SoldX export
  plus `src/data/raw/menu-i18n.json` (FR/EN/AR copy), and copies images to `public/images/`.
  Discounts, tags and the delivery article (billing extra, 8 TND) are defined in that script.
- Vouchers: `src/data/seed/vouchers.ts`. Test mode (`ACCEPT_ANY_COUPON` in `src/lib/vouchers.ts`) accepts any code for 10 %.
- Pages only call `src/lib/data/repository.ts`; swap its internals for API calls later.

## Brand

`public/brand/emblem.svg` (vector, transparent) and `emblem-cream.svg` for dark backgrounds,
traced from the menu cover photo with the phone ribbon removed. App icons in `public/icons/`,
Capacitor source assets in `assets/` (`npx @capacitor/assets generate`).
