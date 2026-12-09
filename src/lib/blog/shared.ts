import type { LexState } from "../richtext";

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogSource {
  label: string;
  href: string;
}

export interface BlogArticle {
  slug: string;
  /** SEO <title> (meta title, falls back to the H1) */
  title: string;
  /** Short name for cards and carousels */
  cardTitle: string;
  /** SEO meta description */
  description: string;
  h1: string;
  keywords: string[];
  category: string;
  readingMinutes: number;
  /** ISO date (YYYY-MM-DD) */
  publishedAt: string;
  /** ISO date (YYYY-MM-DD) */
  updatedAt: string;
  /** Cover image URL (served by Payload) */
  image: string;
  imageAlt: string;
  /** Image for Open Graph (SEO image, falls back to the cover) */
  ogImage: string;
  /** "Кратко" lead block */
  summary: string;
  /** Lexical editor state */
  body: LexState;
  faq: BlogFaq[];
  cta: { title: string; text: string };
  sources: BlogSource[];
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://central-adv.ru"
).replace(/\/$/, "");

export const BLOG_AUTHOR = "Команда Central ADV";

export function articleUrl(slug: string) {
  return `${SITE_URL}/blog/${slug}`;
}

export function absoluteUrl(path: string) {
  return /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path}`;
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
