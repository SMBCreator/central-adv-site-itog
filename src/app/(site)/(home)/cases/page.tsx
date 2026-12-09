import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { ContentUnavailable } from "@/components/content-unavailable";
import { SITE_URL } from "@/lib/blog/shared";
import { CASE_CATEGORIES, getCases, getCategory } from "@/lib/cases";
import { tryLoad } from "@/lib/payload";
import { cn } from "@/lib/utils";

export const revalidate = 60;

const PAGE_SIZE = 12;
const TITLE = "Кейсы programmatic-рекламы Central ADV: результаты и разборы";
const DESCRIPTION =
  "Кейсы programmatic-рекламы Central ADV: FMCG, фарма, недвижимость, авто, ритейл и B2B. Задачи, стратегии, технологии и результаты в цифрах.";

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const { category, page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const canonical =
    !category && pageNumber > 1
      ? `${SITE_URL}/cases?page=${pageNumber}`
      : `${SITE_URL}/cases`;

  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical },
    robots: category ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      title: TITLE,
      description: DESCRIPTION,
      url: canonical,
      locale: "ru_RU",
      siteName: "Central ADV",
    },
  };
}

const buildHref = (category?: string, page?: number) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/cases?${query}` : "/cases";
};

export default async function CasesPage({ searchParams }: PageProps) {
  const { category, page } = await searchParams;
  const loaded = await tryLoad("cases list", getCases);
  const CASES = loaded.ok ? loaded.data : [];
  const activeCategory = category ? getCategory(category) : undefined;
  const filtered = activeCategory
    ? CASES.filter((item) => item.categorySlug === activeCategory.slug)
    : CASES;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageNumber = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const items = filtered.slice(
    (pageNumber - 1) * PAGE_SIZE,
    pageNumber * PAGE_SIZE,
  );

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Кейсы programmatic-рекламы Central ADV",
      description: DESCRIPTION,
      url: `${SITE_URL}/cases`,
      inLanguage: "ru-RU",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: CASES.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: `${SITE_URL}/cases/${item.slug}`,
      })),
    },
  ];

  const filters = [
    { slug: undefined, name: "Все", count: CASES.length },
    ...CASE_CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: CASES.filter((item) => item.categorySlug === c.slug).length,
    })),
  ];

  return (
    <section
      aria-labelledby="cases-index-title"
      className="relative overflow-hidden pt-28 pb-14 sm:pt-36 lg:pb-24"
    >
      <ThemedGridBackdrop />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative container xl:max-w-[1440px]!">
        <header className="mb-10 max-w-3xl sm:mb-12">
          <p className="font-ui text-muted-foreground text-[13px]">Кейсы</p>
          <h1
            id="cases-index-title"
            className="mt-4 text-4xl leading-[1.02] text-balance sm:text-6xl"
          >
            Опыт и результаты в programmatic-рекламе
          </h1>
          <p className="font-medeo text-muted-foreground mt-5 max-w-xl text-[15px] leading-relaxed text-pretty sm:text-base">
            Настраиваем programmatic-рекламу и ведем кампании под ключ. В кейсах
            описаны задачи, стратегии, технологии и результаты в цифрах.
          </p>
        </header>

        <nav aria-label="Категории кейсов" className="mb-8 sm:mb-10">
          <ul className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const active = (activeCategory?.slug ?? undefined) === filter.slug;
              return (
                <li key={filter.name}>
                  <Link
                    href={buildHref(filter.slug)}
                    aria-current={active ? "page" : undefined}
                    scroll={false}
                    className={cn(
                      "font-ui focus-visible:ring-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] transition-colors outline-none focus-visible:ring-2",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-foreground/80 hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {filter.name}
                    <span
                      className={cn(
                        "text-[11px]",
                        active ? "text-background/60" : "text-muted-foreground",
                      )}
                    >
                      {filter.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {!loaded.ok ? (
          <ContentUnavailable what="кейсы" />
        ) : (
        <ol className="border-border bg-card/60 divide-border divide-y overflow-hidden rounded-3xl border backdrop-blur-sm">
          {items.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/cases/${item.slug}`}
                className="group hover:bg-accent/60 focus-visible:bg-accent/60 grid gap-4 px-5 py-6 transition-colors outline-none sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)_auto] lg:items-center lg:gap-10"
              >
                <div>
                  <p className="font-ui text-muted-foreground text-[12px] tracking-[0.14em] uppercase">
                    Кейс / {String(item.number).padStart(2, "0")}
                  </p>
                  <p className="font-display mt-2 text-xl leading-tight text-balance sm:text-2xl">
                    {item.category}
                  </p>
                  <p className="font-ui text-muted-foreground mt-2 text-[12px]">
                    {item.readingMinutes} мин чтения
                  </p>
                </div>

                <div className="min-w-0">
                  <h2 className="font-display text-xl leading-snug text-balance sm:text-2xl">
                    {item.title}
                  </h2>
                  <p className="font-medeo text-muted-foreground mt-3 line-clamp-2 text-[15px] leading-relaxed">
                    {item.summary}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.kpi.slice(0, 2).map((kpi) => (
                      <li
                        key={kpi.label}
                        className="font-ui bg-accent text-foreground/80 rounded-md px-2.5 py-1 text-[12px]"
                      >
                        {kpi.label}:{" "}
                        <span className="text-foreground font-medium">
                          {kpi.value}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <span className="font-ui text-primary inline-flex items-center gap-2 text-[15px] font-medium whitespace-nowrap">
                  Подробнее
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Страницы каталога"
            className="font-ui mt-10 flex items-center justify-center gap-2 text-[14px]"
          >
            {pageNumber > 1 && (
              <Link
                href={buildHref(activeCategory?.slug, pageNumber - 1)}
                aria-label="Предыдущая страница"
                className="border-border hover:bg-accent inline-flex size-10 items-center justify-center rounded-full border"
              >
                <ChevronLeft aria-hidden className="size-4" />
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={buildHref(activeCategory?.slug, n)}
                aria-current={n === pageNumber ? "page" : undefined}
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-full border",
                  n === pageNumber
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:bg-accent",
                )}
              >
                {n}
              </Link>
            ))}
            {pageNumber < totalPages && (
              <Link
                href={buildHref(activeCategory?.slug, pageNumber + 1)}
                aria-label="Следующая страница"
                className="border-border hover:bg-accent inline-flex size-10 items-center justify-center rounded-full border"
              >
                <ChevronRight aria-hidden className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
