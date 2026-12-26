import { ArrowRight, Bike, Banknote, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { MezzeWheel } from "@/components/home/MezzeWheel";
import { LocationMap } from "@/components/map/LocationMap";
import { ProductCard } from "@/components/menu/ProductCard";
import { OpenNowBadge } from "@/components/OpenNowBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { intlLocale, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import {
  getArticlesByTag,
  getBlogPosts,
  getCategories,
  getDiscountedArticles,
  getRestaurant,
} from "@/lib/data/repository";
import type { RestaurantInfo } from "@/lib/data/types";
import { groupHours } from "@/lib/hours";
import { lp, mapsLinks, SITE_URL } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).home;
  return pageMetadata({
    locale,
    path: "/",
    title: `Al Raouche · ${t.meta.title}`,
    absoluteTitle: true,
    description: t.meta.description,
  });
}

function restaurantJsonLd(info: RestaurantInfo, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: "Al Raouche",
    alternateName: "الروشة",
    slogan: "Spécialités libanaises & grillades",
    hasMenu: `${SITE_URL}${lp(locale, "/menu")}`,
    areaServed: { "@type": "City", name: "Sousse" },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${info.latitude},${info.longitude}`,
    availableLanguage: ["fr", "en", "ar"],
    servesCuisine: ["Lebanese", "Middle Eastern", "Grill"],
    telephone: info.phone,
    url: `${SITE_URL}${lp(locale)}`,
    image: `${SITE_URL}/images/categories/plats-grillades-libanaises.webp`,
    logo: `${SITE_URL}/brand/emblem.png`,
    priceRange: "$$",
    currenciesAccepted: "TND",
    paymentAccepted: "Cash",
    address: {
      "@type": "PostalAddress",
      streetAddress: info.street,
      addressLocality: info.city,
      postalCode: info.zipCode,
      addressCountry: info.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: info.latitude, longitude: info.longitude },
    openingHoursSpecification: info.hours
      .filter((h) => !h.isClosed)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${h.dayOfWeek.charAt(0)}${h.dayOfWeek.slice(1).toLowerCase()}`,
        opens: h.openTime,
        closes: h.closeTime,
      })),
  };
}

