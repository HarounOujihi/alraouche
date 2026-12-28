import { ArrowLeft, Bike } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/menu/AddToCartButton";
import { ProductCard } from "@/components/menu/ProductCard";
import { Price } from "@/components/ui/Price";
import { TagBadge } from "@/components/ui/TagBadge";
import { intlLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import { getArticleBySlug, getArticleSlugs, getArticles } from "@/lib/data/repository";
import { lp, SITE_URL } from "@/lib/paths";
import { ogPhoto, pageMetadata } from "@/lib/seo";
import { formatDiscount, formatPrice } from "@/lib/pricing";

/** Dishes known at build time are prerendered; one added later is rendered on its first visit. */
export async function generateStaticParams() {
  return (await getArticleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/menu/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getArticleBySlug(locale, slug);
  if (!a) return {};
  const description = `${a.shortDescription} — ${a.description}`;
  return pageMetadata({
    locale,
    path: `/menu/${slug}`,
    title: `${a.name} · ${formatPrice(a.finalPrice, locale)}`,
    description: description.length > 160 ? `${description.slice(0, 157)}…` : description,
    image: ogPhoto(a.image, a.name),
  });
}

export default async function ProductPage({ params }: PageProps<"/[locale]/menu/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = await getArticleBySlug(locale, slug);
  if (!article) notFound();
  const dict = getDictionary(locale);
  const t = dict.menu.product;
  const all = await getArticles(locale);
  const sameCategory = all.filter((a) => a.categoryId === article.categoryId && a.id !== article.id).slice(0, 4);
  const extras = article.isExtra ? [] : all.filter((a) => a.isExtra).slice(0, 6);
  const dateFmt = new Intl.DateTimeFormat(intlLocale[locale], { day: "numeric", month: "long", year: "numeric" });

  const pageUrl = `${SITE_URL}${lp(locale, `/menu/${article.slug}`)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MenuItem",
      name: article.name,
      description: article.description,
      url: pageUrl,
      inLanguage: locale,
      image: article.image ?? undefined,
      ...(article.tags.includes("vegetarian") ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
      offers: {
        "@type": "Offer",
        price: article.finalPrice,
        priceCurrency: "TND",
        availability: "https://schema.org/InStock",
        ...(article.discount ? { priceValidUntil: article.discount.endDate.slice(0, 10) } : {}),
        seller: { "@id": `${SITE_URL}/#restaurant` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Al Raouche", item: `${SITE_URL}${lp(locale)}` },
        { "@type": "ListItem", position: 2, name: dict.menu.title, item: `${SITE_URL}${lp(locale, "/menu")}` },
        { "@type": "ListItem", position: 3, name: article.name, item: pageUrl },
      ],
    },
  ];

  return (
    <div className="pb-tabbar lg:pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-8 pt-2 lg:grid-cols-2 lg:gap-14 lg:pt-8">
        <div className="relative min-w-0">
          <Link
            href={`${lp(locale, "/menu")}#${article.categorySlug}`}
            className="btn btn-ghost btn-sm mb-4 bg-white/80 shadow-soft backdrop-blur"
          >
            <ArrowLeft className="flip-rtl size-4" aria-hidden />
            {t.backToMenu}
          </Link>
          <div className="relative overflow-hidden arch bg-sand shadow-lift lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
            {article.image && (
              <Image
                src={article.image}
                alt={article.name}
                width={640}
                height={640}
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-square w-full object-cover"
              />
            )}
            {article.discount && (
              <span className="absolute start-5 bottom-5 rounded-full bg-sumac px-3.5 py-1.5 text-sm font-extrabold text-white shadow-lift">
                {formatDiscount(article.discount, locale)}
              </span>
            )}
          </div>
        </div>

        <div className="min-w-0 lg:pt-14">
          <Link href={`${lp(locale, "/menu")}#${article.categorySlug}`} className="eyebrow hover:underline">
            {fill(t.inCategory, { category: article.categoryName })}
          </Link>
          <h1 className="heading-lg mt-3 text-balance">{article.name}</h1>
          {locale !== "ar" && (
            <p lang="ar" dir="rtl" className="mt-1 font-[family-name:var(--font-reem-kufi)] text-xl text-gold">
              {article.names.ar}
            </p>
          )}
          <p className="mt-4 text-lg font-semibold text-ink-soft">{article.shortDescription}</p>
          <p className="mt-3 leading-relaxed text-ink-soft">{article.description}</p>

          {article.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} label={dict.common.tags[tag]} />
              ))}
            </div>
          )}

          <div className="card mt-7 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Price locale={locale} price={article.price} finalPrice={article.finalPrice} size="lg" />
              {article.discount && (
                <div className="text-end text-sm">
                  <p className="font-bold text-sumac">
                    {fill(dict.common.price.save, { amount: formatPrice(article.discount.amount, locale) })}
                  </p>
                  <p className="text-ink-muted">
                    {fill(dict.common.price.until, { date: dateFmt.format(new Date(article.discount.endDate)) })}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-5">
              <AddToCartButton article={article} size="lg" />
            </div>
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-muted">
              <Bike className="size-4 text-gold" aria-hidden />
              {t.deliveryNote}
            </p>
          </div>

          {extras.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-semibold">{t.extras}</h2>
              <ul className="no-scrollbar -mx-[1.125rem] mt-3 flex gap-3 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0">
                {extras.map((x) => (
                  <li key={x.id} className="w-[80vw] max-w-sm shrink-0 sm:w-auto">
                    <ProductCard article={x} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {sameCategory.length > 0 && (
        <section className="container-page mt-14 lg:mt-20">
          <h2 className="heading-md">{t.related}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {sameCategory.map((a) => (
              <li key={a.id}>
                <ProductCard article={a} variant="tile" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
