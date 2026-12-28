"use client";

import { AlertCircle, ArrowLeft, Banknote, CheckCircle2, Loader2, MapPin, MessageSquareText, Phone, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { placeOrder } from "@/app/[locale]/checkout/actions";
import { useCart, useCartSync, useHydrated } from "@/lib/cart-store";
import type { CartArticle, DeliveryArticle, RestaurantInfo } from "@/lib/data/types";
import { NOTE_MAX, normalizePhone, saveOrder, type OrderResult } from "@/lib/order";
import { lp } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";
import { CartEmptyState, CartSkeleton } from "./CartEmptyState";
import { CouponField } from "./CouponField";
import { TotalsBlock } from "./TotalsBlock";
import { useCartPricing } from "./useCartPricing";

const CUSTOMER_KEY = "alraouche:customer";
const FORM_ID = "checkout-form";

type Field = "name" | "phone" | "email" | "street" | "landmark" | "note";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const FIELDS: Field[] = ["name", "phone", "email", "street", "landmark", "note"];
const EMPTY: Values = { name: "", phone: "", email: "", street: "", landmark: "", note: "" };

function loadCustomer(): Values {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return EMPTY;
    const values = { ...EMPTY };
    for (const f of FIELDS) {
      const v = (saved as Record<string, unknown>)[f];
      if (f !== "note" && typeof v === "string") values[f] = v;
    }
    return values;
  } catch {
    return EMPTY;
  }
}

export function CheckoutView({
  delivery,
  restaurant,
  catalog,
}: {
  delivery: DeliveryArticle;
  restaurant: RestaurantInfo;
  catalog: CartArticle[];
}) {
  const hydrated = useHydrated();
  useCartSync(catalog);
  if (!hydrated) {
    return (
      <div className="container-page pt-6 pb-tabbar sm:pt-10 lg:pt-14">
        <div className="mb-8 h-12 w-64 animate-pulse rounded-2xl bg-sand" aria-hidden />
        <CartSkeleton />
      </div>
    );
  }
  // Mounted on the client only: safe to read localStorage while initializing state.
  return <CheckoutForm delivery={delivery} restaurant={restaurant} />;
}

