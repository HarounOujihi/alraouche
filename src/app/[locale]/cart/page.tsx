import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartView } from "@/components/cart/CartView";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getCartCatalog, getDeliveryArticle } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";

const PATH = "/cart";

export async function generateMetadata({ params }: PageProps<"/[locale]/cart">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).cart.meta;
  return pageMetadata({ locale, path: PATH, title: t.cartTitle, description: t.cartDescription, noIndex: true });
}

export default async function CartPage({ params }: PageProps<"/[locale]/cart">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [delivery, catalog] = await Promise.all([getDeliveryArticle(), getCartCatalog()]);
  return <CartView delivery={delivery} catalog={catalog} />;
}
