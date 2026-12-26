import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Emblem } from "@/components/brand/Emblem";
import { toBlogCard } from "@/components/blog/BlogCard";
import { BlogList } from "@/components/blog/BlogList";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getBlogCategories, getBlogPosts } from "@/lib/data/repository";
import { lp } from "@/lib/paths";

const PATH = "/blog";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).blog;
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: lp(locale, PATH),
      languages: { fr: lp("fr", PATH), en: lp("en", PATH), ar: lp("ar", PATH) },
    },
  };
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { common, blog: t } = getDictionary(locale);
  const [posts, categories] = await Promise.all([getBlogPosts(locale), getBlogCategories(locale)]);

  return (
    <div className="container-page pt-8 pb-tabbar sm:pt-12 lg:pb-24">
      <header className="relative mb-8 max-w-3xl animate-rise sm:mb-10">
        <Emblem className="pointer-events-none absolute -top-4 -end-2 hidden w-20 text-gold/20 sm:block lg:-end-40 lg:w-28" />
        <p className="eyebrow mb-3">{t.eyebrow}</p>
        <h1 className="heading-xl text-balance">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-pretty text-ink-soft sm:text-lg">{t.subtitle}</p>
      </header>

      <BlogList
        posts={posts.map((p) => toBlogCard(p, locale, t.readingTime))}
        categories={categories}
        labels={{
          all: t.all,
          filterLabel: t.filterLabel,
          featured: t.featured,
          readMore: common.actions.readMore,
          empty: t.empty,
        }}
      />
    </div>
  );
}
