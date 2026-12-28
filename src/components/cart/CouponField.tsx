"use client";

import { AlertCircle, BadgePercent, Loader2, Ticket, X } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { checkCoupon } from "@/app/[locale]/checkout/actions";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart } from "@/lib/cart-store";
import { formatPrice, round } from "@/lib/pricing";
import type { VoucherCheck } from "@/lib/vouchers";
import type { CartPricing } from "./useCartPricing";

/** Coupon input, checked against the restaurant's vouchers, or the applied code as a removable chip. */
export function CouponField({ pricing }: { pricing: CartPricing }) {
  const { locale, dict } = useI18n();
  const t = dict.cart.coupon;
  const setCoupon = useCart((s) => s.setCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, startChecking] = useTransition();
  const inputId = useId();
  const errorId = useId();
  const { coupon, voucher, totals } = pricing;

  const minimumText = (minOrderAmount: number) =>
    fill(t.errors.minimum, {
      amount: formatPrice(minOrderAmount, locale),
      missing: formatPrice(round(minOrderAmount - totals.subtotal), locale),
    });
  const reasonText = (check: Extract<VoucherCheck, { ok: false }>) =>
    check.reason === "minimum" ? minimumText(check.minOrderAmount) : t.errors[check.reason];

  const apply = () =>
    startChecking(async () => {
      let check: VoucherCheck;
      try {
        check = await checkCoupon(code, totals.subtotal);
      } catch {
        setError(t.errors.unavailable);
        return;
      }
      if (!check.ok) {
        setError(reasonText(check));
        return;
      }
      setCoupon(check.voucher);
      setCode("");
      setError(null);
    });

  if (coupon) {
    const onHold = !voucher && coupon.minOrderAmount != null;
    return (
      <div className="space-y-2">
        <div
          className={`flex min-h-12 items-center gap-2.5 rounded-2xl px-3.5 py-2 ${
            onHold ? "bg-sand text-ink-soft" : "bg-cedar-soft text-cedar"
          }`}
        >
          <Ticket className="size-5 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 text-sm font-bold">
            {fill(onHold ? t.inactive : t.applied, { code: coupon.code })}
          </span>
          <button
            type="button"
            onClick={() => setCoupon(null)}
            className="-me-1.5 grid size-9 shrink-0 place-items-center rounded-full hover:bg-ink/8"
            aria-label={fill(t.remove, { code: coupon.code })}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        {onHold && (
          <p className="flex items-start gap-1.5 text-[0.8125rem] font-semibold text-sumac" role="status">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {minimumText(coupon.minOrderAmount!)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="flex items-center gap-1.5 text-sm font-bold">
        <BadgePercent className="size-4 text-gold" aria-hidden />
        {t.label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (!checking) apply();
            }
          }}
          placeholder={t.placeholder}
          className="input min-w-0 flex-1 uppercase placeholder:normal-case"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button type="button" onClick={apply} disabled={checking} className="btn btn-outline h-12 shrink-0">
          {checking && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {t.apply}
        </button>
      </div>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[0.8125rem] font-semibold text-sumac" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
