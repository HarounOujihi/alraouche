"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/ui/Price";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart, type CartLine } from "@/lib/cart-store";
import { MAX_QTY } from "@/lib/order";
import { lp } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";

export function CartLineItem({ line }: { line: CartLine }) {
  const { locale, dict } = useI18n();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const a = dict.common.actions;
  const t = dict.cart.cart;
  const name = line.names[locale];
  const discounted = line.finalPrice < line.price;

  return (
    <li className="flex gap-3.5 rounded-3xl bg-white p-3 shadow-soft sm:gap-5 sm:p-4">
      <Link
        href={lp(locale, `/menu/${line.slug}`)}
        className="size-22 shrink-0 overflow-hidden rounded-2xl bg-sand sm:size-28"
        tabIndex={-1}
        aria-hidden
      >
        {line.image && (
          <Image src={line.image} alt="" width={224} height={224} sizes="112px" className="size-full object-cover" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 font-display text-[1.0625rem] leading-snug font-semibold sm:text-lg">
            <Link href={lp(locale, `/menu/${line.slug}`)} className="hover:text-gold">
              {name}
            </Link>
          </h3>
          <button
            type="button"
            onClick={() => remove(line.articleId)}
            className="-me-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-sumac-soft hover:text-sumac"
            aria-label={fill(t.remove, { name })}
          >
            <Trash2 className="size-[1.125rem]" aria-hidden />
          </button>
        </div>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-xs text-ink-muted">
          <Price locale={locale} price={line.price} finalPrice={line.finalPrice} size="sm" />
          <span>{t.each}</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex items-center rounded-full bg-cream">
            <button
              type="button"
              onClick={() => setQty(line.articleId, line.qty - 1)}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-sand-deep/60"
              aria-label={`${a.decrease} · ${name}`}
            >
              {line.qty === 1 ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
            </button>
            <span key={line.qty} className="min-w-7 text-center font-extrabold tabular-nums animate-pop" aria-live="polite">
              {line.qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(line.articleId, line.qty + 1)}
              disabled={line.qty >= MAX_QTY}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-sand-deep/60 disabled:opacity-40"
              aria-label={`${a.increase} · ${name}`}
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
          <span className="text-end">
            <span className="sr-only">{t.lineTotal}: </span>
            <span className={`block font-extrabold tabular-nums ${discounted ? "text-sumac" : ""}`}>
              {formatPrice(line.qty * line.finalPrice, locale)}
            </span>
            {discounted && (
              <s className="block text-xs font-semibold text-ink-muted tabular-nums">
                {formatPrice(line.qty * line.price, locale)}
              </s>
            )}
          </span>
        </div>
      </div>
    </li>
  );
}
