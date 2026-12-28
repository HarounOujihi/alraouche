"use server";

import { isLocale } from "@/i18n/config";
import { gateway } from "@/lib/data/gateway";
import { PLACE_ORDER } from "@/lib/data/queries";
import { getArticles, getCartCatalog, getDeliveryArticle } from "@/lib/data/repository";
import { formatAddress, MAX_QTY, NOTE_MAX, normalizePhone, type OrderRequest, type OrderResult } from "@/lib/order";
import { computeTotals, formatPrice } from "@/lib/pricing";
import { validateVoucher } from "@/lib/vouchers";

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
  const coupon = req.couponCode ? validateVoucher(req.couponCode) : null;
  const voucher = coupon?.ok ? coupon.voucher : null;
  const totals = computeTotals(
    priced.map(({ line, article }) => ({ qty: line.qty, price: article!.price, finalPrice: article!.finalPrice })),
    delivery.price,
    voucher,
  );
  if (totals.total !== req.expectedTotal) return pricesChanged();

  // The gateway does not apply coupons yet: the kitchen reads the amount to collect in the note.
  const couponNote = voucher
    ? `Code promo ${voucher.code} (-${voucher.value} %) : -${formatPrice(totals.voucherDiscount, "fr")}. ` +
      `Total à encaisser : ${formatPrice(totals.total, "fr")}.`
    : null;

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
      clientNote: [req.note?.trim(), couponNote].filter(Boolean).join("\n\n") || null,
      metadata: {
        source: "web",
        locale: req.locale,
        paymentMethod: "CASH_ON_DELIVERY",
        coupon: voucher ? { code: voucher.code, percent: voucher.value, discount: totals.voucherDiscount } : null,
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
