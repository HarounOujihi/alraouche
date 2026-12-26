"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Localized, MenuArticle } from "@/lib/data/types";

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

interface CartState {
  lines: CartLine[];
  couponCode: string | null;
  add: (article: MenuArticle, qty?: number) => void;
  setQty: (articleId: string, qty: number) => void;
  remove: (articleId: string) => void;
  clear: () => void;
  setCoupon: (code: string | null) => void;
}

export const MAX_QTY = 50;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      couponCode: null,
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
          const line: CartLine = {
            articleId: a.id,
            slug: a.slug,
            names: a.names,
            image: a.image,
            price: a.price,
            finalPrice: a.finalPrice,
            idPricing: a.idPricing,
            idDiscount: a.discount?.id ?? null,
            idUnit: a.idUnit,
            qty: Math.min(MAX_QTY, qty),
          };
          return { lines: [...s.lines, line] };
        }),
      setQty: (articleId, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.articleId !== articleId)
              : s.lines.map((l) => (l.articleId === articleId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (articleId) => set((s) => ({ lines: s.lines.filter((l) => l.articleId !== articleId) })),
      clear: () => set({ lines: [], couponCode: null }),
      setCoupon: (couponCode) => set({ couponCode }),
    }),
    {
      name: "alraouche:cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, couponCode: s.couponCode }),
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

export function useCartCount() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  return hydrated ? count : 0;
}
