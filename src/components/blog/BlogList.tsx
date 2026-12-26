"use client";

import { useState } from "react";
import type { BlogCategoryView } from "@/lib/data/types";
import { BlogCard, type BlogCardData } from "./BlogCard";

/** Journal index: category chips filter client-side; the newest post of the selection is featured. */
export function BlogList({
  posts,
  categories,
  labels,
}: {
  posts: BlogCardData[];
  categories: BlogCategoryView[];
  labels: { all: string; filterLabel: string; featured: string; readMore: string; empty: string };
}) {
  const [category, setCategory] = useState<string | null>(null);
  const shown = category ? posts.filter((p) => p.category?.id === category) : posts;
  const [featured, ...rest] = shown;
  const chips = [{ id: null, name: labels.all }, ...categories.filter((c) => posts.some((p) => p.category?.id === c.id))];

  return (
    <>
      <div
        role="group"
        aria-label={labels.filterLabel}
        className="no-scrollbar -mx-[1.125rem] flex gap-2 overflow-x-auto px-[1.125rem] pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {chips.map((c) => (
          <button
            key={c.id ?? "all"}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={`btn btn-sm shrink-0 ${category === c.id ? "btn-primary" : "btn-ghost"}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {featured ? (
        <div className="mt-8 space-y-12 sm:mt-10 sm:space-y-16">
          <BlogCard
            key={featured.id}
            post={featured}
            variant="featured"
            featuredLabel={category ? undefined : labels.featured}
            readMoreLabel={labels.readMore}
            priority
          />
          {rest.length > 0 && (
            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <li key={post.id}>
                  <BlogCard post={post} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="mt-10 rounded-3xl bg-cream px-6 py-10 text-center text-ink-muted">{labels.empty}</p>
      )}
    </>
  );
}
