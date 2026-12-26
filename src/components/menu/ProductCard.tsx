"use client";

import { CatalogImage } from "@/components/ui/CatalogImage";
import Link from "next/link";
import { Price } from "@/components/ui/Price";
import { TagBadge } from "@/components/ui/TagBadge";
import { useI18n } from "@/i18n/I18nProvider";
import type { MenuArticle } from "@/lib/data/types";
import { lp } from "@/lib/paths";
import { formatDiscount } from "@/lib/pricing";
import { AddToCartButton } from "./AddToCartButton";

/**
 * `row`: compact delivery-app row (menu lists, great on phones).
 * `tile`: tall card with an arched photo (carousels, featured grids).
 */
export function ProductCard({
  article,
  variant = "row",
  priority = false,
}: {
  article: MenuArticle;
  variant?: "row" | "tile";
  priority?: boolean;
}) {
  const { locale, dict } = useI18n();
  const href = lp(locale, `/menu/${article.slug}`);
  const badge = article.discount && (
    <span className="rounded-full bg-sumac px-2 py-0.5 text-[0.6875rem] font-extrabold text-white shadow-soft">
      {formatDiscount(article.discount, locale)}
    </span>
  );
  const tags = article.tags.filter((t) => t !== "best-seller" || article.tags.length === 1).slice(0, 2);

  if (variant === "tile") {
    return (
      <article className="group relative flex h-full flex-col">
        <Link href={href} className="relative block overflow-hidden arch bg-sand">
          {article.image && (
            <CatalogImage
              src={article.image}
              alt={article.name}
              width={640}
              height={640}
              priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 62vw"
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <span className="absolute start-3 bottom-3 flex gap-1.5">{badge}</span>
        </Link>
        <div className="flex flex-1 flex-col px-1 pt-3">
          <div className="mb-1 flex flex-wrap gap-1">
            {tags.map((t) => (
              <TagBadge key={t} tag={t} label={dict.common.tags[t]} />
            ))}
          </div>
          <h3 className="font-display text-lg leading-snug font-semibold">
            <Link href={href} className="after:absolute after:inset-0">
              {article.name}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{article.shortDescription}</p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <Price locale={locale} price={article.price} finalPrice={article.finalPrice} />
            <div className="relative z-10">
              <AddToCartButton article={article} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex gap-3.5 rounded-3xl bg-white p-3 shadow-soft transition-shadow hover:shadow-lift">
      <div className="flex min-w-0 flex-1 flex-col py-1 ps-1">
        <h3 className="font-display text-[1.0625rem] leading-snug font-semibold">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl">
            {article.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-relaxed text-ink-muted">
          {article.shortDescription}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2.5">
          <Price locale={locale} price={article.price} finalPrice={article.finalPrice} size="sm" />
          {tags.map((t) => (
            <TagBadge key={t} tag={t} label={dict.common.tags[t]} compact />
          ))}
        </div>
      </div>
      <div className="relative shrink-0">
        <div className="size-28 overflow-hidden rounded-2xl bg-sand sm:size-32">
          {article.image && (
            <CatalogImage
              src={article.image}
              alt=""
              width={320}
              height={320}
              priority={priority}
              sizes="128px"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </div>
        <span className="absolute start-1.5 top-1.5">{badge}</span>
        <div className="absolute -bottom-1.5 end-1.5 z-10">
          <AddToCartButton article={article} />
        </div>
      </div>
    </article>
  );
}
