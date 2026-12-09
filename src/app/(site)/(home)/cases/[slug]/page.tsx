import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowRight, ChevronRight, Clock, Plus, Ruler } from "lucide-react";

import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { CaseBlocks, CaseTable } from "@/components/cases/case-blocks";
import { OpenBriefButton } from "@/components/open-brief-button";
import { Button } from "@/components/ui/button";
import { ContentUnavailable } from "@/components/content-unavailable";
import { absoluteUrl, SITE_URL } from "@/lib/blog/shared";
import { getCase, getCases, getRelated } from "@/lib/cases";
import { tryLoad } from "@/lib/payload";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const loaded = await tryLoad("cases static params", getCases);
  return loaded.ok ? loaded.data.map((item) => ({ slug: item.slug })) : [];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await tryLoad(`case ${slug}`, () => getCase(slug));
  const item = loaded.ok ? loaded.data : undefined;
  if (!item) return {};
  const url = `${SITE_URL}/cases/${item.slug}`;
  const ogImage = absoluteUrl(item.ogImage || "/og-image.jpg");

  return {
    title: { absolute: item.seoTitle },
    description: item.seoDescription,
    keywords: item.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: item.seoTitle,
      description: item.seoDescription,
      url,
      locale: "ru_RU",
      siteName: "Central ADV",
      section: item.category,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.seoTitle,
      description: item.seoDescription,
      images: [ogImage],
    },
  };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="mb-5 text-2xl leading-[1.1] text-balance sm:text-3xl"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function CasePage({ params }: PageProps) {
  const { slug } = await params;
  const loaded = await tryLoad(`case ${slug}`, () => getCase(slug));
  if (!loaded.ok) {
    return (
      <section className="pt-28 pb-14 sm:pt-36 lg:pb-24">
        <div className="container xl:max-w-[1440px]!">
          <div className="mx-auto max-w-5xl">
            <ContentUnavailable what="кейс" />
          </div>
        </div>
      </section>
    );
  }
  const item = loaded.data;
  if (!item) notFound();

  const url = `${SITE_URL}/cases/${item.slug}`;
  const relatedLoaded = await tryLoad("related cases", () => getRelated(item));
  const related = relatedLoaded.ok ? relatedLoaded.data : [];
  const s = item.sections;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: item.title,
        description: item.seoDescription,
        image: absoluteUrl(item.ogImage || "/og-image.jpg"),
        inLanguage: "ru-RU",
        articleSection: item.category,
        keywords: item.keywords,
        author: { "@type": "Organization", name: "Central ADV" },
        publisher: {
          "@type": "Organization",
          name: "Central ADV",
          url: SITE_URL,
        },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Кейсы", item: `${SITE_URL}/cases` },
          { "@type": "ListItem", position: 3, name: item.title },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: item.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <article className="relative overflow-hidden pt-28 pb-14 sm:pt-36 lg:pb-24">
      <ThemedGridBackdrop />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative container xl:max-w-[1440px]!">
        <div className="mx-auto max-w-5xl">
          <nav aria-label="Хлебные крошки">
            <ol className="font-ui text-muted-foreground flex flex-wrap items-center gap-1.5 text-[12px]">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  Главная
                </Link>
              </li>
              <ChevronRight aria-hidden className="size-3" />
              <li>
                <Link href="/cases" className="hover:text-foreground transition-colors">
                  Кейсы
                </Link>
              </li>
              <ChevronRight aria-hidden className="size-3" />
              <li aria-current="page" className="text-foreground/80 line-clamp-1">
                {item.category}
              </li>
            </ol>
          </nav>

          <header className="mt-8">
            <div className="font-ui flex flex-wrap items-center gap-3 text-[12px]">
              <Link
                href={`/cases?category=${item.categorySlug}`}
                className="border-border hover:bg-accent inline-flex rounded-md border px-3 py-1 transition-colors"
              >
                {item.category}
              </Link>
              <span className="text-muted-foreground inline-flex items-center gap-1.5">
                <Clock aria-hidden className="size-3.5" />
                {item.readingMinutes} мин чтения
              </span>
            </div>
            <h1 className="mt-5 max-w-4xl text-[2rem] leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
              {item.title}
            </h1>
            <p className="font-medeo text-muted-foreground mt-6 max-w-3xl text-base leading-relaxed text-pretty sm:text-lg">
              {item.summary}
            </p>
          </header>

          <section aria-label="Ключевые показатели" className="mt-10">
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {item.kpi.map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-foreground text-background flex flex-col justify-between gap-6 rounded-3xl p-5 sm:p-6"
                >
                  <dt className="font-ui text-background/60 text-[12px] leading-snug">
                    {kpi.label}
                  </dt>
                  <dd className="font-display text-2xl leading-tight text-balance sm:text-3xl">
                    {kpi.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="mt-14 grid gap-3 lg:grid-cols-2">
            <section
              aria-labelledby="client-heading"
              className="bg-accent rounded-3xl p-6 sm:p-8"
            >
              <h2 id="client-heading" className="mb-4 text-xl leading-tight sm:text-2xl">
                Клиент и задача
              </h2>
              <CaseBlocks blocks={s["Клиент и задача"]} />
            </section>
            <section
              aria-labelledby="audience-heading"
              className="border-border rounded-3xl border p-6 sm:p-8"
            >
              <h2 id="audience-heading" className="mb-4 text-xl leading-tight sm:text-2xl">
                Аудитория и гео
              </h2>
              <CaseBlocks blocks={s["Аудитория и гео"]} />
            </section>
          </div>

          <div className="mt-14 flex flex-col gap-14">
            <Section id="strategy-heading" title="Стратегия и форматы">
              <CaseBlocks blocks={s["Стратегия и форматы"]} />
            </Section>

            <Section id="tech-heading" title="Как это работает технически">
              <div className="bg-accent rounded-3xl p-6 sm:p-8">
                <CaseBlocks blocks={s["Как это работает технически"]} bulletStyle="dot" />
              </div>
            </Section>

            <Section id="results-heading" title="Результаты">
              <CaseTable head={item.results.head} rows={item.results.rows} />
              <aside
                aria-labelledby="method-heading"
                className="border-primary/30 bg-primary/5 mt-5 flex gap-4 rounded-2xl border p-5 sm:p-6"
              >
                <Ruler aria-hidden className="text-primary mt-1 size-5 shrink-0" />
                <div>
                  <h3 id="method-heading" className="font-display text-lg leading-tight">
                    Как измеряли
                  </h3>
                  <CaseBlocks blocks={s["Как измеряли"]} className="mt-2" />
                </div>
              </aside>
            </Section>

            <div className="grid gap-3 lg:grid-cols-2">
              <section
                aria-labelledby="conclusions-heading"
                className="border-border rounded-3xl border p-6 sm:p-8"
              >
                <h2 id="conclusions-heading" className="mb-4 text-xl leading-tight sm:text-2xl">
                  Выводы
                </h2>
                <CaseBlocks blocks={s["Выводы"]} bulletStyle="dot" />
              </section>
              <section
                aria-labelledby="takeaways-heading"
                className="bg-accent rounded-3xl p-6 sm:p-8"
              >
                <h2 id="takeaways-heading" className="mb-4 text-xl leading-tight sm:text-2xl">
                  Что можно перенять
                </h2>
                <CaseBlocks blocks={s["Что можно перенять"]} />
              </section>
            </div>

            <Section id="faq-heading" title="Вопросы и ответы">
              <div className="border-border divide-border divide-y rounded-2xl border">
                {item.faq.map((f) => (
                  <details key={f.q} className="group px-5">
                    <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base outline-none marker:hidden focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
                      <span className="font-display text-[17px] leading-snug text-balance">
                        {f.q}
                      </span>
                      <Plus
                        aria-hidden
                        className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45"
                      />
                    </summary>
                    <p className="text-muted-foreground pb-5 text-base leading-relaxed text-pretty">
                      {f.a}
                    </p>
                  </details>
                ))}
              </div>
            </Section>

            <section
              aria-labelledby="cta-heading"
              className="bg-foreground text-background flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-10"
            >
              <h2 id="cta-heading" className="text-2xl leading-[1.1] text-balance sm:text-4xl">
                Хотите такой же результат?
              </h2>
              <p className="text-background/70 max-w-xl text-base leading-relaxed text-pretty">
                Расскажите о задаче, и личный менеджер Central ADV подготовит
                медиаплан и тестовую кампанию под ваш бюджет и KPI.
              </p>
              <Button
                asChild
                size="lg"
                className="btn-squared bg-background text-foreground hover:bg-background/90 mt-2 h-12 px-7"
              >
                <OpenBriefButton>
                  Связаться с нами
                  <ArrowRight aria-hidden className="size-4" />
                </OpenBriefButton>
              </Button>
            </section>

            <section aria-labelledby="related-heading">
              <h2 id="related-heading" className="mb-5 text-2xl leading-[1.1] sm:text-3xl">
                Похожие кейсы
              </h2>
              <ul className="grid gap-3 md:grid-cols-3">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/cases/${r.slug}`}
                      className="group border-border hover:bg-accent focus-visible:ring-ring flex h-full flex-col justify-between gap-6 rounded-3xl border p-5 transition-colors outline-none focus-visible:ring-2"
                    >
                      <div>
                        <p className="font-ui text-muted-foreground text-[12px]">
                          {r.category}
                        </p>
                        <p className="font-display mt-2 text-lg leading-snug text-balance">
                          {r.title}
                        </p>
                      </div>
                      <span className="font-ui text-primary inline-flex items-center gap-2 text-[14px] font-medium">
                        Читать кейс
                        <ArrowRight
                          aria-hidden
                          className="size-4 transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