const HERO = [
  { src: "/images/products/manouche-zaatar.webp", className: "mt-14 sm:mt-20" },
  { src: "/images/products/sandwich-raoucha.webp", className: "" },
  { src: "/images/products/grillade-mixte-mix-grill.webp", className: "mt-8 sm:mt-12" },
];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.home;
  const c = dict.common;
  const [info, categories, deals, signature, bestSellers, posts] = await Promise.all([
    getRestaurant(),
    getCategories(locale),
    getDiscountedArticles(locale),
    getArticlesByTag(locale, "signature"),
    getArticlesByTag(locale, "best-seller"),
    getBlogPosts(locale),
  ]);
  const wheelDishes = [...signature, ...bestSellers]
    .filter((a, i, all) => all.findIndex((b) => b.id === a.id) === i)
    .filter((a) => !a.isExtra && a.categorySlug !== "boissons-chaudes")
    .slice(0, 8);
  const maps = mapsLinks(info.latitude, info.longitude, `${info.name}, ${info.addressLine}, Tunisie`);
  const dateFmt = new Intl.DateTimeFormat(intlLocale[locale], { day: "numeric", month: "long" });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd(info, locale)) }}
      />

      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-40 -end-40 size-[36rem] rounded-full bg-gold/10 blur-3xl" />
        <div className="container-page relative grid items-center gap-10 pt-4 pb-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-10 lg:pb-24">
          <div>
            <OpenNowBadge hours={info.hours} className="mb-5" />
            <p className="eyebrow mb-4">{t.hero.eyebrow}</p>
            <h1 className="heading-xl text-balance">
              {t.hero.titleA} <span className="text-gold italic rtl:not-italic">{t.hero.titleB}</span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-ink-soft">{t.hero.text}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={lp(locale, "/menu")} className="btn btn-primary h-13 px-7 text-base">
                {c.actions.orderNow}
                <ArrowRight className="flip-rtl size-5" aria-hidden />
              </Link>
              <a href={`tel:${info.phone}`} className="btn btn-outline h-13 px-6 text-base">
                <Phone className="size-5" aria-hidden />
                <span dir="ltr">{info.phoneDisplay}</span>
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink-soft">
              <li className="flex items-center gap-2">
                <Bike className="size-4 text-gold" aria-hidden /> {t.hero.delivery}
              </li>
              <li className="flex items-center gap-2">
                <Banknote className="size-4 text-gold" aria-hidden /> {t.hero.cash}
              </li>
            </ul>
          </div>

          <div className="relative">
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {HERO.map((h, i) => (
                <div key={h.src} className={`relative overflow-hidden arch bg-sand shadow-lift ${h.className}`}>
                  <Image
                    src={h.src}
                    alt=""
                    width={640}
                    height={640}
                    priority={i === 1}
                    sizes="(min-width: 1024px) 15vw, 30vw"
                    className="aspect-[3/5] w-full object-cover"
                  />
                </div>
              ))}
            </div>
            {/* rotating seal */}
            <div className="absolute inset-x-0 -bottom-6 mx-auto grid size-28 place-items-center rounded-full bg-paper shadow-lift sm:size-32">
              <svg viewBox="0 0 120 120" className="absolute inset-0 size-full animate-[spin_24s_linear_infinite]" aria-hidden>
                <defs>
                  <path id="seal" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text fontSize="9.5" fontWeight="800" fill="#b08a4a">
                  <textPath href="#seal" textLength="286" lengthAdjust="spacing">
                    AL RAOUCHE ✦ SOUSSE ✦ BEIRUT ✦ EST. 2026 ✦
                  </textPath>
                </text>
              </svg>
              <Emblem className="h-14 text-ink sm:h-16" label="Al Raouche · الروشة" />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ marquee */}
      <div className="overflow-hidden border-y border-ink/10 bg-ink py-3.5 text-cream" aria-hidden dir="ltr">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-display text-xl sm:text-2xl">
          {[...t.marquee, ...t.marquee].map((w, i) => (
            <span key={i} className="flex items-center gap-8">
              {w}
              <span className="text-gold">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------ categories */}
      <section className="container-page py-14 lg:py-20">
        <SectionHeading
          eyebrow={t.categories.eyebrow}
          title={t.categories.title}
          action={
            <Link href={lp(locale, "/menu")} className="btn btn-ghost btn-sm">
              {c.actions.seeAll}
              <ArrowRight className="flip-rtl size-4" aria-hidden />
            </Link>
          }
        />
        <ul className="no-scrollbar -mx-[1.125rem] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-7 lg:gap-5 lg:overflow-visible">
          {categories.map((cat) => (
            <li key={cat.id} className="w-28 shrink-0 snap-start sm:w-32 lg:w-auto">
              <Link href={`${lp(locale, "/menu")}#${cat.slug}`} className="group block text-center">
                <div className="overflow-hidden arch bg-sand shadow-soft">
                  {cat.image && (
                    <Image
                      src={cat.image}
                      alt=""
                      width={320}
                      height={400}
                      sizes="(min-width: 1024px) 12vw, 128px"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                </div>
                <span className="mt-2.5 block text-sm leading-tight font-bold">{cat.name}</span>
                <span className="text-xs text-ink-muted">{cat.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------ deals */}
      {deals.length > 0 && (
        <section className="bg-sumac-soft/60 py-14 lg:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow={t.deals.eyebrow}
              title={t.deals.title}
              text={t.deals.text}
              action={
                <Link href={lp(locale, "/promotions")} className="btn btn-ghost btn-sm">
                  {c.actions.seeAll}
                  <ArrowRight className="flip-rtl size-4" aria-hidden />
                </Link>
              }
            />
            <ul className="no-scrollbar -mx-[1.125rem] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
              {deals.slice(0, 8).map((a) => (
                <li key={a.id} className="w-[62vw] max-w-[16rem] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <ProductCard article={a} variant="tile" />
                  {a.discount && (
                    <p className="mt-1 px-1 text-xs font-semibold text-sumac">
                      {fill(c.price.until, { date: dateFmt.format(new Date(a.discount.endDate)) })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ signatures */}
      <section className="container-page py-14 lg:py-20">
        <SectionHeading eyebrow={t.signature.eyebrow} title={t.signature.title} />
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {signature.slice(0, 8).map((a) => (
            <li key={a.id}>
              <ProductCard article={a} variant="tile" />
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------ wheel */}
      <section className="relative overflow-hidden bg-cream py-16 lg:py-24">
        <div className="grain pointer-events-none absolute inset-0" />
        <div className="container-page relative">
          <MezzeWheel dishes={wheelDishes} t={t.wheel} />
        </div>
      </section>

      {/* ------------------------------------------------------------ story teaser */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <Emblem className="pointer-events-none absolute -start-20 top-1/2 h-[30rem] -translate-y-1/2 text-white/[0.04] lg:h-[40rem]" />
        <div className="container-page relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow mb-3 !text-gold-light">{t.story.eyebrow}</p>
            <h2 className="heading-lg text-balance">{t.story.title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-cream/75">{t.story.text}</p>
            <Link href={lp(locale, "/story")} className="btn btn-gold mt-7">
              {t.story.cta}
              <ArrowRight className="flip-rtl size-4" aria-hidden />
            </Link>
          </div>
          <div dir="ltr">
            <svg viewBox="0 0 520 240" className="w-full" role="img" aria-label={`${t.story.sousse} – ${t.story.beirut}`}>
              <path
                d="M10,170 C80,150 120,190 190,175 C250,162 300,120 360,130 C410,138 450,105 510,95"
                fill="none"
                stroke="#d9bf88"
                strokeOpacity=".35"
                strokeWidth="44"
                strokeLinecap="round"
              />
              <path
                d="M70,150 C170,40 360,30 460,92"
                fill="none"
                stroke="#d9bf88"
                strokeWidth="2.5"
                strokeDasharray="2 10"
                strokeLinecap="round"
              />
              <circle cx="70" cy="150" r="9" fill="#b08a4a" />
              <circle cx="70" cy="150" r="20" fill="none" stroke="#b08a4a" strokeOpacity=".5" />
              <circle cx="460" cy="92" r="9" fill="#f7f0e3" />
              <circle cx="460" cy="92" r="20" fill="none" stroke="#f7f0e3" strokeOpacity=".4" />
              <text x="70" y="196" textAnchor="middle" fill="#f7f0e3" fontSize="20" fontWeight="700" style={{ fontFamily: "var(--font-display)" }}>
                {t.story.sousse}
              </text>
              <text x="70" y="216" textAnchor="middle" fill="#d9bf88" fontSize="11" letterSpacing="1">
                35.83°N · 10.60°E
              </text>
              <text x="460" y="56" textAnchor="middle" fill="#f7f0e3" fontSize="20" fontWeight="700" style={{ fontFamily: "var(--font-display)" }}>
                {t.story.beirut}
              </text>
              <text x="460" y="138" textAnchor="middle" fill="#d9bf88" fontSize="11" letterSpacing="1">
                33.89°N · 35.47°E
              </text>
              <text x="265" y="225" textAnchor="middle" fill="#f7f0e3" fillOpacity=".45" fontSize="12" letterSpacing="6">
                MEDITERRANEAN
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ visit */}
      <section className="container-page py-14 lg:py-20">
        <SectionHeading eyebrow={t.visit.eyebrow} title={t.visit.title} />
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <LocationMap
            lat={info.latitude}
            lng={info.longitude}
            label="Al Raouche"
            className="h-72 overflow-hidden rounded-3xl shadow-soft sm:h-96 lg:h-full lg:min-h-[26rem]"
          />
          <div className="card flex flex-col gap-5 p-6">
            <OpenNowBadge hours={info.hours} className="self-start" />
            <div>
              <h3 className="eyebrow mb-1.5">{t.visit.address}</h3>
              <p className="flex gap-2 font-semibold">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                {info.zipCode} {c.address.street}, {c.address.city}, {c.address.country}
              </p>
            </div>
            <div>
              <h3 className="eyebrow mb-1.5">{c.hours.title}</h3>
              <ul className="space-y-1 text-[0.9375rem]">
                {groupHours(info.hours).map((g) => (
                  <li key={g.from} className="flex justify-between gap-4">
                    <span className="text-ink-soft">
                      {g.from === g.to ? c.days[g.from] : `${c.days[g.from]} – ${c.days[g.to]}`}
                    </span>
                    <span className="font-semibold tabular-nums" dir="ltr">
                      {g.isClosed ? c.hours.closed : `${g.openTime} – ${g.closeTime}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2.5">
              <a href={`tel:${info.phone}`} className="btn btn-primary">
                <Phone className="size-4" aria-hidden />
                {c.actions.call}
              </a>
              <a href={maps.google} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <MapPin className="size-4" aria-hidden />
                {c.actions.directions}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ blog */}
      {posts.length > 0 && (
        <section className="bg-sand/50 py-14 lg:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow={t.blog.eyebrow}
              title={t.blog.title}
              action={
                <Link href={lp(locale, "/blog")} className="btn btn-ghost btn-sm">
                  {c.actions.seeAll}
                  <ArrowRight className="flip-rtl size-4" aria-hidden />
                </Link>
              }
            />
            <ul className="no-scrollbar -mx-[1.125rem] mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
              {posts.slice(0, 3).map((p) => (
                <li key={p.id} className="w-[78vw] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none">
                  <Link href={lp(locale, `/blog/${p.slug}`)} className="group block">
                    <div className="overflow-hidden rounded-3xl bg-sand">
                      {p.cover && (
                        <Image
                          src={p.cover}
                          alt=""
                          width={640}
                          height={480}
                          sizes="(min-width: 640px) 30vw, 78vw"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="mt-3 text-xs font-bold text-gold-deep">
                      {p.category?.name} · {p.readingMinutes} min
                    </p>
                    <h3 className="mt-1 font-display text-xl leading-snug font-semibold text-balance group-hover:text-gold">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{p.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
