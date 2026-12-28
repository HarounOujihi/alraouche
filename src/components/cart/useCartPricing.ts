"use client";

import { useCart, type CartLine } from "@/lib/cart-store";
import { computeTotals, type AppliedVoucher, type Totals } from "@/lib/pricing";
import { validateVoucher } from "@/lib/vouchers";

export interface CartPricing {
  lines: CartLine[];
  /** the stored coupon, applied */
  voucher: AppliedVoucher | null;
  totals: Totals;
}

/** Cart lines + totals with the stored coupon applied. */
export function useCartPricing(deliveryPrice: number): CartPricing {
  const lines = useCart((s) => s.lines);
  const couponCode = useCart((s) => s.couponCode);
  const check = couponCode ? validateVoucher(couponCode) : null;
  const voucher = check?.ok ? check.voucher : null;
  return { lines, voucher, totals: computeTotals(lines, deliveryPrice, voucher) };
}
