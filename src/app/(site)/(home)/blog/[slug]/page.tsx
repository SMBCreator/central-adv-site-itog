import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowRight, ChevronRight, Plus } from "lucide-react";

import { BlogMarkdown } from "@/components/blog/markdown";
import { RelatedCarousel } from "@/components/blog/related-carousel";
import { ShareButtons } from "@/components/blog/share-buttons";
import { OpenBriefButton } from "@/components/open-brief-button";
import { Button } from "@/components/ui/button";
import { ContentUnavailable } from "@/components/content-unavailable";
import {
  absoluteUrl,
  articleUrl,
  BLOG_AUTHOR,
  formatDate,
  getArticle,
  getArticles,
  getOtherArticles,
  SITE_URL,
} from "@/lib/blog";
import { tryLoad } from "@/lib/payload";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const loaded = await tryLoad("blog static params", getArticles);
  return loaded.ok ? loaded.data.map((article) => ({ slug: article.slug })) : [];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await tryLoad(`blog article ${slug}`, () => getArticle(slug));
  const article = loaded.ok ? loaded.data : undefined;
  if (!article) return {};

  const url = articleUrl(article.slug);
  const image = absoluteUrl(article.ogImage || article.image);

  return {
    title: { absolute: `${article.title} — Central ADV` },
    description: article.description,
    keywords: article.keywords,
    authors: [{ name: BLOG_AUTHOR }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url,
      locale: "ru_RU",
      siteName: "Central ADV",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [BLOG_AUTHOR],
      section: article.category,
      images: [{ url: image, alt: article.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const loaded = await tryLoad(`blog article ${slug}`, () => getArticle(slug));
  if (!loaded.ok) {
    return (
      <section className="pt-28 pb-14 sm:pt-36 lg:pb-20">
        <div className="container xl:max-w-[1440px]!">
          <div className="mx-auto max-w-3xl">
            <ContentUnavailable what="статью" />
          </div>
        </div>
      </section>
    );
  }
  const article = loaded.data;
  if (!article) notFound();

  const url = articleUrl(article.slug);
  const othersLoaded = await tryLoad("blog related articles", () =>
    getOtherArticles(article.slug),
  );
  const others = othersLoaded.ok ? othersLoaded.data : [];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.h1,
      description: article.description,
      image: absoluteUrl(article.ogImage || article.image),
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      inLanguage: "ru-RU",
      articleSection: article.category,
      keywords: article.keywords.join(", "),
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: BLOG_AUTHOR, url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: "Central ADV",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.svg` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Блог",
          item: `${SITE_URL}/blog`,
        },
        { "@type": "ListItem", position: 3, name: article.cardTitle, item: url },
      ],
    },
  ];

  return (
    <>
      <article className="relative pt-28 pb-14 sm:pt-36 lg:pb-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="container xl:max-w-[1440px]!">
          <div className="mx-auto max-w-3xl">
            <nav aria-label="Хлебные крошки">
              <ol className="font-ui text-muted-foreground flex flex-wrap items-center gap-1.5 text-[12px]">
                <li>
                  <Link href="/" className="hover:text-foreground transition-colors">
                    Главная
                  </Link>
                </li>
                <ChevronRight aria-hidden className="size-3" />
                <li>
                  <Link
                    href="/blog"
                    className="hover:text-foreground transition-colors"
                  >
                    Блог
                  </Link>
                </li>
                <ChevronRight aria-hidden className="size-3" />
                <li aria-current="page" className="text-foreground/80">
                  {article.category}
                </li>
              </ol>
            </nav>

            <header className="mt-8 flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
              <div className="min-w-0 flex-1">
              <p className="font-ui border-border inline-flex rounded-md border px-3 py-1 text-[12px]">
                {article.category}
              </p>
              <h1 className="mt-5 text-[2rem] leading-[1.05] text-balance sm:text-5xl">
                {article.h1}
              </h1>
              <div className="font-ui text-muted-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                <span>{BLOG_AUTHOR}</span>
                <time dateTime={article.publishedAt}>
                  {formatDate(article.publishedAt)}
                </time>
                <span>{article.readingMinutes} мин чтения</span>
                {article.updatedAt !== article.publishedAt && (
                  <span>
                    Обновлено{" "}
                    <time dateTime={article.updatedAt}>
                      {formatDate(article.updatedAt)}
                    </time>
                  </span>
                )}
              </div>
              </div>
              <div className="border-background ring-border bg-muted relative aspect-square w-40 shrink-0 overflow-hidden rounded-[2rem] border-4 shadow-lg ring-1 sm:w-56 sm:rounded-[2.5rem] sm:border-[6px]">
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 640px) 224px, 160px"
                  className="object-cover"
                />
              </div>
            </header>
          </div>

          <div className="mx-auto mt-10 max-w-3xl">
            <aside
              aria-label="Кратко"
              className="bg-accent rounded-2xl p-5 sm:p-6"
            >
              <p className="font-ui text-muted-foreground text-[12px]">Кратко</p>
              <p className="text-foreground mt-3 text-base leading-relaxed text-pretty sm:text-lg">
                {article.summary}
              </p>
            </aside>

            <BlogMarkdown content={article.body} className="mt-10" />

            <section aria-labelledby="faq-heading" className="mt-14">
              <h2
                id="faq-heading"
                className="mb-5 text-2xl leading-[1.1] text-balance sm:text-3xl"
              >
                Частые вопросы
              </h2>
              <div className="border-border divide-border divide-y rounded-2xl border">
                {article.faq.map((item) => (
                  <details key={item.q} className="group px-5">
                    <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base outline-none marker:hidden focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
                      <span className="font-display text-[17px] leading-snug text-balance">
                        {item.q}
                      </span>
                      <Plus
                        aria-hidden
                        className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45"
                      />
                    </summary>
                    <p className="text-muted-foreground pb-5 text-base leading-relaxed text-pretty">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="cta-heading"
              className="bg-foreground text-background mt-14 flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8"
            >
              <h2
                id="cta-heading"
                className="text-2xl leading-[1.1] text-balance sm:text-3xl"
              >
                {article.cta.title}
              </h2>
              <p className="text-background/70 max-w-md text-base leading-relaxed text-pretty">
                {article.cta.text}
              </p>
              <Button
                asChild
                size="lg"
                className="btn-squared bg-background text-foreground hover:bg-background/90 mt-2 h-12 px-7"
              >
                <OpenBriefButton>
                  Оставить заявку
                  <ArrowRight aria-hidden className="size-4" />
                </OpenBriefButton>
              </Button>
            </section>

            {article.sources.length > 0 && (
              <section aria-labelledby="sources-heading" className="mt-12">
                <h2
                  id="sources-heading"
                  className="font-ui text-muted-foreground text-[13px] font-normal"
                >
                  Источники
                </h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {article.sources.map((source) => (
                    <li key={source.href}>
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-foreground/80 hover:text-foreground text-[15px] underline decoration-foreground/25 underline-offset-4 transition-colors"
                      >
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section
              aria-labelledby="share-heading"
              className="border-border mt-12 border-t pt-8"
            >
              <h2
                id="share-heading"
                className="font-ui text-muted-foreground mb-4 text-[13px] font-normal"
              >
                Поделиться статьёй
              </h2>
              <ShareButtons url={url} title={article.title} />
            </section>
          </div>
        </div>
      </article>

      <RelatedCarousel articles={others} />
    </>
  );
}
