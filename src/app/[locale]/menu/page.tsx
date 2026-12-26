import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getArticles, getCategories, getDeliveryArticle } from "@/lib/data/repository";
import { lp } from "@/lib/paths";

export async function generateMetadata({ params }: PageProps<"/[locale]/menu">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).menu;
  return {
    title: t.title,
    description: t.subtitle,
    alternates: {
      canonical: lp(locale, "/menu"),
      languages: Object.fromEntries(locales.map((l) => [l, lp(l, "/menu")])),
    },
  };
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

  return (
    <div className="container-page pb-tabbar lg:pb-20">
      <header className="pt-4 pb-2 lg:pt-8">
        <h1 className="heading-lg">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">{t.subtitle}</p>
      </header>
      <MenuBrowser categories={categories} articles={articles} deliveryPrice={delivery.price} />
    </div>
  );
}
