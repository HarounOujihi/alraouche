"use client";

import { Search, X } from "lucide-react";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { TagBadge } from "@/components/ui/TagBadge";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { useCartSync } from "@/lib/cart-store";
import type { MenuArticle, MenuCategory, TagSlug } from "@/lib/data/types";
import { CartSummaryPanel, FloatingCartBar } from "./CartSummary";
import { ProductCard } from "./ProductCard";

const FILTERS: TagSlug[] = ["signature", "vegetarian", "spicy", "sharing"];

/** Strip accents/case so "kebbe" finds "Kebbé" and "manouche" finds "Man'ouché". */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f']/g, "")
    .toLowerCase();

export function MenuBrowser({
  categories,
  articles,
  deliveryPrice,
}: {
  categories: MenuCategory[];
  articles: MenuArticle[];
  deliveryPrice: number;
}) {
  const { dict } = useI18n();
  const t = dict.menu;
  useCartSync(articles);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<TagSlug | null>(null);
  const [active, setActive] = useState(categories[0]?.slug);
  const deferred = useDeferredValue(query);
  const chipsRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  const index = useMemo(
    () =>
      new Map(
        articles.map((a) => [
          a.id,
          fold([a.name, ...Object.values(a.names), a.shortDescription, a.categoryName].join(" ")),
        ]),
      ),
    [articles],
  );

  const sections = useMemo(() => {
    const q = fold(deferred.trim());
    return categories
      .map((c) => ({
        category: c,
        items: articles.filter(
          (a) =>
            a.categoryId === c.id &&
            (!tag || a.tags.includes(tag)) &&
            (!q || index.get(a.id)!.includes(q)),
        ),
      }))
      .filter((s) => s.items.length > 0);
  }, [categories, articles, deferred, tag, index]);

  // Scroll-spy: the active section is the last one whose top has passed the
  // bottom edge of the sticky tools bar.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = (toolsRef.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let current: string | undefined;
      for (const el of document.querySelectorAll<HTMLElement>("[data-menu-section]")) {
        if (el.getBoundingClientRect().top > line) break;
        current = el.id;
      }
      setActive(current ?? sections[0]?.category.slug);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Center the active chip in its strip. Scroll the strip only: scrollIntoView
  // would also drive the page scroller and can cut an anchor jump short.
  useEffect(() => {
    const strip = chipsRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!strip || !chip) return;
    const s = strip.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    strip.scrollBy({ left: c.left + c.width / 2 - (s.left + s.width / 2), behavior: "smooth" });
  }, [active]);

  const searching = deferred.trim().length > 0 || tag !== null;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
      <div className="min-w-0">
        {/* sticky tools */}
        <div
          ref={toolsRef}
          className="sticky top-[calc(var(--header-h)+env(safe-area-inset-top))] z-30 -mx-[1.125rem] bg-paper/92 px-[1.125rem] pt-2 pb-3 backdrop-blur-xl sm:mx-0 sm:px-0">
          <label className="relative block">
            <span className="sr-only">{dict.common.actions.search}</span>
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="input rounded-full ps-12 pe-12"
              enterKeyHint="search"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute end-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full hover:bg-sand"
                aria-label={dict.common.actions.clear}
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>

          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label={t.filters}>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTag(tag === f ? null : f)}
                aria-pressed={tag === f}
                className={`shrink-0 rounded-full p-0.5 transition ${tag === f ? "ring-2 ring-ink" : ""}`}
              >
                <TagBadge tag={f} label={dict.common.tags[f]} />
              </button>
            ))}
          </div>

          {!searching && (
            <div ref={chipsRef} className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" aria-label={t.categories}>
              {categories.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.slug}`}
                  data-chip={c.slug}
                  aria-current={active === c.slug ? "true" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-full py-1 ps-1 pe-3.5 text-sm font-bold transition-colors ${
                    active === c.slug ? "bg-ink text-cream" : "bg-white text-ink-soft shadow-soft hover:text-ink"
                  }`}
                >
                  {c.image && (
                    <CatalogImage src={c.image} alt="" width={64} height={64} sizes="28px" className="size-7 rounded-full object-cover" />
                  )}
                  {c.name}
                </a>
              ))}
            </div>
          )}
        </div>

        {sections.length === 0 && (
          <p className="py-20 text-center text-ink-muted">{fill(t.noResults, { query: deferred || (tag ? dict.common.tags[tag] : "") })}</p>
        )}

        {sections.map(({ category, items }, si) => (
          <section key={category.id} id={category.slug} data-menu-section className="scroll-mt-[9.5rem] pt-8">
            <header className="mb-4 flex items-end gap-4">
              {category.image && (
                <CatalogImage
                  sizes="64px"
                  src={category.image}
                  alt=""
                  width={160}
                  height={200}
                  className="hidden h-20 w-16 rounded-t-full rounded-b-xl object-cover shadow-soft sm:block"
                />
              )}
              <div>
                <h2 className="heading-md">{category.name}</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {category.shortDescription} · {fill(t.dishes, { count: items.length })}
                </p>
              </div>
            </header>
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {items.map((a, i) => (
                <li key={a.id}>
                  <ProductCard article={a} priority={si === 0 && i < 4} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-h)+1rem)]">
          <CartSummaryPanel deliveryPrice={deliveryPrice} />
        </div>
      </aside>
      <FloatingCartBar />
    </div>
  );
}
