import raw from "@/data/raw/blog.json";
import type { BlogPost, BlogPostCategory, BlogPostRelatedArticles, LanguageCode } from "@/types/schema";

const scope = { idOrg: "org-al-raouche", idEtb: "al-raouche" };

export const blogPostCategories: BlogPostCategory[] = raw.categories.map((c) => ({
  ...scope,
  id: c.id,
  designation: c.designation,
  slug: c.slug,
  description: null,
  shortDescription: c.shortDescription ?? null,
}));

/** Category language (not a column of BlogPostCategory; derived from the seed). */
export const blogCategoryLanguage = new Map(
  raw.categories.map((c) => [c.id, c.language as LanguageCode]),
);

export const blogPosts: (BlogPost & { readingMinutes: number })[] = raw.posts.map((p) => ({
  ...scope,
  id: p.id,
  idArticle: null,
  idBlogPostCategory: p.idBlogPostCategory,
  title: p.title,
  slug: p.slug,
  description: p.description,
  shortDescription: p.shortDescription,
  cover: p.cover,
  publishedAt: p.publishedAt,
  metaTitle: p.metaTitle,
  metaDescription: p.metaDescription,
  language: p.language as LanguageCode,
  redirectSlug: null,
  translationOf: p.translationOf,
  readingMinutes: p.readingMinutes,
}));

export const blogPostRelatedArticles: BlogPostRelatedArticles[] = raw.posts.flatMap((p) =>
  p.relatedArticleIds.map((idArticle, i) => ({
    ...scope,
    id: `bpra-${p.id}-${i}`,
    idBlogPost: p.id,
    idArticle,
  })),
);
