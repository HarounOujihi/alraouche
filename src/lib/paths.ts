import type { Locale } from "@/i18n/config";

/** Site origin for absolute URLs (metadata, Open Graph, JSON-LD). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alraouche.vercel.app";

/** Localized internal href with the trailing slash of the static export: `lp("fr", "/menu")` → `/fr/menu/`. */
export function lp(locale: Locale, path = "/") {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

/** Active-link test that tolerates pathnames with or without the trailing slash. */
export function isActivePath(pathname: string, href: string, exact = false) {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return exact ? p === href : p.startsWith(href);
}

/** Google searches the address text; Waze/Apple use the coordinates. */
export function mapsLinks(lat: number, lng: number, address: string) {
  const q = encodeURIComponent(address);
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${q}`,
    waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
    apple: `https://maps.apple.com/?ll=${lat},${lng}&q=${q}`,
  };
}
