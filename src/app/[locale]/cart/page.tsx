import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartView } from "@/components/cart/CartView";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getDeliveryArticle } from "@/lib/data/repository";
import { lp } from "@/lib/paths";

const PATH = "/cart";

export async function generateMetadata({ params }: PageProps<"/[locale]/cart">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).cart.meta;
  return {
    title: t.cartTitle,
    description: t.cartDescription,
    alternates: {
      canonical: lp(locale, PATH),
      languages: { fr: lp("fr", PATH), en: lp("en", PATH), ar: lp("ar", PATH) },
    },
  };
}

export default async function CartPage({ params }: PageProps<"/[locale]/cart">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const delivery = await getDeliveryArticle();
  return <CartView delivery={delivery} />;
}
