import { intlLocale, type Locale } from "@/i18n/config";
import type { ProfitType, VoucherType } from "@/types/schema";

/** Article discount fields pricing reads (API `Discount`). */
interface DiscountRule {
  profitType: ProfitType;
  value: number;
}

/** Coupon fields pricing reads (API `Voucher`). */
export interface AppliedVoucher {
  code: string;
  type: VoucherType;
  value: number;
  minOrderAmount: number | null;
}

const DECIMALS = 3;

export const round = (value: number) => {
  const f = 10 ** DECIMALS;
  return Math.round((value + Number.EPSILON) * f) / f;
};

export function isDiscountActive(d: { startDate: string; endDate: string }, now = Date.now()) {
  return Date.parse(d.startDate) <= now && now <= Date.parse(d.endDate);
}

/** TND saved per unit by an article discount, never more than the price. */
export function discountAmount(price: number, d: DiscountRule) {
  const raw = d.profitType === "PERCENT" ? (price * d.value) / 100 : d.value;
  return round(Math.min(Math.max(raw, 0), price));
}

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(locale: Locale, fraction: number) {
  const key = `${locale}:${fraction}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(intlLocale[locale], {
      minimumFractionDigits: fraction,
      maximumFractionDigits: DECIMALS,
    });
    formatters.set(key, f);
  }
  return f;
}

const currencyLabel: Record<Locale, string> = { fr: "DT", en: "TND", ar: "د.ت" };

/** `12,500 DT` · `TND 12.500` · `12,500 د.ت` — TND keeps its 3 decimals (millimes). */
export function formatPrice(value: number, locale: Locale) {
  const n = formatter(locale, DECIMALS).format(round(value));
  return locale === "en" ? `${currencyLabel.en} ${n}` : `${n} ${currencyLabel[locale]}`;
}

/** Compact form for badges: `-20 %`, `-2,5 DT`. */
export function formatDiscount(d: DiscountRule, locale: Locale) {
  if (d.profitType === "PERCENT") return `-${formatter(locale, 0).format(d.value)}%`;
  return `-${formatter(locale, 0).format(d.value)} ${currencyLabel[locale]}`;
}

export interface PricedLine {
  qty: number;
  /** sale price before discount */
  price: number;
  /** price after article discount */
  finalPrice: number;
}

export interface Totals {
  /** Σ qty × price (before article discounts) */
  gross: number;
  /** Σ qty × (price − finalPrice) */
  articleSavings: number;
  /** Σ qty × finalPrice */
  subtotal: number;
  voucherDiscount: number;
  delivery: number;
  deliveryWaived: boolean;
  total: number;
  itemCount: number;
}

/**
 * Order totals. The voucher applies to the dishes subtotal (after article
 * discounts); delivery is a billing extra, only waived by FREE_SHIPPING.
 */
export function computeTotals(
  lines: PricedLine[],
  deliveryPrice: number,
  voucher: Omit<AppliedVoucher, "code"> | null,
): Totals {
  let gross = 0;
  let subtotal = 0;
  let itemCount = 0;
  for (const l of lines) {
    gross += l.qty * l.price;
    subtotal += l.qty * l.finalPrice;
    itemCount += l.qty;
  }
  gross = round(gross);
  subtotal = round(subtotal);
  const eligible = voucher != null && subtotal >= (voucher.minOrderAmount ?? 0) && itemCount > 0;
  let voucherDiscount = 0;
  let deliveryWaived = false;
  if (eligible && voucher) {
    if (voucher.type === "PERCENTAGE") voucherDiscount = round((subtotal * voucher.value) / 100);
    else if (voucher.type === "FIXED_AMOUNT") voucherDiscount = round(Math.min(voucher.value, subtotal));
    else if (voucher.type === "FREE_SHIPPING") deliveryWaived = true;
  }
  const delivery = itemCount > 0 && !deliveryWaived ? deliveryPrice : 0;
  return {
    gross,
    articleSavings: round(gross - subtotal),
    subtotal,
    voucherDiscount,
    delivery,
    deliveryWaived,
    total: round(subtotal - voucherDiscount + delivery),
    itemCount,
  };
}
