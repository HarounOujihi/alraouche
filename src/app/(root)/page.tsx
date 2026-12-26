import { defaultLocale } from "@/i18n/config";
import { LocaleRedirect } from "./LocaleRedirect";

/**
 * `/` → `/fr/`, `/en/` or `/ar/`: saved choice first, then the browser
 * language. Static export has no server, so this runs on the client; the
 * meta refresh covers browsers without JavaScript.
 */
export default function RootPage() {
  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=/${defaultLocale}/`} />
      </noscript>
      <LocaleRedirect />
      <a href={`/${defaultLocale}/`} className="font-semibold underline">
        Al Raouche · الروشة
      </a>
    </>
  );
}
