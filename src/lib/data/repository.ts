/**
 * Storefront data access. Pages only talk to this module.
 *
 * Today it reads the static seed (Prisma-shaped rows exported from SoldX).
 * Next step: replace the `seed` reads with calls to the multi-tenant API
 * (scoped by `idOrg` / `idEtb`) — the function signatures stay the same.
 * Runs at build time only (Server Components / generateStaticParams).
 */
import catalogJson from "@/data/seed/catalog.json";
import { blogCategoryLanguage, blogPostCategories, blogPostRelatedArticles, blogPosts } from "@/data/seed/blog";
import { currency, establishment, workingHours } from "@/data/seed/establishment";
import { languageCode, locales, type Locale } from "@/i18n/config";
import { discountAmount, isDiscountActive, round } from "@/lib/pricing";
import type {
  Article,
  ArticleCategories,
  ArticleTag,
  ArticleTranslation,
  Category,
  CategoryTranslation,
  Discount,
  Media,
  Pricing,
  Tag,
} from "@/types/schema";
import type {
  BlogPostView,
  DeliveryArticle,
  Localized,
  MenuArticle,
  MenuCategory,
  RestaurantInfo,
  TagSlug,
} from "./types";

interface CatalogSeed {
  categories: Category[];
  categoryTranslations: CategoryTranslation[];
  articles: Article[];
  articleTranslations: ArticleTranslation[];
  articleCategories: ArticleCategories[];
  pricings: Pricing[];
  discounts: Discount[];
  medias: Media[];
  tags: Tag[];
  articleTags: ArticleTag[];
}
const seed = catalogJson as unknown as CatalogSeed;

// ---------------------------------------------------------------- indexes

const groupBy = <T, K>(rows: T[], key: (row: T) => K) => {
  const map = new Map<K, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = map.get(k);
    if (list) list.push(row);
    else map.set(k, [row]);
  }
  return map;
};

const articleTr = groupBy(seed.articleTranslations, (t) => t.idArticle);
const categoryTr = groupBy(seed.categoryTranslations, (t) => t.idCategory);
const categoryOf = new Map(seed.articleCategories.map((ac) => [ac.idArticle, ac.idCategory]));
const tagById = new Map(seed.tags.map((t) => [t.id, t]));
const tagsOf = groupBy(seed.articleTags, (at) => at.idArticle);
const mediasOf = groupBy(
  [...seed.medias].sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0)),
  (m) => m.idArticle,
);

/** Latest effective pricing per article. */
const pricingOf = new Map<string, Pricing>();
for (const p of [...seed.pricings].sort((a, b) => a.effectDate.localeCompare(b.effectDate))) {
  if (Date.parse(p.effectDate) <= Date.now()) pricingOf.set(p.idArticle, p);
}

/** Active public discount per article (client-specific discounts are ignored on the storefront). */
const discountOf = new Map<string, Discount>();
for (const d of seed.discounts) {
  if (d.idArticle && !d.idClient && isDiscountActive(d)) discountOf.set(d.idArticle, d);
}

function pick<T extends { language: string }>(rows: T[] | undefined, locale: Locale) {
  return rows?.find((r) => r.language === languageCode[locale]);
}

function localizedNames(article: Article): Localized {
  const rows = articleTr.get(article.id);
  return Object.fromEntries(
    locales.map((l) => [l, pick(rows, l)?.designation ?? article.designation ?? article.reference]),
  ) as Localized;
}

// ---------------------------------------------------------------- catalog

function toCategory(c: Category, locale: Locale, count: number): MenuCategory {
  const tr = pick(categoryTr.get(c.id), locale);
  return {
    id: c.id,
    slug: c.slug ?? c.id,
    name: tr?.designation ?? c.designation ?? c.reference,
    shortDescription: tr?.shortDescription ?? c.shortDescription ?? "",
    description: tr?.description ?? c.description ?? "",
    image: c.image,
    count,
  };
}

const categoriesSorted = [...seed.categories].sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0));
const categoryById = new Map(seed.categories.map((c) => [c.id, c]));

const publishedArticles = seed.articles
  .filter((a) => a.isPublish && !a.isBillingExtra && categoryOf.has(a.id))
  .sort((a, b) => {
    const ca = categoryById.get(categoryOf.get(a.id)!)?.sortIndex ?? 0;
    const cb = categoryById.get(categoryOf.get(b.id)!)?.sortIndex ?? 0;
    return ca - cb || (a.sortIndex ?? 0) - (b.sortIndex ?? 0);
  });

function toMenuArticle(a: Article, locale: Locale): MenuArticle {
  const tr = pick(articleTr.get(a.id), locale);
  const category = categoryById.get(categoryOf.get(a.id)!)!;
  const categoryName = pick(categoryTr.get(category.id), locale)?.designation ?? category.designation ?? "";
  const pricing = pricingOf.get(a.id);
  const price = pricing?.salePrice ?? 0;
  const d = discountOf.get(a.id);
  const amount = d ? discountAmount(price, d) : 0;
  const medias = mediasOf.get(a.id)?.map((m) => m.path) ?? [];
  const images = medias.length ? medias : [a.media, ...a.gallery].filter((p): p is string => !!p);
  return {
    id: a.id,
    slug: a.slug ?? a.id,
    name: tr?.designation ?? a.designation ?? a.reference,
    names: localizedNames(a),
    shortDescription: tr?.shortDescription ?? a.shortDescription ?? "",
    description: tr?.description ?? a.description ?? "",
    image: images[0] ?? null,
    gallery: images,
    categoryId: category.id,
    categorySlug: category.slug ?? category.id,
    categoryName,
    price,
    finalPrice: round(price - amount),
    discount: d
      ? { id: d.id, profitType: d.profitType, value: d.value, amount, endDate: d.endDate }
      : null,
    tags: (tagsOf.get(a.id) ?? [])
      .map((at) => tagById.get(at.idTag))
      .filter((t): t is Tag => !!t?.isActive)
      .map((t) => t.slug as TagSlug),
    isExtra: !!a.isExtra,
    idPricing: pricing?.id ?? null,
    idUnit: a.saleUnit,
  };
}

