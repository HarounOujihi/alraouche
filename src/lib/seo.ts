import type { Metadata } from "next";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { MEDIA_HOST } from "./media";
import { lp } from "./paths";

const SITE_NAME = "Al Raouche";
const OG_LOCALE: Record<Locale, string> = { fr: "fr_TN", en: "en_GB", ar: "ar_TN" };

/** Branded 1200×630 sharing card per locale (scripts/generate-og.py). */
export function ogCard(locale: Locale) {
  return { url: `/og/og-${locale}.jpg`, width: 1200, height: 630, type: "image/jpeg" };
}

/** JPEG copy of a catalogue photo for link previews (`/og-photo` route); WebP is not read everywhere. */
export function ogPhoto(src: string | null | undefined, alt: string) {
  if (!src?.startsWith(`${MEDIA_HOST}/`)) return null;
  return { url: `/og-photo/${src.slice(MEDIA_HOST.length + 1)}.jpg`, width: 640, height: 640, type: "image/jpeg", alt };
}

interface PageSeo {
  locale: Locale;
  /** Route path without locale, e.g. "/menu" */
  path: string;
  title: string;
  description: string;
  /** Use the title as-is (no " · Al Raouche" suffix) */
  absoluteTitle?: boolean;
  /** Per-locale paths when slugs differ (blog posts); defaults to `path` in every locale */
  paths?: Partial<Record<Locale, string>>;
  image?: { url: string; width: number; height: number; type?: string; alt?: string } | null;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
}

/**
 * Canonical, hreflang (+ x-default), Open Graph and Twitter tags for one page.
 * Child `openGraph` objects replace the layout's, so every page builds the full set here.
 */
export function pageMetadata(p: PageSeo): Metadata {
  const paths = p.paths ?? Object.fromEntries(locales.map((l) => [l, p.path]));
  const languages: Record<string, string> = {};
  for (const l of locales) if (paths[l] != null) languages[l] = lp(l, paths[l]);
  languages["x-default"] = languages[defaultLocale] ?? lp(p.locale, p.path);
  const fullTitle = p.absoluteTitle ? p.title : `${p.title} · ${SITE_NAME}`;
  const card = ogCard(p.locale);
  const images = p.image ? [p.image, card] : [{ ...card, alt: fullTitle }];

  return {
    title: p.absoluteTitle ? { absolute: p.title } : p.title,
    description: p.description,
    alternates: { canonical: lp(p.locale, p.path), languages },
    robots: p.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: p.type ?? "website",
      siteName: SITE_NAME,
      url: lp(p.locale, p.path),
      locale: OG_LOCALE[p.locale],
      alternateLocale: locales.filter((l) => l !== p.locale && paths[l] != null).map((l) => OG_LOCALE[l]),
      title: fullTitle,
      description: p.description,
      images,
      ...(p.publishedTime ? { publishedTime: p.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: p.description,
      images: images.map((i) => i.url),
    },
  };
}
