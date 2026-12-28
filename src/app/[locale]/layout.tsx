import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Sans_Arabic, Manrope, Reem_Kufi } from "next/font/google";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/layout/BottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { isLocale, localeDir, locales } from "@/i18n/config";
import { getClientDictionary, getDictionary } from "@/i18n/dictionary";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getRestaurant } from "@/lib/data/repository";
import { SITE_URL } from "@/lib/paths";
import { ogCard } from "@/lib/seo";
import "../globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const reemKufi = Reem_Kufi({ subsets: ["arabic"], variable: "--font-reem-kufi", preload: false });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  preload: false,
});

/**
 * Pages are regenerated in the background at most every 5 minutes (CATALOG_REVALIDATE). No `dynamicParams = false`
 * here: it would apply to every child route and turn dishes or posts added after the build into 404s.
 * Unknown locales still 404 through `notFound()` below.
 */
export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#fbf8f2",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  const info = await getRestaurant();
  const title = `${t.common.brand.name} · ${t.common.brand.tagline}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${t.common.brand.name}` },
    description: t.home.meta.description,
    applicationName: "Al Raouche",
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "Al Raouche", statusBarStyle: "default" },
    formatDetection: { telephone: true },
    category: "restaurant",
    openGraph: {
      type: "website",
      siteName: "Al Raouche",
      locale: { fr: "fr_TN", en: "en_GB", ar: "ar_TN" }[locale],
      images: [{ ...ogCard(locale), alt: title }],
    },
    twitter: { card: "summary_large_image", images: [ogCard(locale).url] },
    // Local SEO: Sousse governorate (ISO 3166-2 TN-51) and the restaurant coordinates.
    other: {
      "geo.region": "TN-51",
      "geo.placename": "Sousse",
      "geo.position": `${info.latitude};${info.longitude}`,
      ICBM: `${info.latitude}, ${info.longitude}`,
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const info = await getRestaurant();

  return (
    <html
      lang={locale}
      dir={localeDir[locale]}
      className={`${fraunces.variable} ${manrope.variable} ${reemKufi.variable} ${plexArabic.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <I18nProvider locale={locale} dict={getClientDictionary(locale)}>
          <SiteHeader phone={info.phone} phoneDisplay={info.phoneDisplay} />
          <main className="flex-1">{children}</main>
          <SiteFooter locale={locale} t={dict.common} info={info} />
          <BottomNav phone={info.phone} phoneDisplay={info.phoneDisplay} />
        </I18nProvider>
      </body>
    </html>
  );
}
