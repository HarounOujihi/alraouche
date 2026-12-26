"use client";

import { AlertCircle, BadgePercent, FlaskConical, Ticket, X } from "lucide-react";
import { useId, useState } from "react";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart } from "@/lib/cart-store";
import { formatPrice, round } from "@/lib/pricing";
import { ACCEPT_ANY_COUPON, validateVoucher, type VoucherCheck } from "@/lib/vouchers";
import type { CartPricing } from "./useCartPricing";

/** Coupon input, or the applied code as a removable chip (with why it is on hold, if it is). */
export function CouponField({ pricing }: { pricing: CartPricing }) {
  const { locale, dict } = useI18n();
  const t = dict.cart.coupon;
  const setCoupon = useCart((s) => s.setCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const { couponCode, couponCheck, totals } = pricing;

  const reasonText = (check: Extract<VoucherCheck, { ok: false }>) =>
    check.reason === "minimum" && check.minOrderAmount != null
      ? fill(t.errors.minimum, {
          amount: formatPrice(check.minOrderAmount, locale),
          missing: formatPrice(round(check.minOrderAmount - totals.subtotal), locale),
        })
      : t.errors[check.reason];

  const apply = () => {
    const check = validateVoucher(code, totals.subtotal);
    if (!check.ok) {
      setError(reasonText(check));
      return;
    }
    setCoupon(check.voucher.code);
    setCode("");
    setError(null);
  };

  if (couponCode) {
    const onHold = couponCheck && !couponCheck.ok ? couponCheck : null;
    return (
      <div className="space-y-2">
        <div
          className={`flex min-h-12 items-center gap-2.5 rounded-2xl px-3.5 py-2 ${
            onHold ? "bg-sand text-ink-soft" : "bg-cedar-soft text-cedar"
          }`}
        >
          <Ticket className="size-5 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 text-sm font-bold">
            {fill(onHold ? t.inactive : t.applied, { code: couponCode })}
          </span>
          <button
            type="button"
            onClick={() => setCoupon(null)}
            className="-me-1.5 grid size-9 shrink-0 place-items-center rounded-full hover:bg-ink/8"
            aria-label={fill(t.remove, { code: couponCode })}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        {onHold && (
          <p className="flex items-start gap-1.5 text-[0.8125rem] font-semibold text-sumac" role="status">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {reasonText(onHold)}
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
              apply();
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
        <button type="button" onClick={apply} className="btn btn-outline h-12 shrink-0">
          {t.apply}
        </button>
      </div>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[0.8125rem] font-semibold text-sumac" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      {ACCEPT_ANY_COUPON && (
        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted">
          <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {t.testMode}
        </p>
      )}
    </div>
  );
}
