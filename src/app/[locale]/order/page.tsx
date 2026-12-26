import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderConfirmation, OrderSkeleton } from "@/components/cart/OrderConfirmation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getRestaurant } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";

const PATH = "/order";

export async function generateMetadata({ params }: PageProps<"/[locale]/order">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).cart.meta;
  return pageMetadata({ locale, path: PATH, title: t.orderTitle, description: t.orderDescription, noIndex: true });
}

export default async function OrderPage({ params }: PageProps<"/[locale]/order">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const info = await getRestaurant();
  return (
    <div className="container-page pt-8 pb-tabbar sm:pt-12 lg:pt-16 lg:pb-20">
      <Suspense fallback={<OrderSkeleton />}>
        <OrderConfirmation phone={info.phone} phoneDisplay={info.phoneDisplay} />
      </Suspense>
    </div>
  );
}
