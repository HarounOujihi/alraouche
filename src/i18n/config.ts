import type { LanguageCode } from "@/types/schema";

export const locales = ["fr", "en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const localeDir: Record<Locale, "ltr" | "rtl"> = { fr: "ltr", en: "ltr", ar: "rtl" };

/** API `LanguageCode` for each route locale. */
export const languageCode: Record<Locale, LanguageCode> = { fr: "FR", en: "EN", ar: "AR" };

/** Intl locale used for numbers, prices and dates (Latin digits everywhere). */
export const intlLocale: Record<Locale, string> = {
  fr: "fr-TN",
  en: "en-GB",
  ar: "ar-TN-u-nu-latn",
};

export const localeLabel: Record<Locale, { short: string; native: string }> = {
  fr: { short: "FR", native: "Français" },
  en: { short: "EN", native: "English" },
  ar: { short: "ع", native: "العربية" },
};

export const LOCALE_STORAGE_KEY = "alraouche:locale";

/** Replace the locale segment of a pathname: `/fr/menu/` → `/ar/menu/`. */
export function switchLocalePath(pathname: string, next: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1 && isLocale(parts[1])) parts[1] = next;
  else parts.splice(1, 0, next);
  return parts.join("/") || `/${next}/`;
}
