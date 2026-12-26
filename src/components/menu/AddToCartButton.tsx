"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useCart, useHydrated } from "@/lib/cart-store";
import type { MenuArticle } from "@/lib/data/types";

/**
 * Round "+" on cards; turns into a −/qty/+ stepper once the dish is in the cart.
 * `size="lg"` renders a full-width pill for product pages.
 */
export function AddToCartButton({ article, size = "sm" }: { article: MenuArticle; size?: "sm" | "lg" }) {
  const { dict } = useI18n();
  const hydrated = useHydrated();
  const qty = useCart((s) => s.lines.find((l) => l.articleId === article.id)?.qty ?? 0);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const [flash, setFlash] = useState(false);
  const a = dict.common.actions;
  const inCart = hydrated ? qty : 0;

  const onAdd = () => {
    add(article);
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
    navigator.vibrate?.(12);
  };

  if (size === "lg") {
    return (
      <button type="button" onClick={onAdd} className="btn btn-primary h-14 w-full text-base">
        {flash ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
        {flash ? a.added : a.addToCart}
        {inCart > 0 && (
          <span className="ms-1 rounded-full bg-white/15 px-2 py-0.5 text-xs tabular-nums">×{inCart}</span>
        )}
      </button>
    );
  }

  if (inCart > 0) {
    return (
      <div className="flex items-center rounded-full bg-ink text-cream shadow-soft" onClick={(e) => e.preventDefault()}>
        <button
          type="button"
          onClick={() => setQty(article.id, inCart - 1)}
          className="grid size-9 place-items-center rounded-full hover:bg-white/10"
          aria-label={`${a.decrease} · ${article.name}`}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <span key={inCart} className="min-w-5 text-center text-sm font-extrabold tabular-nums animate-pop" aria-live="polite">
          {inCart}
        </span>
        <button
          type="button"
          onClick={onAdd}
          className="grid size-9 place-items-center rounded-full hover:bg-white/10"
          aria-label={`${a.increase} · ${article.name}`}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        onAdd();
      }}
      className="grid size-10 place-items-center rounded-full bg-ink text-cream shadow-soft transition-transform hover:scale-105 active:scale-95"
      aria-label={`${a.addToCart} · ${article.name}`}
    >
      <Plus className="size-5" aria-hidden />
    </button>
  );
}
