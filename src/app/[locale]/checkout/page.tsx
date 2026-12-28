import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutView } from "@/components/cart/CheckoutForm";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getCartCatalog, getDeliveryArticle, getRestaurant } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";

const PATH = "/checkout";

export async function generateMetadata({ params }: PageProps<"/[locale]/checkout">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).cart.meta;
  return pageMetadata({
    locale,
    path: PATH,
    title: t.checkoutTitle,
    description: t.checkoutDescription,
    noIndex: true,
  });
}

export default async function CheckoutPage({ params }: PageProps<"/[locale]/checkout">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [delivery, restaurant, catalog] = await Promise.all([getDeliveryArticle(), getRestaurant(), getCartCatalog()]);
  return <CheckoutView delivery={delivery} restaurant={restaurant} catalog={catalog} />;
}
