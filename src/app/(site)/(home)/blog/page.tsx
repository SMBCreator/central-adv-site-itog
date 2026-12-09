import type { Metadata } from "next";

import { BlogGrid } from "@/components/blog/blog-grid";
import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { ContentUnavailable } from "@/components/content-unavailable";
import { absoluteUrl, getArticles, SITE_URL } from "@/lib/blog";
import { tryLoad } from "@/lib/payload";

export const revalidate = 60;

const TITLE = "Блог о программатик-рекламе — Central ADV";
const DESCRIPTION =
  "Статьи Central ADV о программатик-рекламе: как работают RTB, DSP и SSP, тренды рынка 2026–2027, отраслевые сценарии и сравнение каналов.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/blog`,
    locale: "ru_RU",
    siteName: "Central ADV",
  },
};

export default async function BlogPage() {
  const loaded = await tryLoad("blog list", getArticles);
  const articles = loaded.ok ? loaded.data : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Блог Central ADV",
    url: `${SITE_URL}/blog`,
    description: DESCRIPTION,
    blogPost: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: article.h1,
      url: `${SITE_URL}/blog/${article.slug}`,
      datePublished: article.publishedAt,
      image: absoluteUrl(article.image),
    })),
  };

  return (
    <section
      aria-labelledby="blog-index-title"
      className="relative overflow-hidden pt-28 pb-14 sm:pt-36 lg:pb-24"
    >
      <ThemedGridBackdrop />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative container xl:max-w-[1440px]!">
        <header className="mb-10 max-w-2xl sm:mb-14">
          <p className="font-ui text-muted-foreground text-[13px]">Блог</p>
          <h1
            id="blog-index-title"
            className="mt-4 text-4xl leading-[1.02] text-balance sm:text-6xl"
          >
            Статьи о программатик-рекламе
          </h1>
          <p className="font-medeo text-muted-foreground mt-5 max-w-md text-[15px] leading-relaxed text-pretty sm:text-base">
            Как устроены рекламные аукционы, что происходит с рынком и как
            рекламодателю запускать кампании с понятным KPI.
          </p>
        </header>
        {loaded.ok ? (
          <BlogGrid articles={articles} />
        ) : (
          <ContentUnavailable what="статьи" />
        )}
      </div>
    </section>
  );
}
