import { vouchers } from "@/data/seed/vouchers";
import type { Voucher } from "@/types/schema";

/**
 * Test mode: while the API is not wired, any non-empty code is accepted and
 * gives this percentage off. Set to `false` to only accept the seeded codes.
 */
export const ACCEPT_ANY_COUPON = true;
export const TEST_COUPON_PERCENT = 10;

export type VoucherCheck =
  | { ok: true; voucher: Voucher }
  | { ok: false; reason: "empty" | "unknown" | "expired" | "minimum"; minOrderAmount?: number };

export const normalizeCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, "");

/** Mirrors the API validation: active, in date, minimum order reached. */
export function validateVoucher(code: string, subtotal: number, now = Date.now()): VoucherCheck {
  const normalized = normalizeCode(code);
  if (!normalized) return { ok: false, reason: "empty" };
  const found = vouchers.find((v) => v.code === normalized);
  if (found) {
    if (!found.isActive || now < Date.parse(found.startDate) || now > Date.parse(found.endDate)) {
      return { ok: false, reason: "expired" };
    }
    if (found.minOrderAmount != null && subtotal < found.minOrderAmount) {
      return { ok: false, reason: "minimum", minOrderAmount: found.minOrderAmount };
    }
    return { ok: true, voucher: found };
  }
  if (!ACCEPT_ANY_COUPON) return { ok: false, reason: "unknown" };
  return {
    ok: true,
    voucher: {
      ...vouchers[0],
      id: `vch-test-${normalized}`,
      code: normalized,
      designation: `-${TEST_COUPON_PERCENT} %`,
      type: "PERCENTAGE",
      value: TEST_COUPON_PERCENT,
      minOrderAmount: null,
    },
  };
}
