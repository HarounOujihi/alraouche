import type { MetadataRoute } from "next";
import { locales, type Locale } from "@/i18n/config";
import { getArticleSlugs, getBlogPosts } from "@/lib/data/repository";
import { lp, SITE_URL } from "@/lib/paths";

export const dynamic = "force-static";

const STATIC_PAGES = ["/", "/menu", "/promotions", "/story", "/blog", "/contact"];

/** Every indexable URL in each locale, with its hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const abs = (l: Locale, path: string) => `${SITE_URL}${lp(l, path)}`;
  const entry = (paths: Partial<Record<Locale, string>>, priority: number, lastModified?: string) =>
    (Object.entries(paths) as [Locale, string][]).map(([l, path]) => ({
      url: abs(l, path),
      lastModified: lastModified ?? new Date().toISOString(),
      priority,
      alternates: {
        languages: Object.fromEntries((Object.entries(paths) as [Locale, string][]).map(([x, p]) => [x, abs(x, p)])),
      },
    }));
  const everyLocale = (path: string) => Object.fromEntries(locales.map((l) => [l, path]));

  const pages = STATIC_PAGES.flatMap((p) => entry(everyLocale(p), p === "/" ? 1 : p === "/menu" ? 0.9 : 0.7));
  const dishes = (await getArticleSlugs()).flatMap((slug) => entry(everyLocale(`/menu/${slug}`), 0.6));
  const posts = (await getBlogPosts("fr")).flatMap((p) =>
    entry(
      Object.fromEntries(Object.entries(p.slugs).map(([l, s]) => [l, `/blog/${s}`])),
      0.5,
      p.publishedAt,
    ),
  );
  return [...pages, ...dishes, ...posts];
}
