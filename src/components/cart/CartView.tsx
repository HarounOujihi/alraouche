"use client";

import { ArrowRight, Banknote, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart, useCartSync, useHydrated } from "@/lib/cart-store";
import type { CartArticle, DeliveryArticle } from "@/lib/data/types";
import { lp } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";
import { CartEmptyState, CartSkeleton } from "./CartEmptyState";
import { CartLineItem } from "./CartLineItem";
import { CouponField } from "./CouponField";
import { TotalsBlock } from "./TotalsBlock";
import { useCartPricing } from "./useCartPricing";

export function CartView({ delivery, catalog }: { delivery: DeliveryArticle; catalog: CartArticle[] }) {
  const { locale, dict } = useI18n();
  const hydrated = useHydrated();
  useCartSync(catalog);
  const pricing = useCartPricing(delivery.price);
  const clear = useCart((s) => s.clear);
  const t = dict.cart;
  const { lines, totals } = pricing;
  const checkoutHref = lp(locale, "/checkout");

  if (hydrated && lines.length === 0) {
    return (
      <div className="container-page pb-tabbar">
        <CartEmptyState title={t.empty.title} text={t.empty.text} />
      </div>
    );
  }

  return (
    <div className="container-page pt-6 pb-[calc(var(--tabbar-h)+6.5rem)] sm:pt-10 lg:pt-14 lg:pb-20">
      <header className="mb-6 sm:mb-8">
        <p className="eyebrow mb-2">{t.cart.eyebrow}</p>
        <h1 className="heading-lg">{t.cart.title}</h1>
        {hydrated && (
          <p className="mt-2 text-sm font-semibold text-ink-muted">{fill(t.cart.items, { count: totals.itemCount })}</p>
        )}
      </header>

      {!hydrated ? (
        <CartSkeleton />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-10">
          <section aria-label={t.cart.title}>
            <ul className="space-y-3">
              {lines.map((line) => (
                <CartLineItem key={line.articleId} line={line} />
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Link href={lp(locale, "/menu")} className="btn btn-ghost btn-sm">
                <Plus className="size-4" aria-hidden />
                {t.cart.addMore}
              </Link>
              <button type="button" onClick={clear} className="btn btn-sm text-ink-muted hover:text-sumac">
                <Trash2 className="size-4" aria-hidden />
                {t.cart.clear}
              </button>
            </div>
          </section>

          <aside className="card space-y-6 p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
            <h2 className="heading-md">{t.summary.title}</h2>
            <CouponField pricing={pricing} />
            <TotalsBlock totals={totals} voucherCode={pricing.voucher?.code ?? null} delivery={delivery} />
            <p className="text-xs text-ink-muted">{t.summary.deliveryHint}</p>
            <Link href={checkoutHref} className="btn btn-primary hidden h-14 w-full text-base lg:flex">
              {t.cart.checkout}
              <ArrowRight className="size-5 flip-rtl" aria-hidden />
            </Link>
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <Banknote className="size-4 shrink-0 text-cedar" aria-hidden />
              {t.cart.secure}
            </p>
          </aside>
        </div>
      )}

      {hydrated && (
        <div className="fixed inset-x-0 bottom-[var(--tabbar-h)] z-30 border-t border-ink/8 bg-paper/95 backdrop-blur-xl lg:hidden">
          <div className="container-page flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink-muted">{t.summary.total}</p>
              <p className="font-display text-xl font-semibold whitespace-nowrap tabular-nums">{formatPrice(totals.total, locale)}</p>
            </div>
            <Link href={checkoutHref} className="btn btn-primary h-13 px-6 text-base">
              {t.cart.checkout}
              <ArrowRight className="size-5 flip-rtl" aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
