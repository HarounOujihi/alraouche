"use client";

import { Bike, Sparkles } from "lucide-react";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import type { Localized } from "@/lib/data/types";
import { formatPrice, round, type Totals } from "@/lib/pricing";

/** Dishes (gross) − dish discounts − coupon + delivery = total. */
export function TotalsBlock({
  totals,
  voucherCode,
  delivery,
  totalLabel,
}: {
  totals: Totals;
  /** code of the eligible voucher, if any */
  voucherCode: string | null;
  delivery: { names: Localized; price: number };
  totalLabel?: string;
}) {
  const { locale, dict } = useI18n();
  const t = dict.cart.summary;
  const money = (v: number) => formatPrice(v, locale);
  const saved = round(totals.articleSavings + totals.voucherDiscount + (totals.deliveryWaived ? delivery.price : 0));

  return (
    <div>
      <dl className="space-y-2.5 text-[0.9375rem]">
        <Row label={fill(t.dishes, { count: totals.itemCount })} value={money(totals.gross)} />
        {totals.articleSavings > 0 && (
          <Row label={t.savings} value={money(totals.articleSavings)} negative className="text-sumac" />
        )}
        {voucherCode && totals.voucherDiscount > 0 && (
          <Row label={fill(t.coupon, { code: voucherCode })} value={money(totals.voucherDiscount)} negative className="text-sumac" />
        )}
        <div className="flex items-baseline justify-between gap-4">
          <dt className="flex items-center gap-1.5 text-ink-soft">
            <Bike className="size-4 text-gold" aria-hidden />
            {delivery.names[locale]}
          </dt>
          <dd className="font-bold tabular-nums">
            {totals.deliveryWaived ? (
              <span className="inline-flex items-baseline gap-2">
                <s className="text-[0.8125rem] font-semibold text-ink-muted">{money(delivery.price)}</s>
                <span className="text-cedar">{t.deliveryFree}</span>
              </span>
            ) : (
              money(delivery.price)
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-dashed border-sand-deep pt-4">
        <span className="font-display text-lg font-semibold">{totalLabel ?? t.total}</span>
        <span className="font-display text-2xl font-semibold tabular-nums">{money(totals.total)}</span>
      </div>
      {saved > 0 && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sumac-soft px-3 py-1 text-xs font-bold text-sumac">
          <Sparkles className="size-3.5" aria-hidden />
          {fill(t.youSave, { amount: money(saved) })}
        </p>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  negative = false,
  className = "",
}: {
  label: string;
  value: string;
  negative?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${className}`}>
      <dt className={className ? "" : "text-ink-soft"}>{label}</dt>
      <dd className="font-bold tabular-nums" dir={negative ? "ltr" : undefined}>
        {negative ? `−${value}` : value}
      </dd>
    </div>
  );
}
