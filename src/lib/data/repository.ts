/**
 * Storefront data access: pages only talk to this module. Reads the restaurant's data from the
 * Sawi gateway (multi-tenant, scoped by ORG_ID / ETB_ID) on the server; answers are cached for
 * CATALOG_REVALIDATE seconds and shared by every page rendered in that window.
 */
import "server-only";
import { cache } from "react";
import { languageCode, locales, type Locale } from "@/i18n/config";
import { mediaUrl } from "@/lib/media";
import { isDiscountActive, round } from "@/lib/pricing";
import type { VoucherRow } from "@/lib/vouchers";
import type { DayOfWeek, LanguageCode, ProfitType } from "@/types/schema";
import { CATALOG_REVALIDATE, gateway, scope } from "./gateway";
import { BLOG, CATALOG, RESTAURANT, VOUCHER } from "./queries";
import type {
  BlogCategoryView,
  BlogPostView,
  CartArticle,
  DeliveryArticle,
  Localized,
  MenuArticle,
  MenuCategory,
  RestaurantInfo,
  TagSlug,
} from "./types";

// ---------------------------------------------------------------- gateway shapes

interface Nodes<T> {
  nodes: T[];
}
interface Translation {
  language: LanguageCode;
  designation: string | null;
  shortDescription: string | null;
  description: string | null;
}
interface CategoryNode {
  id: string;
  slug: string | null;
  reference: string;
  designation: string | null;
  description: string | null;
  shortDescription: string | null;
  image: string | null;
  sortIndex: number | null;
  categoryTranslationsByIdCategory: Nodes<Translation>;
}
interface ArticleNode {
  id: string;
  slug: string | null;
  reference: string;
  designation: string | null;
  description: string | null;
  shortDescription: string | null;
  media: string | null;
  gallery: string[] | null;
  sortIndex: number | null;
  saleUnit: string | null;
  isExtra: boolean | null;
  isBillingExtra: boolean | null;
  /** Decimal string, e.g. "14.000" */
  taxedPrice: string | null;
  articleTranslationsByIdArticle: Nodes<Translation>;
  articleCategoriesByIdArticle: Nodes<{ idCategory: string }>;
  articleTagsByIdArticle: Nodes<{ tagByIdTag: { slug: string; isActive: boolean } | null }>;
  pricingsByIdArticle: Nodes<{
    id: string;
    effectDate: string;
    purchasePrice: number;
    fees: number;
    profitMargin: number;
    profitType: ProfitType | null;
    taxByIdTax: { value: number } | null;
  }>;
  discountsByIdArticle: Nodes<{ id: string; value: number; profitType: ProfitType; startDate: string; endDate: string }>;
  mediaByIdArticle: Nodes<{ path: string }>;
}
interface BlogPostNode {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  shortDescription: string | null;
  cover: string | null;
  publishedAt: string;
  metaTitle: string | null;
  metaDescription: string | null;
  language: LanguageCode | null;
  translationOf: string | null;
  idBlogPostCategory: string | null;
  blogPostRelatedArticlesByIdBlogPost: Nodes<{ idArticle: string }>;
}

// ---------------------------------------------------------------- helpers

const TAGS: readonly TagSlug[] = ["signature", "best-seller", "spicy", "vegetarian", "sharing"];
const isTagSlug = (slug: string): slug is TagSlug => (TAGS as readonly string[]).includes(slug);

