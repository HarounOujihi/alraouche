"use client";

import { useCart, type CartLine } from "@/lib/cart-store";
import { computeTotals, type AppliedVoucher, type Totals } from "@/lib/pricing";

export interface CartPricing {
  lines: CartLine[];
  /** the stored coupon, applied or on hold */
  coupon: AppliedVoucher | null;
  /** the stored coupon when the dishes subtotal reaches its minimum */
  voucher: AppliedVoucher | null;
  totals: Totals;
}

/** Cart lines + totals. A minimum-amount coupon is put on hold while the cart is below it. */
export function useCartPricing(deliveryPrice: number): CartPricing {
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const totals = computeTotals(lines, deliveryPrice, coupon);
  const voucher = coupon && totals.subtotal >= (coupon.minOrderAmount ?? 0) ? coupon : null;
  return { lines, coupon, voucher, totals };
}
