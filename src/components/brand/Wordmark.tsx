import type { Locale } from "@/i18n/config";

/**
 * Live-text wordmark from the printed menu: serif capitals + gold tagline.
 * In Arabic the Arabic name leads.
 */
export function Wordmark({
  locale,
  tagline,
  size = "sm",
  className = "",
}: {
  locale: Locale;
  tagline?: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  const big = size === "lg";
  return (
    <span className={`flex flex-col leading-none ${className}`}>
      <span
        className={`font-display font-semibold ${
          locale === "ar" ? "" : "uppercase tracking-[0.08em]"
        } ${big ? "text-4xl sm:text-5xl" : "text-[1.0625rem] sm:text-lg"}`}
      >
        {locale === "ar" ? "الروشة" : "Al Raouche"}
      </span>
      {tagline && (
        <span
          className={`mt-1 text-gold ${locale === "ar" ? "" : "uppercase tracking-[0.16em]"} ${
            big ? "text-sm sm:text-base" : "text-[0.625rem] sm:text-[0.6875rem]"
          } font-semibold`}
        >
          {tagline}
        </span>
      )}
    </span>
  );
}
