#!/usr/bin/env node
/**
 * Builds the static seed (`src/data/seed/catalog.json`) from the SoldX export and
 * the FR/EN/AR copy. Output rows use the Prisma model shapes of the Sawi API so
 * the repository can later read the same objects from the API.
 *
 *   node scripts/import-soldx.mjs [path/to/al-raouche-export-dir]
 *
 * Images are copied to `public/images/{categories,products}`.
 */
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = resolve(process.argv[2] ?? "/home/haroun/Downloads/soldx/al-raouche");
const exp = JSON.parse(readFileSync(join(srcDir, "al-raouche.json"), "utf8"));
const i18n = JSON.parse(readFileSync(join(root, "src/data/raw/menu-i18n.json"), "utf8"));

const ORG = "org-al-raouche";
const ETB = "al-raouche";
const LANGS = ["FR", "EN", "AR"];
const scope = { idOrg: ORG, idEtb: ETB };
const CREATED = "2026-12-01T00:00:00.000Z";

/** Delivery is billed as an article (isBillingExtra) — cash on delivery only. */
const DELIVERY_PRICE = 8;

/** Product slugs flagged as add-ons (shown as extras, not as dishes). */
const EXTRA_CATEGORIES = new Set(["extras-desserts", "dose"]);
const NOT_EXTRA = new Set(["croissant", "pain-au-chocolat"]);

/** Tags (Tag / ArticleTag). `name` is EN, `nameFr` FR, AR lives in the UI dictionary. */
const TAGS = [
  { slug: "signature", name: "Signature", nameFr: "Signature", group: "feature" },
  { slug: "best-seller", name: "Best seller", nameFr: "Best-seller", group: "feature" },
  { slug: "spicy", name: "Spicy", nameFr: "Épicé", group: "taste" },
  { slug: "vegetarian", name: "Vegetarian", nameFr: "Végétarien", group: "diet" },
  { slug: "sharing", name: "To share", nameFr: "À partager", group: "audience" },
];
const TAGGED = {
  signature: [
    "sandwich-raoucha",
    "plateau-familial-special-roucha",
    "plateau-royale-grillades-de-luxe",
    "grillade-mixte-mix-grill",
    "hommos-shawarma",
    "man-ouche-zaatar",
    "arayes-kafta",
    "lebanese-cafe",
  ],
  "best-seller": [
    "sandwich-shawarma-poulet",
    "hommos-hummus",
    "fattouche",
    "plat-shawarma-mix",
    "shish-taouk-poulet-marine",
    "tabbouleh-taboule-libanais",
    "sandwich-falafel",
    "the-aux-pignons",
  ],
  spicy: [
    "batata-harra",
    "man-ouche-piquante-harra",
    "man-ouche-harra-avec-fromage",
    "salade-mechouia",
    "sandwich-raoucha",
  ],
  vegetarian: [
    "batata-harra",
    "fattouche",
    "feuilles-de-vigne-warak-enab",
    "frites-de-pomme-de-terre",
    "hommos-hummus",
    "rkakat-fromage",
    "salade-mechouia",
    "sauce-a-l-ail",
    "soupe-de-lentilles",
    "tabbouleh-taboule-libanais",
    "man-ouche-fromage",
    "man-ouche-zaatar",
    "man-ouche-mixte-fromage-et-thym",
    "man-ouche-piquante-harra",
    "man-ouche-harra-avec-fromage",
    "sandwich-batata",
    "sandwich-falafel",
    "pizza-4-fromages",
    "pizza-margherita",
    "pizza-vegetarienne",
    "plat-de-mamie",
    "plat-falafel",
    "riz-aux-legumes",
  ],
  sharing: [
    "plateau-familial-special-roucha",
    "plateau-royale-grillades-de-luxe",
    "grillade-mixte-mix-grill",
    "12-pieces-a-la-demande",
    "hommos-viande",
  ],
};

/** Article discounts (Discount). PERCENT = %, VALUE = TND off the unit price. */
const DISCOUNTS = [
  { slug: "plateau-familial-special-roucha", profitType: "PERCENT", value: 15 },
  { slug: "grillade-mixte-mix-grill", profitType: "VALUE", value: 7 },
  { slug: "sandwich-raoucha", profitType: "PERCENT", value: 20 },
  { slug: "hommos-shawarma", profitType: "PERCENT", value: 10 },
  { slug: "pizza-shawarma-poulet", profitType: "VALUE", value: 4 },
  { slug: "man-ouche-zaatar", profitType: "PERCENT", value: 20 },
  { slug: "plat-shawarma-mix", profitType: "PERCENT", value: 10 },
  { slug: "arayes-kafta", profitType: "VALUE", value: 2.5 },
  { slug: "the-aux-pignons", profitType: "PERCENT", value: 15 },
  { slug: "jus-de-fraise", profitType: "VALUE", value: 1.5 },
];
const DISCOUNT_START = "2026-12-01T00:00:00.000Z";
// 23:59:59 in Tunis (UTC+1)
const DISCOUNT_END = "2027-03-31T22:59:59.000Z";

const unit = { id: "unit-unite", ...scope, reference: "U", designation: "Unité" };
const tax = { id: "tax-0", ...scope, reference: "TVA0", designation: "Exonéré", value: 0, taxType: "TVA" };

const out = {
  generatedAt: new Date().toISOString(),
  source: exp.source,
  units: [unit],
  taxes: [tax],
  categories: [],
  categoryTranslations: [],
  articles: [],
  articleTranslations: [],
  articleCategories: [],
  pricings: [],
  discounts: [],
  medias: [],
  tags: [],
  articleTags: [],
};

