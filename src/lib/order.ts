import type { Locale } from "@/i18n/config";
import type { CartLine } from "@/lib/cart-store";
import type { CartArticle, Localized } from "@/lib/data/types";
import type { Totals } from "@/lib/pricing";

const ORDERS_KEY = "alraouche:orders";
const MAX_STORED_ORDERS = 30;
export const NOTE_MAX = 500;
/** Most portions of one dish in a cart line */
export const MAX_QTY = 50;

/** Tunisian number: 8 digits (first 2–9), optional +216 / 00216 prefix, spaces, dots or dashes allowed. */
export function normalizePhone(raw: string) {
  const m = raw.replace(/[\s.\-()]/g, "").match(/^(?:\+216|00216)?([2-9]\d{7})$/);
  return m ? `+216${m[1]}` : null;
}

export interface OrderCustomer {
  name: string;
  /** E.164: `+21658046045` */
  phone: string;
  email: string | null;
  street: string;
  landmark: string | null;
}

export const formatAddress = (c: Pick<OrderCustomer, "street" | "landmark">) =>
  c.landmark ? `${c.street} — ${c.landmark}` : c.street;

/** Sent by the checkout to the `placeOrder` server action. */
export interface OrderRequest {
  locale: Locale;
  /** `finalPrice` is the unit price the customer saw: the order is refused if it changed since. */
  lines: { articleId: string; qty: number; finalPrice: number }[];
  couponCode: string | null;
  customer: OrderCustomer;
  note: string | null;
  /** Total the customer saw, delivery included */
  expectedTotal: number;
}

export type OrderResult =
  | { ok: true; reference: string; createdAt: string }
  /** `catalog`: current prices, to refresh the cart with */
  | { ok: false; error: "pricesChanged"; catalog: CartArticle[] }
  /** `couponInvalid`: the coupon no longer applies (disabled, expired, or below its minimum) */
  | { ok: false; error: "invalid" | "couponInvalid" | "failed" };

/** Snapshot of a cart line kept with the order for the confirmation recap. */
export type StoredOrderLine = Pick<CartLine, "articleId" | "names" | "image" | "qty" | "price" | "finalPrice">;

/** What the confirmation page shows; the order itself lives in the back office. */
export interface StoredOrder {
  reference: string;
  createdAt: string;
  totals: Totals;
  lines: StoredOrderLine[];
  customer: OrderCustomer;
  note: string | null;
  delivery: { names: Localized; price: number };
  voucherCode: string | null;
}

function readOrders(): StoredOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as StoredOrder[]) : [];
  } catch {
    return [];
  }
}

/** Saves the order on this device (newest first). */
export function saveOrder(order: StoredOrder) {
  const orders = [order, ...readOrders().filter((o) => o.reference !== order.reference)];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, MAX_STORED_ORDERS)));
}

export function getOrder(reference: string): StoredOrder | null {
  return readOrders().find((o) => o.reference === reference) ?? null;
}
