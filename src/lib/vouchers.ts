import type { AppliedVoucher } from "@/lib/pricing";
import type { VoucherType } from "@/types/schema";

/** A `vouchers` row as the gateway returns it. */
export interface VoucherRow {
  code: string;
  type: VoucherType;
  value: number;
  minOrderAmount: number | null;
  maxUsageCount: number | null;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  idClient: string | null;
  idArticle: string | null;
}

export type VoucherCheck =
  | { ok: true; voucher: AppliedVoucher }
  | { ok: false; reason: "empty" | "unknown" | "expired" }
  | { ok: false; reason: "minimum"; minOrderAmount: number };

/** Types the order totals know how to apply; buy-X-get-Y vouchers are not offered on the site. */
const SUPPORTED: readonly VoucherType[] = ["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"];

export const normalizeCode = (code: string) => code.trim().replace(/\s+/g, "");

/**
 * Whether a voucher of the restaurant can be used by a guest for this dishes subtotal. Only public vouchers
 * (no client, no article restriction) of a supported type are accepted.
 */
export function checkVoucher(row: VoucherRow | null, subtotal: number, now = Date.now()): VoucherCheck {
  if (!row || row.idClient || row.idArticle || !SUPPORTED.includes(row.type)) return { ok: false, reason: "unknown" };
  const exhausted = row.maxUsageCount != null && row.usedCount >= row.maxUsageCount;
  if (!row.isActive || exhausted || now < Date.parse(row.startDate) || now > Date.parse(row.endDate)) {
    return { ok: false, reason: "expired" };
  }
  if (row.minOrderAmount != null && subtotal < row.minOrderAmount) {
    return { ok: false, reason: "minimum", minOrderAmount: row.minOrderAmount };
  }
  return {
    ok: true,
    voucher: { code: row.code, type: row.type, value: row.value, minOrderAmount: row.minOrderAmount },
  };
}
