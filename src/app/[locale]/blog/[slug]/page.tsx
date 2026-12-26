import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { BlogCard, formatPostDate, toBlogCard } from "@/components/blog/BlogCard";
import { ShareButton } from "@/components/blog/ShareButton";
import { ProductCard } from "@/components/menu/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { fill } from "@/i18n/format";
import { getArticlesByIds, getBlogPost, getBlogPosts } from "@/lib/data/repository";
import { lp, SITE_URL } from "@/lib/paths";

export const dynamicParams = false;

/** Only the current locale's slugs: `/ar/blog/<french-slug>/` must not exist. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  const posts = await getBlogPosts(params.locale);
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const post = await getBlogPost(locale, slug);
  if (!post) return {};
  const languages = Object.fromEntries(
    Object.entries(post.slugs).map(([l, s]) => [l, lp(l as Locale, `/blog/${s}`)]),
  );
  return {
    title: { absolute: post.metaTitle },
    description: post.metaDescription,
    alternates: { canonical: lp(locale, `/blog/${slug}`), languages },
    openGraph: {
      type: "article",
      siteName: "Al Raouche",
      title: post.metaTitle,
      description: post.metaDescription,
      url: lp(locale, `/blog/${slug}`),
      publishedTime: post.publishedAt,
      section: post.category?.name,
      images: post.cover ? [{ url: post.cover, width: 640, height: 640, alt: post.title }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getBlogPost(locale, slug);
  if (!post) notFound();
  const { common, blog: t } = getDictionary(locale);
  const [related, all] = await Promise.all([
    getArticlesByIds(locale, post.relatedArticleIds),
    getBlogPosts(locale),
  ]);
  const more = all.filter((p) => p.id !== post.id).slice(0, 3);
  const date = formatPostDate(post.publishedAt, locale);
  const shareLabels = { share: t.post.share, copied: t.post.copied };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    inLanguage: locale,
    image: post.cover ? `${SITE_URL}${post.cover}` : undefined,
    mainEntityOfPage: `${SITE_URL}${lp(locale, `/blog/${slug}`)}`,
    publisher: { "@type": "Restaurant", name: "Al Raouche", logo: `${SITE_URL}/brand/emblem.png` },
  };

  return (
    <article className="pb-tabbar lg:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container-page pt-4 sm:pt-8">
        <Link href={lp(locale, "/blog")} className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4 flip-rtl" aria-hidden />
          {t.post.back}
        </Link>

        <header className="mt-5 grid gap-7 sm:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
          <div className="overflow-hidden arch bg-sand shadow-soft lg:order-last">
            {post.cover && (
              <Image
                src={post.cover}
                alt=""
                width={640}
                height={640}
                priority
                sizes="(min-width: 1024px) 40vw, 92vw"
                className="aspect-[5/4] w-full animate-rise object-cover lg:aspect-[4/5]"
              />
            )}
          </div>
          <div className="animate-rise">
            {post.category && <p className="eyebrow mb-3">{post.category.name}</p>}
            <h1 className="heading-lg text-balance lg:text-[3.5rem]">{post.title}</h1>
            <p className="mt-5 text-pretty text-lg text-ink-soft sm:text-xl">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand-deep pt-5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-ink-muted">
                <time dateTime={post.publishedAt}>{fill(t.post.publishedOn, { date })}</time>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" aria-hidden />
                  {fill(t.readingTime, { minutes: post.readingMinutes })}
                </span>
              </p>
              <ShareButton title={post.title} text={post.excerpt} labels={shareLabels} />
            </div>
          </div>
        </header>
      </div>

      <div className="container-page mt-12 sm:mt-16">
        <div className="prose-raouche mx-auto max-w-2xl" dangerouslySetInnerHTML={{ __html: post.html }} />
        <div className="mx-auto mt-12 flex max-w-2xl items-center gap-4">
          <span className="h-px flex-1 bg-sand-deep" />
          <Emblem className="w-9 text-gold" />
          <span className="h-px flex-1 bg-sand-deep" />
        </div>
        <div className="mx-auto mt-6 flex max-w-2xl justify-center">
          <ShareButton title={post.title} text={post.excerpt} labels={shareLabels} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-page mt-16 sm:mt-24" aria-labelledby="post-related">
          <SectionHeading title={<span id="post-related">{t.post.related}</span>} text={t.post.relatedText} />
          <ul className="no-scrollbar -mx-[1.125rem] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {related.map((article) => (
              <li key={article.id} className="w-[62vw] max-w-64 shrink-0 snap-start sm:w-auto sm:max-w-none">
                <ProductCard article={article} variant="tile" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {more.length > 0 && (
        <section className="container-page mt-16 sm:mt-24" aria-labelledby="post-more">
          <SectionHeading
            title={<span id="post-more">{t.post.more}</span>}
            action={
              <Link href={lp(locale, "/blog")} className="btn btn-outline btn-sm">
                {common.actions.seeAll}
              </Link>
            }
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {more.map((p) => (
              <li key={p.id}>
                <BlogCard post={toBlogCard(p, locale, t.readingTime)} variant="compact" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-page mt-16 sm:mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-center text-cream shadow-lift sm:px-12 sm:py-14">
          <Emblem className="pointer-events-none absolute -start-8 -bottom-10 w-40 text-cream/[0.06]" />
          <Emblem className="pointer-events-none absolute -end-8 -top-10 w-32 rotate-180 text-cream/[0.06]" />
          <h2 className="heading-md relative text-balance sm:text-4xl">{t.post.ctaTitle}</h2>
          <p className="relative mx-auto mt-3 max-w-md text-cream/75">{t.post.ctaText}</p>
          <Link href={lp(locale, "/menu")} className="btn btn-gold relative mt-7">
            {common.actions.orderNow}
          </Link>
        </div>
      </section>
    </article>
  );
}
