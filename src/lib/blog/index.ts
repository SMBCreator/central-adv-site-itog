import { cache } from "react";

import type { Article, Media } from "@payload-types";

import { getPayloadClient } from "../payload";
import type { LexState } from "../richtext";
import type { BlogArticle } from "./shared";

export {
  absoluteUrl,
  articleUrl,
  BLOG_AUTHOR,
  formatDate,
  SITE_URL,
} from "./shared";
export type { BlogArticle, BlogFaq, BlogSource } from "./shared";

const asMedia = (value: number | Media | null | undefined) =>
  value && typeof value === "object" ? value : null;

const isoDay = (value: string | null | undefined, fallback: string) =>
  (value ?? fallback).slice(0, 10);

const splitKeywords = (value: string | null | undefined) =>
  (value ?? "")
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

function toBlogArticle(doc: Article): BlogArticle {
  const cover = asMedia(doc.image);
  const seoImage = asMedia(doc.meta?.image);
  const image = cover?.url ?? "";

  return {
    slug: doc.slug,
    title: doc.meta?.title || doc.title,
    cardTitle: doc.cardTitle,
    description: doc.meta?.description || doc.summary,
    h1: doc.title,
    keywords: splitKeywords(doc.meta?.keywords),
    category: doc.category,
    readingMinutes: doc.readingMinutes,
    publishedAt: isoDay(doc.publishedAt, doc.createdAt),
    updatedAt: isoDay(doc.modifiedAt, doc.updatedAt),
    image,
    imageAlt: cover?.alt || doc.title,
    ogImage: seoImage?.url ?? image,
    summary: doc.summary,
    body: doc.body as LexState,
    faq: (doc.faq ?? []).map((item) => ({ q: item.question, a: item.answer })),
    cta: { title: doc.cta.title, text: doc.cta.text },
    sources: (doc.sources ?? []).map((item) => ({
      label: item.label,
      href: item.href,
    })),
  };
}

const PUBLISHED = { _status: { equals: "published" } } as const;

/** Every published article, newest first. Throws when Payload or the database is unavailable. */
export const getArticles = cache(async (): Promise<BlogArticle[]> => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "articles",
    where: PUBLISHED,
    sort: ["-publishedAt", "-createdAt"],
    pagination: false,
    depth: 1,
  });
  return docs.map(toBlogArticle);
});

export async function getLatestArticles(count: number): Promise<BlogArticle[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "articles",
    where: PUBLISHED,
    sort: ["-publishedAt", "-createdAt"],
    limit: count,
    depth: 1,
  });
  return docs.map(toBlogArticle);
}

export const getArticle = cache(
  async (slug: string): Promise<BlogArticle | undefined> => {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: "articles",
      where: { and: [PUBLISHED, { slug: { equals: slug } }] },
      limit: 1,
      depth: 1,
    });
    return docs[0] ? toBlogArticle(docs[0]) : undefined;
  },
);

export async function getOtherArticles(slug: string): Promise<BlogArticle[]> {
  const articles = await getArticles();
  return articles.filter((article) => article.slug !== slug);
}
