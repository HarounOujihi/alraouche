"use client";

import { useCart, type CartLine } from "@/lib/cart-store";
import { computeTotals, round, type Totals } from "@/lib/pricing";
import { validateVoucher, type VoucherCheck } from "@/lib/vouchers";
import type { Voucher } from "@/types/schema";

export interface CartPricing {
  lines: CartLine[];
  couponCode: string | null;
  /** null when no coupon is stored */
  couponCheck: VoucherCheck | null;
  /** the stored coupon when it is currently eligible */
  voucher: Voucher | null;
  totals: Totals;
}

/**
 * Cart lines + totals. The stored coupon is re-validated against the current
 * subtotal on every render: a minimum-amount code drops out when the cart shrinks.
 */
export function useCartPricing(deliveryPrice: number): CartPricing {
  const lines = useCart((s) => s.lines);
  const couponCode = useCart((s) => s.couponCode);
  const subtotal = round(lines.reduce((sum, l) => sum + l.qty * l.finalPrice, 0));
  const couponCheck = couponCode ? validateVoucher(couponCode, subtotal) : null;
  const voucher = couponCheck?.ok ? couponCheck.voucher : null;
  const totals = computeTotals(lines, deliveryPrice, voucher);
  return { lines, couponCode, couponCheck, voucher, totals };
}
