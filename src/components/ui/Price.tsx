import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/lib/pricing";

/** Final price, with the struck-through original when discounted. */
export function Price({
  locale,
  price,
  finalPrice,
  size = "md",
  className = "",
}: {
  locale: Locale;
  price: number;
  finalPrice: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const discounted = finalPrice < price;
  const main = { sm: "text-sm", md: "text-base", lg: "text-2xl sm:text-3xl" }[size];
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-extrabold tabular-nums ${main} ${discounted ? "text-sumac" : "text-ink"}`}>
        {formatPrice(finalPrice, locale)}
      </span>
      {discounted && (
        <s className="text-[0.8125rem] font-semibold text-ink-muted tabular-nums decoration-1">
          {formatPrice(price, locale)}
        </s>
      )}
    </span>
  );
}
