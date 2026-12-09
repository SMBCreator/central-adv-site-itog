import { ARTICLES, type BlogArticle } from "./articles";

export type { BlogArticle, BlogFaq, BlogSource } from "./articles";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://central-adv.ru"
).replace(/\/$/, "");

export const BLOG_AUTHOR = "Команда Central ADV";

const byNewest = (a: BlogArticle, b: BlogArticle) =>
  b.publishedAt.localeCompare(a.publishedAt);

export function getArticles(): BlogArticle[] {
  return [...ARTICLES].sort(byNewest);
}

export function getLatestArticles(count: number): BlogArticle[] {
  return getArticles().slice(0, count);
}

export function getArticle(slug: string): BlogArticle | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

export function getOtherArticles(slug: string): BlogArticle[] {
  return getArticles().filter((article) => article.slug !== slug);
}

export function articleUrl(slug: string) {
  return `${SITE_URL}/blog/${slug}`;
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
