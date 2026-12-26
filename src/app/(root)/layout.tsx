import type { Metadata, Viewport } from "next";
import { locales } from "@/i18n/config";
import { lp, SITE_URL } from "@/lib/paths";
import { ogCard } from "@/lib/seo";
import "../globals.css";

const title = "Al Raouche · Restaurant libanais à Sousse · مطعم لبناني";
const description =
  "Restaurant libanais à Sousse : mezzés, man'ouché, shawarma et grillades au charbon. Commande en ligne, livraison à Sousse, paiement à la livraison. Lebanese restaurant in Sousse · مطعم لبناني في سوسة.";

/**
 * `/` is the address people share: it carries the full preview (Open Graph /
 * Twitter) and hreflang links, then forwards visitors to their language.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: {
    canonical: lp("fr"),
    languages: { ...Object.fromEntries(locales.map((l) => [l, lp(l)])), "x-default": "/" },
  },
  openGraph: {
    type: "website",
    siteName: "Al Raouche",
    url: "/",
    locale: "fr_TN",
    alternateLocale: ["en_GB", "ar_TN"],
    title,
    description,
    images: [{ ...ogCard("fr"), alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogCard("fr").url] },
};

export const viewport: Viewport = { themeColor: "#fbf8f2" };

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="grid min-h-dvh place-items-center bg-paper text-ink">{children}</body>
    </html>
  );
}