const DAYS: readonly DayOfWeek[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

/** The gateway returns `timestamp` columns without an offset; they hold UTC. */
const utc = (value: string) => (/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : `${value}Z`);

const pick = <T extends { language: LanguageCode | null }>(rows: T[], locale: Locale) =>
  rows.find((r) => r.language === languageCode[locale]);

/** First non-empty value. */
const text = (...values: (string | null | undefined)[]) => values.find((v) => v?.trim()) ?? "";

// ---------------------------------------------------------------- catalogue

const fetchCatalog = cache(() =>
  gateway<{ categories: Nodes<CategoryNode>; articles: Nodes<ArticleNode> }>(CATALOG, scope(), {
    revalidate: CATALOG_REVALIDATE,
    asSystem: true,
  }),
);

interface Catalog {
  categories: CategoryNode[];
  /** Menu articles: published, in a category, ordered by category then position */
  menu: { node: ArticleNode; category: CategoryNode }[];
  delivery: ArticleNode | undefined;
}

const loadCatalog = cache(async (): Promise<Catalog> => {
  const { categories, articles } = await fetchCatalog();
  const categoryById = new Map(categories.nodes.map((c) => [c.id, c]));
  const menu = articles.nodes
    .filter((a) => !a.isBillingExtra)
    .flatMap((node) => {
      const category = node.articleCategoriesByIdArticle.nodes
        .map((ac) => categoryById.get(ac.idCategory))
        .find((c) => c !== undefined);
      return category ? [{ node, category }] : [];
    })
    .sort(
      (a, b) =>
        (a.category.sortIndex ?? 0) - (b.category.sortIndex ?? 0) || (a.node.sortIndex ?? 0) - (b.node.sortIndex ?? 0),
    );
  return { categories: categories.nodes, menu, delivery: articles.nodes.find((a) => a.isBillingExtra) };
});

function localizedNames(a: ArticleNode): Localized {
  const rows = a.articleTranslationsByIdArticle.nodes;
  return Object.fromEntries(
    locales.map((l) => [l, text(pick(rows, l)?.designation, a.designation, a.reference)]),
  ) as Localized;
}

/**
 * Prices exactly as `placeOrder` charges them. `finalPrice` is the gateway's `taxedPrice` (SQL `taxed_price()`);
 * the price before discount mirrors that function without the discount: (purchase + fees + margin) × (1 + tax).
 */
function priceOf(a: ArticleNode, now: number) {
  let pricing: ArticleNode["pricingsByIdArticle"]["nodes"][number] | undefined;
  for (const p of a.pricingsByIdArticle.nodes) if (Date.parse(utc(p.effectDate)) <= now) pricing = p;
  const finalPrice = Number(a.taxedPrice ?? 0);
  // Like the SQL: the active discount that started last.
  const discount = a.discountsByIdArticle.nodes
    .map((x) => ({ ...x, startDate: utc(x.startDate), endDate: utc(x.endDate) }))
    .filter((x) => isDiscountActive(x, now))
    .at(-1);
  if (!pricing || !discount) return { pricing, price: finalPrice, finalPrice, discount: undefined };
  const cost = pricing.purchasePrice + pricing.fees;
  const untaxed = cost + (pricing.profitType === "PERCENT" ? (cost * pricing.profitMargin) / 100 : pricing.profitMargin);
  const price = round(untaxed * (1 + (pricing.taxByIdTax?.value ?? 0) / 100));
  return { pricing, price, finalPrice, discount };
}

function toCategory(c: CategoryNode, locale: Locale, count: number): MenuCategory {
  const tr = pick(c.categoryTranslationsByIdCategory.nodes, locale);
  return {
    id: c.id,
    slug: c.slug ?? c.id,
    name: text(tr?.designation, c.designation, c.reference),
    shortDescription: text(tr?.shortDescription, c.shortDescription),
    description: text(tr?.description, c.description),
    image: mediaUrl(c.image),
    count,
  };
}

function toMenuArticle({ node: a, category }: Catalog["menu"][number], locale: Locale, now: number): MenuArticle {
  const tr = pick(a.articleTranslationsByIdArticle.nodes, locale);
  const { pricing, price, finalPrice, discount: d } = priceOf(a, now);
  const amount = round(price - finalPrice);
  const paths = a.mediaByIdArticle.nodes.length ? a.mediaByIdArticle.nodes.map((m) => m.path) : [a.media, ...(a.gallery ?? [])];
  const gallery = paths.map(mediaUrl).filter((u): u is string => u !== null);
  return {
    id: a.id,
    slug: a.slug ?? a.id,
    name: text(tr?.designation, a.designation, a.reference),
    names: localizedNames(a),
    shortDescription: text(tr?.shortDescription, a.shortDescription),
    description: text(tr?.description, a.description),
    image: gallery[0] ?? null,
    gallery,
    categoryId: category.id,
    categorySlug: category.slug ?? category.id,
    categoryName: text(pick(category.categoryTranslationsByIdCategory.nodes, locale)?.designation, category.designation),
    price,
    finalPrice,
    discount: d && amount > 0 ? { id: d.id, profitType: d.profitType, value: d.value, amount, endDate: d.endDate } : null,
    tags: a.articleTagsByIdArticle.nodes
      .map((at) => at.tagByIdTag)
      .filter((t) => t !== null && t.isActive && isTagSlug(t.slug))
      .map((t) => t!.slug as TagSlug),
    isExtra: !!a.isExtra,
    idPricing: pricing?.id ?? null,
    idUnit: a.saleUnit,
  };
}

/** Menu articles of one locale, priced now. */
export const getArticles = cache(async (locale: Locale): Promise<MenuArticle[]> => {
  const { menu } = await loadCatalog();
  const now = Date.now();
  return menu.map((entry) => toMenuArticle(entry, locale, now));
});

export async function getCategories(locale: Locale): Promise<MenuCategory[]> {
  const { categories, menu } = await loadCatalog();
  const counts = new Map<string, number>();
  for (const { category } of menu) counts.set(category.id, (counts.get(category.id) ?? 0) + 1);
  return categories
    .filter((c) => counts.has(c.id))
    .sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0))
    .map((c) => toCategory(c, locale, counts.get(c.id)!));
}

