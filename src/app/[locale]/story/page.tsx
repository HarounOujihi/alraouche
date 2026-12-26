import { ArrowRight, Flame, MoonStar, Sun, Sunrise, UtensilsCrossed, Wheat, Leaf, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { MediterraneanRoute } from "@/components/story/MediterraneanRoute";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { isLocale, localeDir } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import { lp } from "@/lib/paths";

const PATH = "/story";

const BEIRUT = { lat: "33.8938", lng: "35.4708" };
const SOUSSE = { lat: "35.8304", lng: "10.6046" };

const VALUE_VISUALS: { icon: LucideIcon; image: string }[] = [
  { icon: UtensilsCrossed, image: "/images/categories/entrees-mezze-libanais.webp" },
  { icon: Flame, image: "/images/products/grillade-mixte-mix-grill.webp" },
  { icon: Wheat, image: "/images/products/manouche-zaatar.webp" },
  { icon: Leaf, image: "/images/products/tabbouleh-taboule-libanais.webp" },
];

const DAY_VISUALS: { icon: LucideIcon; image: string }[] = [
  { icon: Sunrise, image: "/images/products/manouche-mixte-fromage-thym.webp" },
  { icon: Sun, image: "/images/products/hommos-hummus.webp" },
  { icon: Flame, image: "/images/products/brochettes-viande-agneau.webp" },
  { icon: MoonStar, image: "/images/products/the-aux-pignons.webp" },
];

/** Numbered hotspots over the emblem artwork (percentages of the LTR image box). */
const EMBLEM_SPOTS = [
  { left: "52%", top: "6%" },
  { left: "50%", top: "40%" },
  { left: "78%", top: "74%" },
];

export async function generateMetadata({ params }: PageProps<"/[locale]/story">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).story;
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: lp(locale, PATH),
      languages: { fr: lp("fr", PATH), en: lp("en", PATH), ar: lp("ar", PATH) },
    },
    openGraph: { images: [{ url: "/images/categories/plats-grillades-libanaises.webp", width: 640, height: 640 }] },
  };
}