export async function getCategories(locale: Locale): Promise<MenuCategory[]> {
  const counts = new Map<string, number>();
  for (const a of publishedArticles) {
    const c = categoryOf.get(a.id)!;
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return categoriesSorted.map((c) => toCategory(c, locale, counts.get(c.id) ?? 0)).filter((c) => c.count > 0);
}

export async function getArticles(locale: Locale): Promise<MenuArticle[]> {
  return publishedArticles.map((a) => toMenuArticle(a, locale));
}

export async function getArticleSlugs(): Promise<string[]> {
  return publishedArticles.map((a) => a.slug ?? a.id);
}

export async function getArticleBySlug(locale: Locale, slug: string): Promise<MenuArticle | null> {
  const a = publishedArticles.find((x) => (x.slug ?? x.id) === slug);
  return a ? toMenuArticle(a, locale) : null;
}

export async function getArticlesByIds(locale: Locale, ids: string[]): Promise<MenuArticle[]> {
  const byId = new Map(publishedArticles.map((a) => [a.id, a]));
  return ids.map((id) => byId.get(id)).filter((a): a is Article => !!a).map((a) => toMenuArticle(a, locale));
}

export async function getDiscountedArticles(locale: Locale): Promise<MenuArticle[]> {
  return publishedArticles.filter((a) => discountOf.has(a.id)).map((a) => toMenuArticle(a, locale));
}

export async function getArticlesByTag(locale: Locale, tag: TagSlug): Promise<MenuArticle[]> {
  const tagId = seed.tags.find((t) => t.slug === tag)?.id;
  return publishedArticles
    .filter((a) => tagsOf.get(a.id)?.some((at) => at.idTag === tagId))
    .map((a) => toMenuArticle(a, locale));
}

export async function getDeliveryArticle(): Promise<DeliveryArticle> {
  const a = seed.articles.find((x) => x.isBillingExtra && x.isPublish);
  if (!a) throw new Error("No billing-extra delivery article in the catalog");
  const pricing = pricingOf.get(a.id);
  return {
    id: a.id,
    names: localizedNames(a),
    price: pricing?.salePrice ?? 0,
    idPricing: pricing?.id ?? null,
    idUnit: a.saleUnit,
  };
}

// ---------------------------------------------------------------- restaurant

export async function getRestaurant(): Promise<RestaurantInfo> {
  const e = establishment;
  const phone = e.phone ?? "";
  return {
    name: e.designation ?? "Al Raouche",
    slogan: e.slogan ?? "",
    phone: `+216${phone}`,
    phoneDisplay: phone.replace(/^(\d{2})(\d{3})(\d{3})$/, "$1 $2 $3"),
    email: e.email,
    street: e.address ?? "",
    city: e.city ?? "",
    zipCode: e.zipCode ?? "",
    country: e.country ?? "TN",
    addressLine: `${e.zipCode} ${e.address}, ${e.city}`,
    latitude: e.latitude ?? 0,
    longitude: e.longitude ?? 0,
    hours: workingHours.map(({ dayOfWeek, openTime, closeTime, isClosed }) => ({
      dayOfWeek,
      openTime,
      closeTime,
      isClosed,
    })),
    currency: { code: currency.reference, symbol: currency.symbol ?? "", decimals: currency.decimals ?? 3 },
  };
}

// ---------------------------------------------------------------- blog

const relatedOf = groupBy(blogPostRelatedArticles, (r) => r.idBlogPost);

function toBlogView(p: (typeof blogPosts)[number]): BlogPostView {
  const groupId = p.translationOf ?? p.id;
  const slugs: BlogPostView["slugs"] = {};
  for (const other of blogPosts) {
    if ((other.translationOf ?? other.id) !== groupId) continue;
    const l = locales.find((x) => languageCode[x] === other.language);
    if (l) slugs[l] = other.slug;
  }
  const cat = blogPostCategories.find((c) => c.id === p.idBlogPostCategory);
  return {
    id: p.id,
    groupId,
    slug: p.slug,
    title: p.title,
    excerpt: p.shortDescription ?? "",
    html: p.description ?? "",
    cover: p.cover,
    publishedAt: p.publishedAt ?? "",
    readingMinutes: p.readingMinutes,
    metaTitle: p.metaTitle ?? p.title,
    metaDescription: p.metaDescription ?? p.shortDescription ?? "",
    category: cat ? { id: cat.id, slug: cat.slug, name: cat.designation } : null,
    relatedArticleIds: (relatedOf.get(groupId) ?? relatedOf.get(p.id) ?? []).map((r) => r.idArticle),
    slugs,
  };
}

const postsIn = (locale: Locale) =>
  blogPosts
    .filter((p) => p.language === languageCode[locale] && p.publishedAt)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

export async function getBlogPosts(locale: Locale): Promise<BlogPostView[]> {
  return postsIn(locale).map(toBlogView);
}

export async function getBlogPost(locale: Locale, slug: string): Promise<BlogPostView | null> {
  const p = postsIn(locale).find((x) => x.slug === slug);
  return p ? toBlogView(p) : null;
}

export async function getBlogCategories(locale: Locale) {
  return blogPostCategories
    .filter((c) => blogCategoryLanguage.get(c.id) === languageCode[locale])
    .map((c) => ({ id: c.id, slug: c.slug, name: c.designation }));
}
