"use client";

import { useEffect, useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartArticle, Localized } from "@/lib/data/types";
import { MAX_QTY } from "@/lib/order";
import type { AppliedVoucher } from "@/lib/pricing";

/**
 * A cart line keeps a snapshot of the article (names in every locale, price,
 * pricing/discount ids). Maps to the API `CartItem { articleId, qty, metadata }`.
 */
export interface CartLine {
  articleId: string;
  slug: string;
  names: Localized;
  image: string | null;
  price: number;
  finalPrice: number;
  idPricing: string | null;
  idDiscount: string | null;
  idUnit: string | null;
  qty: number;
}

const toLine = (a: CartArticle, qty: number): CartLine => ({
  articleId: a.id,
  slug: a.slug,
  names: a.names,
  image: a.image,
  price: a.price,
  finalPrice: a.finalPrice,
  idPricing: a.idPricing,
  idDiscount: a.discount?.id ?? null,
  idUnit: a.idUnit,
  qty,
});

interface CartState {
  lines: CartLine[];
  /** Coupon checked against the restaurant's vouchers when it was entered (checked again at order time) */
  coupon: AppliedVoucher | null;
  add: (article: CartArticle, qty?: number) => void;
  /** Refresh every line from the current catalogue; lines whose dish is gone are dropped. */
  sync: (articles: CartArticle[]) => void;
  setQty: (articleId: string, qty: number) => void;
  remove: (articleId: string) => void;
  clear: () => void;
  setCoupon: (coupon: AppliedVoucher | null) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: null,
      add: (a, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.articleId === a.id);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.articleId === a.id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
              ),
            };
          }
          return { lines: [...s.lines, toLine(a, Math.min(MAX_QTY, qty))] };
        }),
      sync: (articles) =>
        set((s) => {
          const byId = new Map(articles.map((a) => [a.id, a]));
          return {
            lines: s.lines.flatMap((l) => {
              const a = byId.get(l.articleId);
              return a ? [toLine(a, l.qty)] : [];
            }),
          };
        }),
      setQty: (articleId, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.articleId !== articleId)
              : s.lines.map((l) => (l.articleId === articleId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (articleId) => set((s) => ({ lines: s.lines.filter((l) => l.articleId !== articleId) })),
      clear: () => set({ lines: [], coupon: null }),
      setCoupon: (coupon) => set({ coupon }),
    }),
    {
      name: "alraouche:cart",
      // v1 stored a bare code accepted by the former test mode; it is dropped.
      version: 2,
      migrate: (persisted) => ({ lines: (persisted as { lines?: CartLine[] } | null)?.lines ?? [], coupon: null }),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, coupon: s.coupon }),
    },
  ),
);

const noopSubscribe = () => () => {};

/**
 * False during prerender and the first client render, true after hydration.
 * Gate anything that reads the persisted cart to avoid hydration mismatches.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Brings the stored cart in line with the catalogue the page was rendered with. */
export function useCartSync(articles: CartArticle[]) {
  const sync = useCart((s) => s.sync);
  useEffect(() => sync(articles), [sync, articles]);
}

export function useCartCount() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  return hydrated ? count : 0;
}
