import type { Locale } from "@/i18n/config";
import type { CartLine } from "@/lib/cart-store";
import type { DeliveryArticle, Localized } from "@/lib/data/types";
import { computeTotals, round, type Totals } from "@/lib/pricing";
import type { Header, Movement, Voucher } from "@/types/schema";

const ID_ORG = "org-al-raouche";
const ID_ETB = "al-raouche";
const DEFAULT_UNIT = "unit-unite";
const ORDERS_KEY = "alraouche:orders";
const MAX_STORED_ORDERS = 30;

export interface OrderCustomer {
  name: string;
  /** E.164: `+21658046045` */
  phone: string;
  email: string | null;
  street: string;
  landmark: string | null;
}

/** Snapshot of a cart line kept with the order for the confirmation recap. */
export type StoredOrderLine = Pick<CartLine, "articleId" | "names" | "image" | "qty" | "price" | "finalPrice">;

export interface StoredOrder {
  header: Header;
  movements: Movement[];
  totals: Totals;
  lines: StoredOrderLine[];
  customer: OrderCustomer;
  delivery: { names: Localized; price: number };
  voucherCode: string | null;
}

export interface BuildOrderInput {
  lines: CartLine[];
  voucher: Voucher | null;
  delivery: DeliveryArticle;
  customer: OrderCustomer;
  note: string | null;
  locale: Locale;
  now?: Date;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** `CMD-261226-4F7K`: order date (YYMMDD) + 4 random base36 characters. */
export function orderReference(now = new Date()) {
  const date = `${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const suffix = Array.from(bytes, (b) => (b % 36).toString(36)).join("").toUpperCase();
  return `CMD-${date}-${suffix}`;
}

export const formatAddress = (c: Pick<OrderCustomer, "street" | "landmark">) =>
  c.landmark ? `${c.street} — ${c.landmark}` : c.street;

/**
 * Builds an `ORDER` document (Header + one Movement per line + the delivery
 * billing extra), ready for the API. Tax is 0: taxed = untaxed amounts.
 */
export function buildOrder({ lines, voucher, delivery, customer, note, locale, now = new Date() }: BuildOrderInput): StoredOrder {
  const totals = computeTotals(lines, delivery.price, voucher);
  const idHeader = crypto.randomUUID();

  const movement = (m: Omit<Movement, "id" | "idOrg" | "idEtb" | "idHeader" | "options" | "idTax" | "untaxedAmount">): Movement => ({
    id: crypto.randomUUID(),
    idOrg: ID_ORG,
    idEtb: ID_ETB,
    idHeader,
    options: [],
    idTax: null,
    untaxedAmount: m.taxedAmount,
    ...m,
  });

  const movements = lines.map((l) =>
    movement({
      idArticle: l.articleId,
      qty: l.qty,
      idUnit: l.idUnit ?? DEFAULT_UNIT,
      idPricing: l.idPricing,
      idDiscount: l.idDiscount,
      taxedAmount: round(l.qty * l.finalPrice),
      metadata: { name: l.names[locale], unitPrice: l.price, finalPrice: l.finalPrice },
    }),
  );
  movements.push(
    movement({
      idArticle: delivery.id,
      qty: 1,
      idUnit: delivery.idUnit ?? DEFAULT_UNIT,
      idPricing: delivery.idPricing,
      idDiscount: null,
      taxedAmount: totals.delivery,
      metadata: { name: delivery.names[locale], billingExtra: true, waived: totals.deliveryWaived },
    }),
  );

  const header: Header = {
    id: idHeader,
    idOrg: ID_ORG,
    idEtb: ID_ETB,
    idClient: null,
    reference: orderReference(now),
    status: "UNPAID",
    docType: "ORDER",
    untaxedAmount: totals.total,
    taxedAmount: totals.total,
    deliveryClientName: customer.name,
    deliveryPhone: customer.phone,
    deliveryEmail: customer.email,
    deliveryAddress: formatAddress(customer),
    note,
    metadata: {
      paymentMethod: "CASH_ON_DELIVERY",
      voucherCode: voucher?.code ?? null,
      voucherDiscount: totals.voucherDiscount,
      deliveryWaived: totals.deliveryWaived,
      locale,
      source: "web",
    },
    createdAt: now.toISOString(),
  };

  return {
    header,
    movements,
    totals,
    lines: lines.map(({ articleId, names, image, qty, price, finalPrice }) => ({
      articleId,
      names,
      image,
      qty,
      price,
      finalPrice,
    })),
    customer,
    delivery: { names: delivery.names, price: delivery.price },
    voucherCode: voucher?.code ?? null,
  };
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
  const orders = [order, ...readOrders().filter((o) => o.header.reference !== order.header.reference)];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, MAX_STORED_ORDERS)));
}

export function getOrder(reference: string): StoredOrder | null {
  return readOrders().find((o) => o.header?.reference === reference) ?? null;
}
