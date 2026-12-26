/**
 * Shapes mirrored from `sawi/studio/schema.prisma` (the multi-tenant API).
 * Only the fields the storefront reads are kept; names and enums match the
 * Prisma models so the static seed can be swapped for API responses.
 * Dates are ISO strings, as they arrive in JSON.
 */

export type LanguageCode = "EN" | "FR" | "ES" | "DE" | "IT" | "PT" | "AR" | "ZH";
export type ProfitType = "PERCENT" | "VALUE";
export type StockManagement = "IN_STOCK" | "OUT_OF_STOCK";
export type ProductType = "PHYSICAL_PRODUCT" | "DIGITAL_PRODUCT" | "SERVICE" | "WEBINAR";
export type MediaType = "TEXT" | "VIDEO" | "IMAGE" | "FILE";
export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";
export type EstablishmentDomain = "BUSINESS" | "EDUCATION" | "CATERING";
export type VoucherType =
  | "PERCENTAGE"
  | "FIXED_AMOUNT"
  | "FREE_SHIPPING"
  | "BUY_X_GET_Y_FREE"
  | "BUY_X_GET_Y_PERCENT";
export type DocType =
  | "QUOTE"
  | "ORDER"
  | "DELIVERY_ORDER"
  | "INVOICE"
  | "DEPO_TRANSFER"
  | "GOODS_RECEIPT"
  | "GOODS_ISSUE";
export type HeaderStatus =
  | "DRAFT"
  | "PAID"
  | "UNPAID"
  | "CANCELLED"
  | "OVERDUE"
  | "REFUNDED"
  | "SENT"
  | "APPROVED";

export interface Organization {
  id: string;
  reference: string;
  name: string | null;
  logo: string | null;
  active: boolean | null;
  phones: string[];
  emails: string[];
}

export interface Currency {
  id: string;
  reference: string;
  designation: string | null;
  symbol: string | null;
  decimals: number | null;
}

export interface Establishment {
  id: string;
  idOrg: string;
  reference: string;
  designation: string | null;
  idCurrency: string | null;
  domain: EstablishmentDomain | null;
  logo: string | null;
  cover: string | null;
  slogan: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  slug: string | null;
  primaryColor: string | null;
  address: string | null;
  city: string | null;
  zipCode: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  disableOutOfStockSale: boolean | null;
}

export interface WorkingHour {
  id: string;
  idOrg: string;
  idEtb: string;
  dayOfWeek: DayOfWeek;
  /** "HH:mm" */
  openTime: string;
  /** "HH:mm"; may be past midnight relative to openTime (e.g. 00:30) */
  closeTime: string;
  isClosed: boolean;
}

export interface Category {
  id: string;
  idOrg: string;
  idEtb: string;
  idParent: string | null;
  reference: string;
  slug: string | null;
  designation: string | null;
  isSubCategory: boolean | null;
  logo: string | null;
  image: string | null;
  description: string | null;
  shortDescription: string | null;
  sortIndex: number | null;
}

export interface CategoryTranslation {
  id: string;
  idCategory: string;
  language: LanguageCode;
  designation: string | null;
  description: string | null;
  shortDescription: string | null;
}

export interface Unit {
  id: string;
  idOrg: string;
  idEtb: string;
  reference: string;
  designation: string | null;
}

export interface Tax {
  id: string;
  idOrg: string;
  idEtb: string;
  reference: string;
  designation: string | null;
  value: number | null;
  taxType: string | null;
}

export interface Article {
  id: string;
  idOrg: string;
  idEtb: string;
  idParent: string | null;
  isSubArticle: boolean;
  isPublish: boolean | null;
  reference: string;
  slug: string | null;
  designation: string | null;
  details: string | null;
  sortIndex: number | null;
  saleUnit: string | null;
  productType: ProductType | null;
  isExtra: boolean | null;
  isBillingExtra: boolean | null;
  stockManagement: StockManagement;
  media: string | null;
  gallery: string[];
  description: string | null;
  shortDescription: string | null;
}

export interface ArticleTranslation {
  id: string;
  idArticle: string;
  language: LanguageCode;
  designation: string | null;
  description: string | null;
  details: string | null;
  shortDescription: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
}

export interface ArticleCategories {
  idOrg: string;
  idEtb: string;
  idArticle: string;
  idCategory: string;
}

export interface Pricing {
  id: string;
  idOrg: string;
  idEtb: string;
  idArticle: string;
  idTax: string | null;
  profitType: ProfitType;
  profitMargin: number;
  /** Public sale price, tax included when idTax is set */
  salePrice: number;
  effectDate: string;
}

export interface Discount {
  id: string;
  idOrg: string;
  idEtb: string;
  reference: string;
  designation: string | null;
  value: number;
  startDate: string;
  endDate: string;
  idArticle: string | null;
  idClient: string | null;
  profitType: ProfitType;
}

export interface Media {
  id: string;
  path: string;
  type: MediaType | null;
  idOrg: string;
  idEtb: string;
  sortIndex: number | null;
  isDefault: boolean | null;
  idArticle: string | null;
  idCategory: string | null;
}

export interface Tag {
  id: string;
  name: string;
  nameFr: string | null;
  slug: string;
  isActive: boolean;
  group: string | null;
}

export interface ArticleTag {
  idArticle: string;
  idTag: string;
}

export interface Voucher {
  id: string;
  idOrg: string;
  idEtb: string;
  code: string;
  designation: string;
  description: string | null;
  type: VoucherType;
  value: number;
  minOrderAmount: number | null;
  maxUsageCount: number | null;
  maxUsagePerClient: number | null;
  usedCount: number;
  buyQuantity: number | null;
  getQuantity: number | null;
  getPercent: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isAutoApply: boolean;
  idClient: string | null;
  idArticle: string | null;
}

export interface BlogPostCategory {
  id: string;
  idOrg: string;
  idEtb: string;
  designation: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
}

export interface BlogPost {
  id: string;
  idOrg: string;
  idEtb: string;
  idArticle: string | null;
  idBlogPostCategory: string | null;
  title: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  cover: string | null;
  publishedAt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  language: LanguageCode | null;
  redirectSlug: string | null;
  translationOf: string | null;
}

export interface BlogPostRelatedArticles {
  id: string;
  idOrg: string;
  idEtb: string;
  idBlogPost: string;
  idArticle: string;
}

export interface CartItem {
  id: string;
  cartId: string;
  articleId: string;
  qty: number;
  idLot: string | null;
  metadata: Record<string, unknown> | null;
}

export interface Cart {
  id: string;
  idOrg: string;
  idEtb: string;
  clientId: string | null;
  userId: string | null;
  pickupTime: string | null;
  items: CartItem[];
}

export interface Header {
  id: string;
  idOrg: string;
  idEtb: string;
  idClient: string | null;
  reference: string;
  status: HeaderStatus | null;
  docType: DocType;
  untaxedAmount: number | null;
  taxedAmount: number | null;
  deliveryClientName: string | null;
  deliveryPhone: string | null;
  deliveryEmail: string | null;
  deliveryAddress: string | null;
  note: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface Movement {
  id: string;
  idOrg: string;
  idEtb: string;
  idHeader: string;
  idArticle: string;
  qty: number;
  options: string[];
  idUnit: string;
  idTax: string | null;
  idPricing: string | null;
  idDiscount: string | null;
  untaxedAmount: number | null;
  taxedAmount: number | null;
  metadata: Record<string, unknown> | null;
}