export default async function StoryPage({ params }: PageProps<"/[locale]/story">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { common, story: t } = getDictionary(locale);
  const dir = localeDir[locale];
  const words = t.glossary.items.flatMap((w) => [w.term, w.native]);

  return (
    <div className="pb-tabbar lg:pb-24">
      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden grain">
        <div className="container-page grid items-center gap-10 pt-8 pb-14 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:pt-20 lg:pb-24">
          <div className="animate-rise">
            <p className="eyebrow mb-4">{t.hero.eyebrow}</p>
            <h1 className="heading-xl text-balance">{t.hero.title}</h1>
            <p className="mt-6 max-w-xl text-pretty text-lg text-ink-soft sm:text-xl">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={lp(locale, "/menu")} className="btn btn-primary">
                {common.actions.seeMenu}
                <ArrowRight className="size-4 flip-rtl" aria-hidden />
              </Link>
              <a href="#story-name" className="btn btn-ghost">
                {t.name.eyebrow}
              </a>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[26rem] sm:max-w-md">
            <div className="absolute inset-[6%] rounded-full bg-cream shadow-soft" />
            <div className="absolute inset-[14%] rounded-full border border-dashed border-gold/50" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Emblem label={t.hero.emblemLabel} className="w-[52%] animate-float text-ink" />
            </div>
            <div className="absolute -bottom-2 start-0 w-[34%] overflow-hidden arch border-4 border-paper shadow-lift">
              <Image
                src="/images/categories/plats-grillades-libanaises.webp"
                alt=""
                width={640}
                height={640}
                priority
                sizes="(min-width: 1024px) 160px, 34vw"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
            <div className="absolute end-0 top-2 w-[28%] overflow-hidden arch border-4 border-paper shadow-lift">
              <Image
                src="/images/products/salade-fattouche.webp"
                alt=""
                width={640}
                height={640}
                sizes="(min-width: 1024px) 130px, 28vw"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="overflow-hidden border-y border-sand-deep bg-cream py-3.5" dir="ltr" aria-hidden>
          <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xl text-ink-soft">
            {[...words, ...words].map((w, i) => (
              <span key={i} className="flex items-center gap-8 pe-8">
                {w}
                <span className="text-gold">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ the name */}
      <section
        id="story-name"
        className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20"
        aria-labelledby="story-name-title"
      >
        <div>
          <p className="eyebrow mb-3">{t.name.eyebrow}</p>
          <h2 id="story-name-title" className="heading-lg text-balance">
            {t.name.title}
          </h2>
          <div className="mt-6 space-y-4 text-pretty text-ink-soft sm:text-lg">
            {t.name.paragraphs.map((p, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "ltr:first-letter:float-start ltr:first-letter:me-2 ltr:first-letter:font-display ltr:first-letter:text-6xl ltr:first-letter:leading-[0.85] ltr:first-letter:text-gold"
                    : undefined
                }
              >
                {p}
              </p>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-ink p-6 text-cream shadow-lift sm:p-10">
          <h3 className="font-display text-xl font-semibold text-gold-light">{t.name.emblemTitle}</h3>
          <div className="mt-6 grid items-center gap-8 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
            <div className="relative mx-auto w-48 sm:w-full" dir="ltr">
              <Emblem className="w-full text-cream" />
              {EMBLEM_SPOTS.map((spot, i) => (
                <span
                  key={i}
                  aria-hidden
                  style={spot}
                  className="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-white shadow-lift ring-4 ring-gold/30"
                >
                  {i + 1}
                </span>
              ))}
            </div>
            <ol className="space-y-5">
              {t.name.details.map((d, i) => (
                <li key={d.label} className="flex gap-3.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-bold">{d.label}</p>
                    <p className="mt-0.5 text-sm text-cream/70">{d.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Beirut ↔ Sousse */}
      <section className="bg-sand/60 py-16 sm:py-24" aria-labelledby="story-route-title">
        <div className="container-page">
          <SectionHeading
            align="center"
            eyebrow={t.route.eyebrow}
            title={<span id="story-route-title">{t.route.title}</span>}
            text={t.route.text}
          />
          <figure className="mt-10 sm:mt-14">
            <div className="overflow-hidden rounded-3xl bg-cream shadow-soft ring-1 ring-sand-deep">
              <MediterraneanRoute
                labels={{
                  title: t.route.mapTitle,
                  beirut: t.route.beirut,
                  sousse: t.route.sousse,
                  sea: t.route.sea,
                  distance: t.route.distance,
                }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4" dir="ltr">
              {[
                { name: t.route.sousse, sub: fill(t.route.coords, SOUSSE) },
                { name: t.route.distance, sub: t.route.distanceText, accent: true },
                { name: t.route.beirut, sub: fill(t.route.coords, BEIRUT) },
              ].map((c) => (
                <div
                  key={c.name}
                  dir={dir}
                  className={`rounded-2xl px-2 py-3 text-center sm:px-4 sm:py-4 ${c.accent ? "bg-ink text-cream" : "bg-white shadow-soft"}`}
                >
                  <p className="font-display text-base font-semibold sm:text-xl">{c.name}</p>
                  <p className={`mt-0.5 text-[0.6875rem] font-semibold sm:text-sm ${c.accent ? "text-cream/70" : "text-ink-muted"}`}>
                    {c.sub.split(" · ").map((part, i) => (
                      <span key={i} className="block sm:inline">
                        {i > 0 && <span className="hidden sm:inline"> · </span>}
                        <span dir={c.accent ? undefined : "ltr"} className="inline-block">
                          {part}
                        </span>
                      </span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
            <figcaption className="mx-auto mt-10 max-w-2xl text-center font-display text-xl text-balance text-ink sm:text-2xl">
              {t.route.shared}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ------------------------------------------------------------ values */}
      <section className="container-page py-16 sm:py-24" aria-labelledby="story-values-title">
        <SectionHeading eyebrow={t.values.eyebrow} title={<span id="story-values-title">{t.values.title}</span>} />
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.values.items.map((v, i) => {
            const { icon: Icon, image } = VALUE_VISUALS[i];
            return (
              <li key={v.title} className="group">
                <div className="relative">
                  <div className="overflow-hidden arch bg-sand">
                    <Image
                      src={image}
                      alt=""
                      width={640}
                      height={640}
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:aspect-[4/5]"
                    />
                  </div>
                  <span className="absolute -bottom-5 start-5 flex size-12 items-center justify-center rounded-2xl bg-ink text-gold-light shadow-lift">
                    <Icon className="size-5" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-8 font-display text-xl font-semibold">{v.title}</h3>
                <p className="mt-2 text-pretty text-ink-soft">{v.text}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------------ a day in the kitchen */}
      <section className="container-page" aria-labelledby="story-day-title">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-ink to-night px-5 py-12 text-cream shadow-lift sm:rounded-[2.5rem] sm:px-10 sm:py-16 lg:px-14">
          <Emblem className="pointer-events-none absolute -end-16 -top-10 w-72 text-cream/[0.04]" />
          <div className="relative max-w-2xl">
            <p className="eyebrow mb-3 text-gold-light!">{t.day.eyebrow}</p>
            <h2 id="story-day-title" className="heading-lg text-balance">
              {t.day.title}
            </h2>
            <p className="mt-3 text-cream/70">{t.day.text}</p>
          </div>
          <ol className="relative mt-10 grid gap-8 sm:mt-14 lg:grid-cols-4 lg:gap-6">
            <span
              aria-hidden
              className="absolute inset-y-2 start-[1.375rem] w-px bg-cream/15 lg:inset-x-0 lg:inset-y-auto lg:top-[1.375rem] lg:h-px lg:w-auto"
            />
            {t.day.steps.map((s, i) => {
              const { icon: Icon, image } = DAY_VISUALS[i];
              return (
                <li key={s.title} className="relative flex gap-5 lg:flex-col">
                  <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-white ring-8 ring-ink">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow text-gold-light!">{s.time}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm text-pretty text-cream/70">{s.text}</p>
                    <div className="mt-4 w-32 overflow-hidden arch bg-night sm:w-40 lg:w-full">
                      <Image
                        src={image}
                        alt=""
                        width={640}
                        height={640}
                        sizes="(min-width: 1024px) 18vw, 160px"
                        className="aspect-[4/3] w-full object-cover opacity-90"
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ glossary */}
      <section className="container-page py-16 sm:py-24" aria-labelledby="story-glossary-title">
        <SectionHeading
          eyebrow={t.glossary.eyebrow}
          title={<span id="story-glossary-title">{t.glossary.title}</span>}
          text={t.glossary.text}
        />
        <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.glossary.items.map((w) => (
            <div key={w.term} className="card flex flex-col p-5 transition-shadow hover:shadow-lift sm:p-6">
              <dt className="flex items-baseline justify-between gap-3">
                <span className="font-display text-2xl font-semibold">{w.term}</span>
                <span dir="auto" className="font-display text-lg text-gold">
                  {w.native}
                </span>
              </dt>
              <dd className="mt-3 text-[0.9375rem] text-pretty text-ink-soft">{w.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-cream px-6 py-12 text-center shadow-soft ring-1 ring-sand-deep sm:rounded-[2.5rem] sm:px-12 sm:py-16">
          <Emblem className="mx-auto w-16 text-ink" />
          <h2 className="heading-lg mt-6 text-balance">{t.cta.title}</h2>
          <p className="mx-auto mt-3 max-w-lg text-pretty text-ink-soft sm:text-lg">{t.cta.text}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={lp(locale, "/menu")} className="btn btn-primary">
              {common.actions.orderNow}
              <ArrowRight className="size-4 flip-rtl" aria-hidden />
            </Link>
            <Link href={lp(locale, "/contact")} className="btn btn-outline">
              {common.nav.contact}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