export async function getArticleSlugs(): Promise<string[]> {
  return (await loadCatalog()).menu.map(({ node }) => node.slug ?? node.id);
}

export async function getArticleBySlug(locale: Locale, slug: string): Promise<MenuArticle | null> {
  return (await getArticles(locale)).find((a) => a.slug === slug) ?? null;
}

export async function getArticlesByIds(locale: Locale, ids: string[]): Promise<MenuArticle[]> {
  const byId = new Map((await getArticles(locale)).map((a) => [a.id, a]));
  return ids.map((id) => byId.get(id)).filter((a): a is MenuArticle => a !== undefined);
}

export async function getDiscountedArticles(locale: Locale): Promise<MenuArticle[]> {
  return (await getArticles(locale)).filter((a) => a.discount);
}

export async function getArticlesByTag(locale: Locale, tag: TagSlug): Promise<MenuArticle[]> {
  return (await getArticles(locale)).filter((a) => a.tags.includes(tag));
}

/** What a cart line needs to stay current: price, discount, picture and names (every locale). */
export async function getCartCatalog(): Promise<CartArticle[]> {
  return (await getArticles("fr")).map(({ id, slug, names, image, price, finalPrice, discount, idPricing, idUnit }) => ({
    id,
    slug,
    names,
    image,
    price,
    finalPrice,
    discount,
    idPricing,
    idUnit,
  }));
}

export async function getDeliveryArticle(): Promise<DeliveryArticle> {
  const { delivery: a } = await loadCatalog();
  if (!a) throw new Error("The catalogue has no published billing-extra (delivery) article");
  const { pricing, finalPrice } = priceOf(a, Date.now());
  return {
    id: a.id,
    names: localizedNames(a),
    price: finalPrice,
    idPricing: pricing?.id ?? null,
    idUnit: a.saleUnit,
  };
}

/** The restaurant's coupon with this code, read live (not cached) so a new or disabled code applies at once. */
export async function getVoucher(code: string): Promise<VoucherRow | null> {
  const { vouchers } = await gateway<{ vouchers: Nodes<VoucherRow> }>(VOUCHER, { ...scope(), code }, { asSystem: true });
  const row = vouchers.nodes[0];
  return row ? { ...row, startDate: utc(row.startDate), endDate: utc(row.endDate) } : null;
}

// ---------------------------------------------------------------- restaurant

