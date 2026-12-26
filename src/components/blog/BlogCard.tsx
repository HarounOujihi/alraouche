import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { intlLocale, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/format";
import type { BlogPostView } from "@/lib/data/types";
import { lp } from "@/lib/paths";

/** Serializable card data (no article HTML), dates pre-formatted on the server. */
export interface BlogCardData {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  cover: string | null;
  dateTime: string;
  dateLabel: string;
  readingLabel: string;
  category: { id: string; name: string } | null;
}

export function formatPostDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Tunis",
  }).format(new Date(iso));
}

export function toBlogCard(post: BlogPostView, locale: Locale, readingTime: string): BlogCardData {
  return {
    id: post.id,
    href: lp(locale, `/blog/${post.slug}`),
    title: post.title,
    excerpt: post.excerpt,
    cover: post.cover,
    dateTime: post.publishedAt,
    dateLabel: formatPostDate(post.publishedAt, locale),
    readingLabel: fill(readingTime, { minutes: post.readingMinutes }),
    category: post.category ? { id: post.category.id, name: post.category.name } : null,
  };
}

function Meta({ post, className = "" }: { post: BlogCardData; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] font-semibold text-ink-muted ${className}`}>
      <time dateTime={post.dateTime}>{post.dateLabel}</time>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" aria-hidden />
        {post.readingLabel}
      </span>
    </p>
  );
}

export function BlogCard({
  post,
  variant = "default",
  featuredLabel,
  readMoreLabel,
  priority = false,
}: {
  post: BlogCardData;
  variant?: "featured" | "default" | "compact";
  featuredLabel?: string;
  readMoreLabel?: string;
  priority?: boolean;
}) {
  if (variant === "featured") {
    return (
      <article className="group relative grid items-center gap-6 rounded-[2rem] bg-white p-4 shadow-soft transition-shadow hover:shadow-lift sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-10 lg:p-8">
        <div className="relative overflow-hidden arch bg-sand">
          {post.cover && (
            <Image
              src={post.cover}
              alt=""
              width={640}
              height={640}
              priority={priority}
              sizes="(min-width: 768px) 45vw, 92vw"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 md:aspect-[4/5]"
            />
          )}
        </div>
        <div className="px-1 pb-2 md:pb-0">
          <div className="flex flex-wrap items-center gap-2">
            {featuredLabel && (
              <span className="rounded-full bg-ink px-2.5 py-1 text-[0.6875rem] font-extrabold text-gold-light">
                {featuredLabel}
              </span>
            )}
            {post.category && (
              <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[0.6875rem] font-extrabold text-gold-deep">
                {post.category.name}
              </span>
            )}
          </div>
          <h2 className="heading-lg mt-4 text-balance">
            <Link href={post.href} className="after:absolute after:inset-0 after:rounded-[2rem]">
              {post.title}
            </Link>
          </h2>
          <p className="mt-4 line-clamp-4 text-pretty text-ink-soft sm:text-lg">{post.excerpt}</p>
          <Meta post={post} className="mt-5" />
          {readMoreLabel && (
            <span className="mt-6 inline-flex items-center gap-2 border-b-2 border-gold pb-0.5 font-bold text-ink">
              {readMoreLabel}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 flip-rtl rtl:group-hover:-translate-x-0.5" aria-hidden />
            </span>
          )}
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group relative flex items-center gap-4 rounded-3xl bg-white p-3 shadow-soft transition-shadow hover:shadow-lift">
        <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-sand sm:size-24">
          {post.cover && (
            <Image
              src={post.cover}
              alt=""
              width={320}
              height={320}
              sizes="96px"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </div>
        <div className="min-w-0 flex-1 py-1 pe-1">
          {post.category && <p className="eyebrow mb-1 text-[0.6875rem]!">{post.category.name}</p>}
          <h3 className="line-clamp-2 font-display text-[1.0625rem] leading-snug font-semibold">
            <Link href={post.href} className="after:absolute after:inset-0 after:rounded-3xl">
              {post.title}
            </Link>
          </h3>
          <Meta post={post} className="mt-1.5 text-xs" />
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden arch bg-sand">
        {post.cover && (
          <Image
            src={post.cover}
            alt=""
            width={640}
            height={640}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:aspect-[4/5]"
          />
        )}
        {post.category && (
          <span className="absolute start-4 bottom-4">
            <span className="inline-block rounded-full bg-white/95 px-2.5 py-1 text-[0.6875rem] font-extrabold text-ink shadow-soft">
              {post.category.name}
            </span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="font-display text-xl leading-snug font-semibold text-balance">
          <Link href={post.href} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] text-ink-soft">{post.excerpt}</p>
        <Meta post={post} className="mt-auto pt-4" />
      </div>
    </article>
  );
}