const copy = (path) => {
  const target = join(root, "public", path);
  mkdirSync(dirname(target), { recursive: true });
  cpSync(join(srcDir, path), target);
  return `/${path}`;
};

const slugToId = new Map();

function addArticle(p, sortIndex, { categorySlug, isBillingExtra = false, price } = {}) {
  const tr = i18n.articles[p.id];
  const images = p.images.map((img) => copy(img.path));
  const isExtra = EXTRA_CATEGORIES.has(categorySlug) && !NOT_EXTRA.has(p.slug);
  slugToId.set(p.slug, p.id);
  out.articles.push({
    id: p.id,
    ...scope,
    idParent: null,
    isSubArticle: false,
    isPublish: p.published,
    reference: p.reference,
    slug: p.slug,
    designation: p.name,
    details: null,
    sortIndex,
    saleUnit: unit.id,
    productType: isBillingExtra ? "SERVICE" : "PHYSICAL_PRODUCT",
    isExtra,
    isBillingExtra,
    stockManagement: "IN_STOCK",
    media: images[0] ?? null,
    gallery: images.slice(1),
    description: tr?.FR.description ?? p.description,
    shortDescription: tr?.FR.shortDescription ?? p.shortDescription,
  });
  images.forEach((path, i) =>
    out.medias.push({
      id: `media-${p.id}-${i}`,
      path,
      type: "IMAGE",
      ...scope,
      sortIndex: i,
      isDefault: i === 0,
      idArticle: p.id,
      idCategory: null,
    }),
  );
  if (tr) {
    for (const language of LANGS) {
      out.articleTranslations.push({
        id: `atr-${p.id}-${language}`,
        idArticle: p.id,
        language,
        designation: tr[language].designation,
        description: tr[language].description,
        details: null,
        shortDescription: tr[language].shortDescription,
        metaTitle: null,
        metaDescription: null,
      });
    }
  }
  out.pricings.push({
    id: `price-${p.id}`,
    ...scope,
    idArticle: p.id,
    idTax: tax.id,
    profitType: "VALUE",
    profitMargin: 0,
    salePrice: price ?? p.price.withTax,
    effectDate: CREATED,
  });
}

for (const c of exp.categories) {
  const tr = i18n.categories[c.id];
  const image = c.images[0] ? copy(c.images[0].path) : null;
  out.categories.push({
    id: c.id,
    ...scope,
    idParent: null,
    reference: c.reference,
    slug: c.slug,
    designation: c.name,
    isSubCategory: false,
    logo: null,
    image,
    description: tr.FR.description,
    shortDescription: tr.FR.shortDescription,
    sortIndex: out.categories.length,
  });
  for (const language of LANGS) {
    out.categoryTranslations.push({
      id: `ctr-${c.id}-${language}`,
      idCategory: c.id,
      language,
      designation: tr[language].designation,
      description: tr[language].description,
      shortDescription: tr[language].shortDescription,
    });
  }
  c.products.forEach((p, i) => {
    addArticle(p, i, { categorySlug: c.slug });
    out.articleCategories.push({ ...scope, idArticle: p.id, idCategory: c.id });
  });
}

// Delivery fee article: billed on every order, paid cash on delivery.
for (const p of exp.productsWithoutCategory) {
  if (p.slug !== "livraison") continue;
  addArticle(p, 0, { isBillingExtra: true, price: DELIVERY_PRICE });
  for (const [language, designation, shortDescription] of [
    ["FR", "Livraison", "Paiement à la livraison"],
    ["EN", "Delivery", "Cash on delivery"],
    ["AR", "التوصيل", "الدفع عند الاستلام"],
  ]) {
    out.articleTranslations.push({
      id: `atr-${p.id}-${language}`,
      idArticle: p.id,
      language,
      designation,
      description: null,
      details: null,
      shortDescription,
      metaTitle: null,
      metaDescription: null,
    });
  }
}

const need = (slug) => {
  const id = slugToId.get(slug);
  if (!id) throw new Error(`Unknown article slug: ${slug}`);
  return id;
};

for (const t of TAGS) {
  const id = `tag-${t.slug}`;
  out.tags.push({ id, name: t.name, nameFr: t.nameFr, slug: t.slug, isActive: true, group: t.group });
  for (const slug of TAGGED[t.slug]) out.articleTags.push({ idArticle: need(slug), idTag: id });
}

DISCOUNTS.forEach((d, i) => {
  out.discounts.push({
    id: `disc-${d.slug}`,
    ...scope,
    reference: `REM${String(i + 1).padStart(5, "0")}`,
    designation: d.profitType === "PERCENT" ? `-${d.value}%` : `-${d.value} TND`,
    value: d.value,
    startDate: DISCOUNT_START,
    endDate: DISCOUNT_END,
    idArticle: need(d.slug),
    idClient: null,
    profitType: d.profitType,
  });
});

const missing = out.articles.filter((a) => !a.isBillingExtra && !i18n.articles[a.id]);
if (missing.length) throw new Error(`Missing translations: ${missing.map((a) => a.slug).join(", ")}`);

const target = join(root, "src/data/seed/catalog.json");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 1) + "\n");
console.log(
  `catalog.json: ${out.categories.length} categories, ${out.articles.length} articles, ` +
    `${out.articleTranslations.length} translations, ${out.discounts.length} discounts, ${out.medias.length} images`,
);
