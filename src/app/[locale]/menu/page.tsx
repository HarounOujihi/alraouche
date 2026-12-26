import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getArticles, getCategories, getDeliveryArticle } from "@/lib/data/repository";
import { lp, SITE_URL } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/menu">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).menu;
  return pageMetadata({ locale, path: "/menu", title: t.title, description: t.subtitle });
}

export default async function MenuPage({ params }: PageProps<"/[locale]/menu">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).menu;
  const [categories, articles, delivery] = await Promise.all([
    getCategories(locale),
    getArticles(locale),
    getDeliveryArticle(),
  ]);

  // schema.org Menu: sections and items with prices, read by search and answer engines.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Al Raouche · ${t.title}`,
    inLanguage: locale,
    url: `${SITE_URL}${lp(locale, "/menu")}`,
    hasMenuSection: categories.map((c) => ({
      "@type": "MenuSection",
      name: c.name,
      description: c.shortDescription,
      hasMenuItem: articles
        .filter((a) => a.categoryId === c.id)
        .map((a) => ({
          "@type": "MenuItem",
          name: a.name,
          description: a.description,
          url: `${SITE_URL}${lp(locale, `/menu/${a.slug}`)}`,
          ...(a.tags.includes("vegetarian") ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
          offers: { "@type": "Offer", price: a.finalPrice, priceCurrency: "TND" },
        })),
    })),
  };

  return (
    <div className="container-page pb-tabbar lg:pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="pt-4 pb-2 lg:pt-8">
        <h1 className="heading-lg">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">{t.subtitle}</p>
      </header>
      <MenuBrowser categories={categories} articles={articles} deliveryPrice={delivery.price} />
    </div>
  );
}
