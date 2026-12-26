"use client";

import { ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart, useHydrated } from "@/lib/cart-store";
import { lp } from "@/lib/paths";
import { computeTotals, formatPrice } from "@/lib/pricing";

/** Desktop side panel on the menu: live cart with quick quantity edits. */
export function CartSummaryPanel({ deliveryPrice }: { deliveryPrice: number }) {
  const { locale, dict } = useI18n();
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const shown = hydrated ? lines : [];
  const totals = computeTotals(shown, deliveryPrice, null);
  const a = dict.common.actions;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-sand px-5 py-4">
        <ShoppingBag className="size-5 text-gold" aria-hidden />
        <h2 className="font-display text-lg font-semibold">{dict.common.nav.cart}</h2>
        {totals.itemCount > 0 && (
          <span className="ms-auto text-sm text-ink-muted">{fill(dict.common.cartBar.items, { count: totals.itemCount })}</span>
        )}
      </div>
      {shown.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-10 text-center text-ink-muted">
          <Emblem className="mb-4 h-20 text-sand-deep" />
          <p className="text-sm">{dict.cart.empty.text}</p>
        </div>
      ) : (
        <>
          <ul className="max-h-[50vh] divide-y divide-sand overflow-y-auto px-5">
            {shown.map((l) => (
              <li key={l.articleId} className="flex items-center gap-3 py-3">
                {l.image && <Image src={l.image} alt="" width={96} height={96} className="size-12 rounded-xl object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{l.names[locale]}</p>
                  <p className="text-xs text-ink-muted tabular-nums">{formatPrice(l.finalPrice * l.qty, locale)}</p>
                </div>
                <div className="flex items-center rounded-full bg-paper">
                  <button
                    type="button"
                    onClick={() => setQty(l.articleId, l.qty - 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-sand"
                    aria-label={`${a.decrease} · ${l.names[locale]}`}
                  >
                    <Minus className="size-3.5" aria-hidden />
                  </button>
                  <span className="min-w-5 text-center text-sm font-bold tabular-nums">{l.qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(l.articleId, l.qty + 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-sand"
                    aria-label={`${a.increase} · ${l.names[locale]}`}
                  >
                    <Plus className="size-3.5" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-sand bg-paper/60 px-5 py-4">
            <div className="flex justify-between text-sm">
              <span className="text-ink-soft">{dict.cart.summary.subtotal}</span>
              <span className="font-extrabold tabular-nums">{formatPrice(totals.subtotal, locale)}</span>
            </div>
            <Link href={lp(locale, "/checkout")} className="btn btn-primary w-full">
              {dict.common.nav.checkout}
              <ArrowRight className="flip-rtl size-4" aria-hidden />
            </Link>
            <Link href={lp(locale, "/cart")} className="btn btn-ghost btn-sm w-full">
              {a.viewCart}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

/** Phone: floating pill above the tab bar while the cart has items. */
export function FloatingCartBar() {
  const { locale, dict } = useI18n();
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  if (!hydrated || lines.length === 0) return null;
  const totals = computeTotals(lines, 0, null);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--tabbar-h)+0.75rem)] z-30 px-4 lg:hidden">
      <Link
        href={lp(locale, "/cart")}
        className="pointer-events-auto mx-auto flex max-w-lg items-center gap-3 rounded-full bg-ink py-2 ps-2 pe-5 text-cream shadow-lift animate-rise"
      >
        <span key={totals.itemCount} className="grid size-10 place-items-center rounded-full bg-gold text-sm font-extrabold text-white animate-pop">
          {totals.itemCount}
        </span>
        <span className="text-sm font-bold">{dict.common.cartBar.view}</span>
        <span className="ms-auto font-extrabold tabular-nums">{formatPrice(totals.subtotal, locale)}</span>
      </Link>
    </div>
  );
}
