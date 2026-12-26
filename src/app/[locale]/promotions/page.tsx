import { TicketPercent } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { ProductCard } from "@/components/menu/ProductCard";
import { intlLocale, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import { getDiscountedArticles } from "@/lib/data/repository";
import { lp } from "@/lib/paths";

export async function generateMetadata({ params }: PageProps<"/[locale]/promotions">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).menu.promotions;
  return {
    title: t.title,
    description: t.subtitle,
    alternates: {
      canonical: lp(locale, "/promotions"),
      languages: Object.fromEntries(locales.map((l) => [l, lp(l, "/promotions")])),
    },
  };
}

export default async function PromotionsPage({ params }: PageProps<"/[locale]/promotions">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.menu.promotions;
  const deals = await getDiscountedArticles(locale);
  const dateFmt = new Intl.DateTimeFormat(intlLocale[locale], { day: "numeric", month: "long" });

  return (
    <div className="pb-tabbar lg:pb-20">
      <section className="relative overflow-hidden bg-sumac text-white">
        <Emblem className="pointer-events-none absolute -end-10 -top-10 h-72 text-white/10 lg:h-96" />
        <div className="container-page relative py-10 lg:py-16">
          <p className="eyebrow !text-white/80">{dict.common.nav.promotions}</p>
          <h1 className="heading-lg mt-3 max-w-2xl text-balance">{t.title}</h1>
          <p className="mt-3 max-w-xl text-white/85 sm:text-lg">{t.subtitle}</p>
        </div>
      </section>

      <div className="container-page">
        <div className="relative z-10 -mt-6 flex items-start gap-4 rounded-3xl bg-white p-5 shadow-lift sm:items-center lg:max-w-2xl">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
            <TicketPercent className="size-6" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold">{t.couponTitle}</h2>
            <p className="text-sm text-ink-soft">{t.couponText}</p>
          </div>
        </div>

        {deals.length === 0 ? (
          <p className="py-20 text-center text-ink-muted">{t.empty}</p>
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {deals.map((a, i) => (
              <li key={a.id}>
                <ProductCard article={a} variant="tile" priority={i < 4} />
                {a.discount && (
                  <p className="mt-1.5 px-1 text-xs font-semibold text-sumac">
                    {fill(dict.common.price.until, { date: dateFmt.format(new Date(a.discount.endDate)) })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
