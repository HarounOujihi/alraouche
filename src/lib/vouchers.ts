import type { AppliedVoucher } from "@/lib/pricing";

/** Test mode: the restaurant has no coupon codes yet, so any non-empty code gives this percentage off. */
export const TEST_COUPON_PERCENT = 10;

export type VoucherCheck = { ok: true; voucher: AppliedVoucher } | { ok: false; reason: "empty" };

/** Checked the same way in the browser and when the order is placed. */
export function validateVoucher(code: string): VoucherCheck {
  const normalized = code.trim().toUpperCase().replace(/\s+/g, "");
  if (!normalized) return { ok: false, reason: "empty" };
  return {
    ok: true,
    voucher: { code: normalized, type: "PERCENTAGE", value: TEST_COUPON_PERCENT, minOrderAmount: null },
  };
}