export const getRestaurant = cache(async (): Promise<RestaurantInfo> => {
  const { establishments, workingHours } = await gateway<{
    establishments: Nodes<{
      designation: string | null;
      slogan: string | null;
      phone: string | null;
      email: string | null;
      address: string | null;
      city: string | null;
      zipCode: string | null;
      country: string | null;
      latitude: number | null;
      longitude: number | null;
      cover: string | null;
    }>;
    workingHours: Nodes<{ dayOfWeek: DayOfWeek; openTime: string; closeTime: string; isClosed: boolean }>;
  }>(RESTAURANT, scope(), { revalidate: CATALOG_REVALIDATE, asSystem: true });
  const e = establishments.nodes[0];
  if (!e) throw new Error("Establishment not found on the gateway");
  if (e.latitude == null || e.longitude == null) throw new Error("The establishment has no map coordinates");
  const phone = (e.phone ?? "").replace(/\D/g, "").replace(/^216(?=\d{8}$)/, "");
  return {
    name: text(e.designation, "Al Raouche"),
    slogan: e.slogan ?? "",
    phone: `+216${phone}`,
    phoneDisplay: phone.replace(/^(\d{2})(\d{3})(\d{3})$/, "$1 $2 $3"),
    email: e.email,
    street: e.address ?? "",
    city: e.city ?? "",
    zipCode: e.zipCode ?? "",
    country: e.country ?? "",
    addressLine: `${e.zipCode ?? ""} ${e.address ?? ""}, ${e.city ?? ""}`.trim(),
    latitude: e.latitude,
    longitude: e.longitude,
    cover: mediaUrl(e.cover),
    hours: [...workingHours.nodes].sort((a, b) => DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek)),
  };
});

// ---------------------------------------------------------------- blog

const loadBlog = cache(async () => {
  const { blogPosts, blogPostCategories } = await gateway<{
    blogPosts: Nodes<BlogPostNode>;
    blogPostCategories: Nodes<{ id: string; slug: string; designation: string }>;
  }>(BLOG, scope(), { revalidate: CATALOG_REVALIDATE, asSystem: true });
  const now = Date.now();
  const posts = blogPosts.nodes
    .map((p) => ({ ...p, publishedAt: utc(p.publishedAt) }))
    .filter((p) => Date.parse(p.publishedAt) <= now)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { posts, categories: new Map(blogPostCategories.nodes.map((c) => [c.id, c])) };
});

const localeOf = (language: LanguageCode | null) => locales.find((l) => languageCode[l] === language);

/** ~200 words a minute, tags stripped. */
const readingMinutes = (html: string) =>
  Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));

export const getBlogPosts = cache(async (locale: Locale): Promise<BlogPostView[]> => {
  const { posts, categories } = await loadBlog();
  const byId = new Map(posts.map((p) => [p.id, p]));
  return posts
    .filter((p) => localeOf(p.language) === locale)
    .map((p) => {
      const groupId = p.translationOf ?? p.id;
      const slugs: BlogPostView["slugs"] = {};
      for (const other of posts) {
        const l = localeOf(other.language);
        if (l && (other.translationOf ?? other.id) === groupId) slugs[l] = other.slug;
      }
      const related = p.blogPostRelatedArticlesByIdBlogPost.nodes.length
        ? p.blogPostRelatedArticlesByIdBlogPost.nodes
        : (byId.get(groupId)?.blogPostRelatedArticlesByIdBlogPost.nodes ?? []);
      const cat = p.idBlogPostCategory ? categories.get(p.idBlogPostCategory) : undefined;
      const html = p.description ?? "";
      return {
        id: p.id,
        groupId,
        slug: p.slug,
        title: p.title,
        excerpt: p.shortDescription ?? "",
        html,
        cover: mediaUrl(p.cover),
        publishedAt: p.publishedAt,
        readingMinutes: readingMinutes(html),
        metaTitle: text(p.metaTitle, p.title),
        metaDescription: text(p.metaDescription, p.shortDescription),
        category: cat ? { id: cat.id, slug: cat.slug, name: cat.designation } : null,
        relatedArticleIds: related.map((r) => r.idArticle),
        slugs,
      };
    });
});

export async function getBlogPost(locale: Locale, slug: string): Promise<BlogPostView | null> {
  return (await getBlogPosts(locale)).find((p) => p.slug === slug) ?? null;
}

/** Categories that have a post in this locale (a category has no language of its own). */
export async function getBlogCategories(locale: Locale): Promise<BlogCategoryView[]> {
  const seen = new Map<string, BlogCategoryView>();
  for (const p of await getBlogPosts(locale)) if (p.category) seen.set(p.category.id, p.category);
  return [...seen.values()];
}
