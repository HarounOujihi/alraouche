"use server";

import { isLocale } from "@/i18n/config";
import { gateway } from "@/lib/data/gateway";
import { PLACE_ORDER } from "@/lib/data/queries";
import { getArticles, getCartCatalog, getDeliveryArticle, getVoucher } from "@/lib/data/repository";
import { formatAddress, MAX_QTY, NOTE_MAX, normalizePhone, type OrderRequest, type OrderResult } from "@/lib/order";
import { computeTotals, formatPrice, round, type AppliedVoucher, type Totals } from "@/lib/pricing";
import { checkVoucher, normalizeCode, type VoucherCheck } from "@/lib/vouchers";

/** Checks a coupon code against the restaurant's vouchers for this dishes subtotal. */
export async function checkCoupon(code: string, subtotal: number): Promise<VoucherCheck> {
  const normalized = normalizeCode(code);
  if (!normalized) return { ok: false, reason: "empty" };
  if (normalized.length > 64) return { ok: false, reason: "unknown" };
  return checkVoucher(await getVoucher(normalized), subtotal);
}

/** Line for the kitchen: the gateway does not apply coupons, so the amount to collect is spelled out. */
function couponNote(v: AppliedVoucher, totals: Totals, deliveryPrice: number) {
  const fr = (n: number) => formatPrice(n, "fr");
  const effect =
    v.type === "FREE_SHIPPING"
      ? `livraison offerte (-${fr(deliveryPrice)})`
      : `${v.type === "PERCENTAGE" ? `-${v.value} % ` : ""}-${fr(totals.voucherDiscount)}`;
  return `Code promo ${v.code} : ${effect}. Total à encaisser : ${fr(totals.total)}.`;
}

/**
 * Places a cash-on-delivery guest order on the gateway. Prices are checked against the catalogue
 * first: if a dish or its price changed since the customer saw it, nothing is ordered.
 */
export async function placeOrder(req: OrderRequest): Promise<OrderResult> {
  const { customer } = req;
  const phone = normalizePhone(customer.phone);
  if (
    !isLocale(req.locale) ||
    req.lines.length === 0 ||
    req.lines.some((l) => !Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY) ||
    customer.name.trim().length < 2 ||
    !phone ||
    customer.street.trim().length < 4 ||
    (req.note?.length ?? 0) > NOTE_MAX
  ) {
    return { ok: false, error: "invalid" };
  }

  const [articles, delivery] = await Promise.all([getArticles(req.locale), getDeliveryArticle()]);
  const byId = new Map(articles.map((a) => [a.id, a]));
  const priced = req.lines.map((l) => ({ line: l, article: byId.get(l.articleId) }));
  const pricesChanged = async (): Promise<OrderResult> => ({
    ok: false,
    error: "pricesChanged",
    catalog: await getCartCatalog(),
  });
  if (priced.some(({ line, article }) => !article || article.finalPrice !== line.finalPrice)) return pricesChanged();
  let voucher: AppliedVoucher | null = null;
  if (req.couponCode) {
    const subtotal = round(priced.reduce((sum, { line, article }) => sum + line.qty * article!.finalPrice, 0));
    const coupon = await checkCoupon(req.couponCode, subtotal);
    if (!coupon.ok) return { ok: false, error: "couponInvalid" };
    voucher = coupon.voucher;
  }
  const totals = computeTotals(
    priced.map(({ line, article }) => ({ qty: line.qty, price: article!.price, finalPrice: article!.finalPrice })),
    delivery.price,
    voucher,
  );
  if (totals.total !== req.expectedTotal) return pricesChanged();

  try {
    const { placeOrder: result } = await gateway<{
      placeOrder: { success: boolean; message: string | null; id: string | null; reference: string | null };
    }>(PLACE_ORDER, {
      orderArticles: [
        ...req.lines.map((l) => ({ articleId: l.articleId, qty: l.qty })),
        ...(totals.delivery > 0 ? [{ articleId: delivery.id, qty: 1 }] : []),
      ],
      customDeliveryAddress: formatAddress(customer),
      deliveryClientName: customer.name.trim(),
      deliveryPhone: phone,
      deliveryEmail: customer.email?.trim() || null,
      clientNote:
        [req.note?.trim(), voucher && couponNote(voucher, totals, delivery.price)].filter(Boolean).join("\n\n") || null,
      metadata: {
        source: "web",
        locale: req.locale,
        paymentMethod: "CASH_ON_DELIVERY",
        coupon: voucher
          ? {
              code: voucher.code,
              type: voucher.type,
              value: voucher.value,
              discount: totals.voucherDiscount,
              freeDelivery: totals.deliveryWaived,
            }
          : null,
        total: totals.total,
      },
    });
    if (!result.success || !result.reference) {
      console.error("placeOrder refused", result.message);
      return { ok: false, error: "failed" };
    }
    return { ok: true, reference: result.reference, createdAt: new Date().toISOString() };
  } catch (error) {
    console.error("placeOrder failed", error);
    return { ok: false, error: "failed" };
  }
}
