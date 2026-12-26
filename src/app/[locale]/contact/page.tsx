import { Banknote, Bike, Car, Clock, MapPin, MapPinned, Navigation, Phone, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { HoursTable } from "@/components/contact/HoursTable";
import { LocationMap } from "@/components/map/LocationMap";
import { OpenNowBadge } from "@/components/OpenNowBadge";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import { getDeliveryArticle, getRestaurant } from "@/lib/data/repository";
import { lp, mapsLinks } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";

const PATH = "/contact";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).contact;
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: lp(locale, PATH),
      languages: { fr: lp("fr", PATH), en: lp("en", PATH), ar: lp("ar", PATH) },
    },
  };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { common, contact: t } = getDictionary(locale);
  const [info, delivery] = await Promise.all([getRestaurant(), getDeliveryArticle()]);
  const links = mapsLinks(info.latitude, info.longitude, `${info.name}, ${info.addressLine}, Tunisie`);
  const [callBefore, callAfter = ""] = t.phone.call.split("{phone}");
  const apps = [
    { href: links.google, label: t.apps.google, icon: MapPinned },
    { href: links.waze, label: t.apps.waze, icon: Car },
    { href: links.apple, label: t.apps.apple, icon: Navigation },
  ];
  const perks = [
    { icon: Bike, title: t.delivery.zone, text: t.delivery.zoneText },
    { icon: Banknote, title: t.delivery.cash, text: t.delivery.cashText },
    {
      icon: ReceiptText,
      title: t.delivery.fee,
      text: fill(t.delivery.feeText, { price: formatPrice(delivery.price, locale) }),
    },
  ];

  return (
    <div className="pb-tabbar lg:pb-20">
      <div className="mx-auto max-w-[80rem] lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-10 lg:pt-10">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <LocationMap
            lat={info.latitude}
            lng={info.longitude}
            label={common.brand.name}
            zoom={16}
            className="h-[46svh] max-h-[30rem] min-h-72 rounded-t-none shadow-soft lg:h-[calc(100dvh-var(--header-h)-3rem)] lg:max-h-[52rem] lg:rounded-t-3xl"
          />
        </div>

        <div className="space-y-5 px-[1.125rem] pt-7 sm:px-7 lg:px-0 lg:pt-0">
          <header className="animate-rise">
            <p className="eyebrow mb-3">{t.eyebrow}</p>
            <h1 className="heading-xl">{t.title}</h1>
            <p className="mt-4 max-w-xl text-pretty text-ink-soft sm:text-lg">{t.subtitle}</p>
          </header>

          {/* Address & phone */}
          <section className="card p-5 sm:p-6" aria-labelledby="contact-address">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sand text-ink">
                <MapPin className="size-5" aria-hidden />
              </span>
              <div>
                <h2 id="contact-address" className="eyebrow">
                  {t.address.title}
                </h2>
                <address className="mt-1.5 font-display text-xl leading-snug font-semibold not-italic">
                  {common.brand.name}
                  <br />
                  {common.address.street}
                  <br />
                  <span className="text-ink-soft">
                    {info.zipCode} {common.address.city}
                    {locale === "ar" ? "، " : ", "}
                    {common.address.country}
                  </span>
                </address>
              </div>
            </div>

            <p className="mt-6 mb-2.5 text-sm font-bold text-ink-muted">{t.address.directions}</p>
            <div className="grid grid-cols-3 gap-2">
              {apps.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl bg-ink/5 px-2 py-3 text-center text-xs font-bold transition-colors hover:bg-ink/10 active:scale-[0.97]"
                >
                  <Icon className="size-5 text-gold" aria-hidden />
                  {label}
                </a>
              ))}
            </div>

            <div className="mt-6 border-t border-sand pt-5">
              <h2 className="eyebrow">{t.phone.title}</h2>
              <p className="mt-1.5 text-sm text-ink-soft">{t.phone.text}</p>
              <a href={`tel:${info.phone}`} className="btn btn-primary mt-4 w-full">
                <Phone className="size-4" aria-hidden />
                <span>
                  {callBefore}
                  <bdi dir="ltr" className="tabular-nums">
                    {info.phoneDisplay}
                  </bdi>
                  {callAfter}
                </span>
              </a>
            </div>
          </section>

          {/* Opening hours */}
          <section className="card p-5 sm:p-6" aria-labelledby="contact-hours">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="contact-hours" className="flex items-center gap-2 font-display text-xl font-semibold">
                <Clock className="size-5 text-gold" aria-hidden />
                {common.hours.title}
              </h2>
              <OpenNowBadge hours={info.hours} />
            </div>
            <HoursTable hours={info.hours} t={common} />
            <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-sm text-ink-muted">{common.hours.note}</p>
          </section>

          {/* Delivery */}
          <section
            className="relative overflow-hidden rounded-3xl bg-ink p-5 text-cream shadow-lift sm:p-6"
            aria-labelledby="contact-delivery"
          >
            <Emblem className="pointer-events-none absolute -end-6 -bottom-8 w-36 text-cream/[0.07]" />
            <h2 id="contact-delivery" className="font-display text-2xl font-semibold">
              {t.delivery.title}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-cream/75">{t.delivery.text}</p>
            <ul className="relative mt-5 space-y-4">
              {perks.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cream/10 text-gold-light">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-bold">{title}</p>
                    <p className="text-sm text-cream/70">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href={lp(locale, "/menu")} className="btn btn-gold relative mt-6 w-full sm:w-auto">
              {t.delivery.cta}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