function CheckoutForm({ delivery, restaurant }: { delivery: DeliveryArticle; restaurant: RestaurantInfo }) {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const pricing = useCartPricing(delivery.price);
  const clear = useCart((s) => s.clear);
  const sync = useCart((s) => s.sync);
  const setCoupon = useCart((s) => s.setCoupon);
  const [values, setValues] = useState<Values>(loadCustomer);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const uid = useId();
  const t = dict.cart.checkout;
  const { lines, totals } = pricing;

  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = t.errors.name;
  if (!normalizePhone(values.phone)) errors.phone = t.errors.phone;
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = t.errors.email;
  if (values.street.trim().length < 4) errors.street = t.errors.street;
  if (values.note.length > NOTE_MAX) errors.note = fill(t.errors.note, { max: NOTE_MAX });
  const valid = Object.keys(errors).length === 0;

  if (placing) {
    return (
      <div className="container-page grid min-h-[60dvh] place-items-center pb-tabbar" role="status">
        <div className="flex flex-col items-center gap-5 text-center">
          <Emblem className="w-16 text-gold animate-float" />
          <p className="flex items-center gap-2 font-semibold text-ink-soft">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            {t.submitting}
          </p>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-page pb-tabbar">
        <CartEmptyState title={t.emptyTitle} text={t.emptyText} />
      </div>
    );
  }

  const id = (f: Field) => `${uid}-${f}`;
  const shownError = (f: Field) => ((attempted || touched[f]) && errors[f]) || undefined;
  const field = (f: Field) => ({
    id: id(f),
    name: f,
    value: values[f],
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f]: e.target.value })),
    onBlur: () => setTouched((s) => (s[f] ? s : { ...s, [f]: true })),
    "aria-invalid": shownError(f) ? true : undefined,
    "aria-describedby": shownError(f) ? `${id(f)}-error` : undefined,
  });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    setSubmitError(null);
    if (!valid) {
      const first = FIELDS.find((f) => errors[f]);
      if (first) document.getElementById(id(first))?.focus();
      return;
    }
    const trimmed = Object.fromEntries(FIELDS.map((f) => [f, values[f].trim()])) as Values;
    const customer = {
      name: trimmed.name,
      phone: normalizePhone(trimmed.phone) ?? trimmed.phone,
      email: trimmed.email || null,
      street: trimmed.street,
      landmark: trimmed.landmark || null,
    };
    const note = trimmed.note || null;
    setPlacing(true);
    let result: OrderResult;
    try {
      result = await placeOrder({
        locale,
        lines: lines.map(({ articleId, qty, finalPrice }) => ({ articleId, qty, finalPrice })),
        couponCode: pricing.voucher?.code ?? null,
        customer,
        note,
        expectedTotal: totals.total,
      });
    } catch {
      result = { ok: false, error: "failed" };
    }
    if (!result.ok) {
      if (result.error === "pricesChanged") sync(result.catalog);
      if (result.error === "couponInvalid") setCoupon(null);
      setSubmitError(t.errors[result.error]);
      setPlacing(false);
      return;
    }
    saveOrder({
      reference: result.reference,
      createdAt: result.createdAt,
      totals,
      lines: lines.map(({ articleId, names, image, qty, price, finalPrice }) => ({
        articleId,
        names,
        image,
        qty,
        price,
        finalPrice,
      })),
      customer,
      note,
      delivery: { names: delivery.names, price: delivery.price },
      voucherCode: pricing.voucher?.code ?? null,
    });
    const { name, phone, email, street, landmark } = trimmed;
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, email, street, landmark }));
    clear();
    navigator.vibrate?.(20);
    router.push(`${lp(locale, "/order")}?ref=${encodeURIComponent(result.reference)}`);
  };

  const submitErrorBox = submitError && (
    <p className="flex items-start gap-2 rounded-2xl bg-sumac/10 p-3 text-sm font-semibold text-sumac" role="alert">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {submitError}
    </p>
  );

  // Looks disabled while invalid but stays clickable: a click reveals the errors and focuses the first one.
  const submitBlocked = attempted && !valid;
  const submitButton = (className: string) => (
    <button
      type="submit"
      form={FORM_ID}
      aria-disabled={!valid || undefined}
      className={`btn btn-primary text-base ${valid ? "" : "opacity-50"} ${className}`}
    >
      <CheckCircle2 className="size-5" aria-hidden />
      {t.submit}
    </button>
  );

  return (
    <div className="container-page pt-6 pb-[calc(var(--tabbar-h)+6.5rem)] sm:pt-10 lg:pt-14 lg:pb-20">
      <header className="mb-6 sm:mb-8">
        <Link href={lp(locale, "/cart")} className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4 flip-rtl" aria-hidden />
          {t.backToCart}
        </Link>
        <p className="eyebrow mb-2">{t.eyebrow}</p>
        <h1 className="heading-lg">{t.title}</h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_26rem] lg:items-start lg:gap-10">
        <form id={FORM_ID} onSubmit={onSubmit} noValidate className="space-y-5">
          <Section icon={<UserRound className="size-5" aria-hidden />} title={t.contact}>
            <FormField label={t.fields.name} htmlFor={id("name")} error={shownError("name")}>
              <input {...field("name")} className="input" autoComplete="name" placeholder={t.fields.namePlaceholder} />
            </FormField>
            <FormField label={t.fields.phone} htmlFor={id("phone")} error={shownError("phone")} hint={t.fields.phoneHint}>
              <input
                {...field("phone")}
                type="tel"
                inputMode="tel"
                dir="ltr"
                className="input rtl:text-end"
                autoComplete="tel"
                placeholder={t.fields.phonePlaceholder}
              />
            </FormField>
            <FormField
              label={t.fields.email}
              optional={t.fields.optional}
              htmlFor={id("email")}
              error={shownError("email")}
            >
              <input
                {...field("email")}
                type="email"
                inputMode="email"
                dir="ltr"
                className="input rtl:text-end"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t.fields.emailPlaceholder}
              />
            </FormField>
          </Section>

          <Section icon={<MapPin className="size-5" aria-hidden />} title={t.address}>
            <FormField label={t.fields.street} htmlFor={id("street")} error={shownError("street")}>
              <input
                {...field("street")}
                className="input"
                autoComplete="address-line1"
                placeholder={t.fields.streetPlaceholder}
              />
            </FormField>
            <FormField
              label={t.fields.landmark}
              optional={t.fields.optional}
              htmlFor={id("landmark")}
              error={shownError("landmark")}
            >
              <input
                {...field("landmark")}
                className="input"
                autoComplete="address-line2"
                placeholder={t.fields.landmarkPlaceholder}
              />
            </FormField>
          </Section>

          <Section icon={<MessageSquareText className="size-5" aria-hidden />} title={t.fields.note}>
            <FormField
              label={t.fields.note}
              labelHidden
              optional={t.fields.optional}
              htmlFor={id("note")}
              error={shownError("note")}
              counter={`${values.note.length}/${NOTE_MAX}`}
            >
              <textarea {...field("note")} rows={3} className="input resize-y" placeholder={t.fields.notePlaceholder} />
            </FormField>
          </Section>

          <Section icon={<Banknote className="size-5" aria-hidden />} title={t.payment}>
            <label className="flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 border-gold bg-cream/60 p-4">
              <input type="radio" name="payment" value="CASH_ON_DELIVERY" defaultChecked className="mt-1 size-5 accent-ink" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 font-bold">
                  {t.cash.title}
                  <span className="rounded-full bg-cedar-soft px-2 py-0.5 text-[0.6875rem] font-extrabold text-cedar">
                    {t.cash.badge}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-ink-soft">{t.cash.text}</span>
              </span>
            </label>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
              {t.help}
              <a href={`tel:${restaurant.phone}`} className="inline-flex items-center gap-1.5 font-bold text-ink hover:text-gold">
                <Phone className="size-4" aria-hidden />
                <span dir="ltr">{restaurant.phoneDisplay}</span>
              </a>
            </p>
          </Section>

          <p className="px-1 text-xs text-ink-muted">{t.remember}</p>
          <div className="lg:hidden">{submitErrorBox}</div>
        </form>

        <aside className="card space-y-6 p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <h2 className="heading-md">{dict.cart.summary.title}</h2>
          <ul className="max-h-72 space-y-3 overflow-y-auto pe-1">
            {lines.map((l) => (
              <li key={l.articleId} className="flex items-center gap-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {l.image && <Image src={l.image} alt="" width={96} height={96} sizes="48px" className="size-full object-cover" />}
                </div>
                <p className="min-w-0 flex-1 text-sm leading-snug">
                  <span className="font-extrabold tabular-nums text-gold-deep">{l.qty}×</span> <span className="font-semibold">{l.names[locale]}</span>
                </p>
                <span className="text-sm font-bold tabular-nums">{formatPrice(l.qty * l.finalPrice, locale)}</span>
              </li>
            ))}
          </ul>
          <CouponField pricing={pricing} />
          <TotalsBlock
            totals={totals}
            voucherCode={pricing.voucher?.code ?? null}
            delivery={delivery}
            totalLabel={dict.cart.summary.totalToPay}
          />
          <div className="hidden space-y-2 lg:block">
            {submitErrorBox}
            {submitButton("h-14 w-full")}
            {submitBlocked && <p className="text-center text-xs font-semibold text-sumac">{t.fixErrors}</p>}
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[var(--tabbar-h)] z-30 border-t border-ink/8 bg-paper/95 backdrop-blur-xl lg:hidden">
        <div className="container-page flex items-center gap-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-ink-muted">{dict.cart.summary.totalToPay}</p>
            <p className="font-display text-xl font-semibold whitespace-nowrap tabular-nums">{formatPrice(totals.total, locale)}</p>
          </div>
          {submitButton("h-13 px-6")}
        </div>
        {submitBlocked && <p className="container-page -mt-1 pb-2 text-xs font-semibold text-sumac">{t.fixErrors}</p>}
      </div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <fieldset className="card space-y-4 p-5 sm:p-6">
      <legend className="float-start mb-1 flex w-full items-center gap-2.5 font-display text-lg font-semibold">
        <span className="grid size-9 place-items-center rounded-xl bg-cream text-gold">{icon}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function FormField({
  label,
  htmlFor,
  error,
  hint,
  optional,
  counter,
  labelHidden = false,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  optional?: string;
  counter?: string;
  labelHidden?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="clear-both">
      <div className={`mb-1.5 flex items-baseline justify-between gap-3 ${labelHidden && !optional ? "sr-only" : ""}`}>
        <label htmlFor={htmlFor} className={`text-sm font-bold ${labelHidden ? "sr-only" : ""}`}>
          {label}
        </label>
        {optional && <span className="text-xs text-ink-muted">{optional}</span>}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-[0.8125rem] font-semibold text-sumac">
          {error}
        </p>
      ) : (
        (hint || counter) && (
          <p className="mt-1.5 flex justify-between gap-3 text-xs text-ink-muted">
            <span>{hint}</span>
            {counter && <span className="tabular-nums">{counter}</span>}
          </p>
        )
      )}
    </div>
  );
}
