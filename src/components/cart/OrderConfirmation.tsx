"use client";

import { ArrowRight, Banknote, Check, Clock, MapPin, MessageSquareText, Phone, SearchX, UserRound } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { intlLocale } from "@/i18n/config";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useHydrated } from "@/lib/cart-store";
import { getOrder } from "@/lib/order";
import { lp } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";
import { TotalsBlock } from "./TotalsBlock";

/** Reads `?ref=`: render inside <Suspense>. */
export function OrderConfirmation({ phone, phoneDisplay }: { phone: string; phoneDisplay: string }) {
  const { locale, dict } = useI18n();
  const hydrated = useHydrated();
  const ref = useSearchParams().get("ref");
  const t = dict.cart.order;

  if (!hydrated) return <OrderSkeleton />;

  const order = ref ? getOrder(ref) : null;
  const menuHref = lp(locale, "/menu");

  if (!order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center animate-rise">
        <span className="mb-6 grid size-20 place-items-center rounded-full bg-sand text-ink-muted">
          <SearchX className="size-9" aria-hidden />
        </span>
        <h1 className="heading-md">{t.notFoundTitle}</h1>
        <p className="mt-3 text-pretty text-ink-soft">{t.notFoundText}</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href={menuHref} className="btn btn-primary h-13 px-7">
            {t.backToMenu}
            <ArrowRight className="size-4 flip-rtl" aria-hidden />
          </Link>
          <a href={`tel:${phone}`} className="btn btn-ghost h-13 px-7">
            <Phone className="size-4" aria-hidden />
            <span dir="ltr">{phoneDisplay}</span>
          </a>
        </div>
      </div>
    );
  }

  const { header, customer, totals, lines } = order;
  const placedAt = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long", timeStyle: "short", hourCycle: "h23" }).format(
    new Date(header.createdAt),
  );

  return (
    <div className="mx-auto max-w-3xl">
      <header className="flex flex-col items-center text-center animate-rise">
        <div className="relative mb-6 grid size-36 place-items-center">
          <span className="absolute inset-0 arch bg-cedar-soft" aria-hidden />
          <Emblem className="absolute w-24 text-cedar/15" />
          <span className="relative grid size-16 place-items-center rounded-full bg-cedar text-white shadow-lift animate-pop">
            <Check className="size-9" strokeWidth={3} aria-hidden />
          </span>
        </div>
        <p className="eyebrow mb-2">{t.eyebrow}</p>
        <h1 className="heading-lg text-balance">{t.title}</h1>
        <p className="mt-3 max-w-md text-pretty text-ink-soft">{t.text}</p>
      </header>

      <section className="card mt-8 overflow-hidden">
        <div className="grain flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-4 text-cream sm:px-6">
          <div>
            <p className="text-xs font-semibold text-cream/70">{t.reference}</p>
            <p className="font-mono text-xl font-bold tracking-wider" dir="ltr">
              {header.reference}
            </p>
          </div>
          <p className="text-xs text-cream/70">{fill(t.placedAt, { date: placedAt })}</p>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cedar-soft text-cedar">
              <Banknote className="size-5" aria-hidden />
            </span>
            <p className="font-semibold">{fill(t.pay, { total: formatPrice(totals.total, locale) })}</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-gold">
              <Clock className="size-5" aria-hidden />
            </span>
            <p>
              <span className="block text-sm text-ink-muted">{t.eta}</span>
              <span className="font-bold">{t.etaValue}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">{t.deliverTo}</h2>
          <p className="flex items-start gap-3">
            <UserRound className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            <span>
              <span className="block font-semibold">{customer.name}</span>
              <span className="text-sm text-ink-soft tabular-nums" dir="ltr">
                {customer.phone.replace(/^\+216(\d{2})(\d{3})(\d{3})$/, "+216 $1 $2 $3")}
              </span>
              {customer.email && <span className="block text-sm text-ink-soft">{customer.email}</span>}
            </span>
          </p>
          <p className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            <span>
              <span className="block font-semibold">{customer.street}</span>
              {customer.landmark && <span className="text-sm text-ink-soft">{customer.landmark}</span>}
            </span>
          </p>
          {header.note && (
            <div className="flex items-start gap-3">
              <MessageSquareText className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
              <p>
                <span className="block text-sm text-ink-muted">{t.note}</span>
                <span className="text-sm whitespace-pre-line">{header.note}</span>
              </p>
            </div>
          )}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">{t.details}</h2>
          <ul className="mb-5 space-y-2.5">
            {lines.map((l) => (
              <li key={l.articleId} className="flex items-baseline gap-3 text-[0.9375rem]">
                <span className="font-extrabold tabular-nums text-gold">{l.qty}×</span>
                <span className="min-w-0 flex-1 font-semibold">{l.names[locale]}</span>
                <span className="font-bold tabular-nums">{formatPrice(l.qty * l.finalPrice, locale)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-sand pt-4">
            <TotalsBlock totals={totals} voucherCode={order.voucherCode} delivery={order.delivery} />
          </div>
        </section>
      </div>

      <section className="mt-5 flex flex-col items-center gap-4 rounded-3xl bg-sand/60 p-5 text-center sm:p-6">
        <p className="text-sm text-ink-soft">{t.callHint}</p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a href={`tel:${phone}`} className="btn btn-primary h-13 px-7">
            <Phone className="size-4" aria-hidden />
            {t.call}
            <span className="font-semibold opacity-80" dir="ltr">
              {phoneDisplay}
            </span>
          </a>
          <Link href={menuHref} className="btn btn-outline h-13 px-7">
            {t.backToMenu}
            <ArrowRight className="size-4 flip-rtl" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}

export function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse" aria-hidden>
      <div className="mx-auto mb-6 size-36 arch bg-sand" />
      <div className="mx-auto h-10 w-64 rounded-2xl bg-sand" />
      <div className="mt-8 h-40 rounded-3xl bg-white shadow-soft" />
      <div className="mt-5 h-56 rounded-3xl bg-white shadow-soft" />
    </div>
  );
}
