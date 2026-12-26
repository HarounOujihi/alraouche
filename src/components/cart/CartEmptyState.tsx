"use client";

import { ArrowRight, Tag } from "lucide-react";
import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";
import { useI18n } from "@/i18n/I18nProvider";
import { lp } from "@/lib/paths";

export function CartEmptyState({ title, text }: { title: string; text: string }) {
  const { locale, dict } = useI18n();
  const t = dict.cart.empty;
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center animate-rise sm:py-16">
      <div className="relative mb-8 grid size-44 place-items-center">
        <span className="absolute inset-0 arch bg-sand" aria-hidden />
        <span className="absolute inset-3 arch border border-dashed border-gold/50" aria-hidden />
        <Emblem className="relative w-20 text-gold animate-float" />
      </div>
      <h1 className="heading-md text-balance">{title}</h1>
      <p className="mt-3 text-pretty text-ink-soft">{text}</p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link href={lp(locale, "/menu")} className="btn btn-primary h-13 px-7">
          {t.cta}
          <ArrowRight className="size-4 flip-rtl" aria-hidden />
        </Link>
        <Link href={lp(locale, "/promotions")} className="btn btn-ghost h-13 px-7">
          <Tag className="size-4" aria-hidden />
          {t.promos}
        </Link>
      </div>
    </div>
  );
}

/** Placeholder shown until the persisted cart is read on the client. */
export function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10" aria-hidden>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex animate-pulse gap-4 rounded-3xl bg-white p-3 shadow-soft">
            <div className="size-22 rounded-2xl bg-sand sm:size-28" />
            <div className="flex flex-1 flex-col gap-2 py-1">
              <div className="h-4 w-2/3 rounded-full bg-sand" />
              <div className="h-3 w-1/3 rounded-full bg-sand" />
              <div className="mt-auto h-9 w-28 rounded-full bg-cream" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden h-72 animate-pulse rounded-3xl bg-white shadow-soft lg:block" />
    </div>
  );
}
