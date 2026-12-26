import { Emblem } from "@/components/brand/Emblem";
import { defaultLocale, localeLabel, locales } from "@/i18n/config";
import { lp } from "@/lib/paths";
import { LocaleRedirect } from "./LocaleRedirect";

/**
 * `/` → `/fr/`, `/en/` or `/ar/`. On Vercel the server redirects first
 * (vercel.json, by Accept-Language) and this page is never served; it is the
 * fallback for the Capacitor app and other static hosts: saved choice first,
 * then the browser language. The meta refresh covers browsers without
 * JavaScript, the links cover crawlers.
 */
export default function RootPage() {
  return (
    <main className="flex flex-col items-center gap-6 p-8 text-center">
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${lp(defaultLocale)}`} />
      </noscript>
      <LocaleRedirect />
      <Emblem className="h-28 text-ink" label="Al Raouche · الروشة" />
      <h1 className="font-display text-2xl font-semibold">Al Raouche · الروشة</h1>
      <nav className="flex gap-3" aria-label="Language">
        {locales.map((l) => (
          <a key={l} href={lp(l)} lang={l} className="btn btn-ghost btn-sm">
            {localeLabel[l].native}
          </a>
        ))}
      </nav>
    </main>
  );
}
