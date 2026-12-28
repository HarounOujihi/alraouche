import type { Locale } from "@/i18n/config";
import type { DayOfWeek, ProfitType } from "@/types/schema";

/** View models built by the repository for one locale. Serializable (passed to Client Components). */

export type Localized = Record<Locale, string>;

export type TagSlug = "signature" | "best-seller" | "spicy" | "vegetarian" | "sharing";

export interface AppliedDiscount {
  id: string;
  profitType: ProfitType;
  value: number;
  /** TND saved per unit */
  amount: number;
  endDate: string;
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  image: string | null;
  count: number;
}

export interface MenuArticle {
  id: string;
  slug: string;
  name: string;
  /** Names in every locale: cart lines keep them so switching language keeps the cart readable. */
  names: Localized;
  shortDescription: string;
  description: string;
  /** Absolute URL (media bucket) */
  image: string | null;
  gallery: string[];
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  /** Sale price before discount */
  price: number;
  /** Price the customer pays per unit */
  finalPrice: number;
  discount: AppliedDiscount | null;
  tags: TagSlug[];
  isExtra: boolean;
  idPricing: string | null;
  idUnit: string | null;
}

/** Article fields a cart line keeps current (names in every locale). */
export type CartArticle = Pick<
  MenuArticle,
  "id" | "slug" | "names" | "image" | "price" | "finalPrice" | "discount" | "idPricing" | "idUnit"
>;

/** The billing-extra article added to every order (cash on delivery). */
export interface DeliveryArticle {
  id: string;
  names: Localized;
  price: number;
  idPricing: string | null;
  idUnit: string | null;
}

export interface OpeningDay {
  dayOfWeek: DayOfWeek;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface RestaurantInfo {
  name: string;
  slogan: string;
  phone: string;
  phoneDisplay: string;
  email: string | null;
  street: string;
  city: string;
  zipCode: string;
  country: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  /** Absolute URL of the establishment cover photo */
  cover: string | null;
  hours: OpeningDay[];
}

export interface BlogCategoryView {
  id: string;
  slug: string;
  name: string;
}

export interface BlogPostView {
  id: string;
  /** FR original id (translations share it) */
  groupId: string;
  slug: string;
  title: string;
  excerpt: string;
  html: string;
  cover: string | null;
  publishedAt: string;
  readingMinutes: number;
  metaTitle: string;
  metaDescription: string;
  category: BlogCategoryView | null;
  relatedArticleIds: string[];
  /** slug of the same post in each locale */
  slugs: Partial<Record<Locale, string>>;
}
