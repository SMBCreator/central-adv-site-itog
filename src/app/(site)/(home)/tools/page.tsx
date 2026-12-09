import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { SITE_URL } from "@/lib/blog/shared";
import { ALL_TOOL_CARDS } from "@/lib/tools/registry";

const TITLE = "Инструменты для маркетологов — Central ADV";
const DESCRIPTION =
  "Бесплатные инструменты для маркетологов: калькуляторы ROI, ДРР, CPC, юнит-экономики, A/B-тестов, генератор UTM-меток и каталог ККТУ для маркировки рекламы.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/tools` },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/tools`,
    locale: "ru_RU",
    siteName: "Central ADV",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function ToolsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Инструменты для маркетологов",
    itemListElement: ALL_TOOL_CARDS.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.cardTitle,
      url: `${SITE_URL}/tools/${t.slug}`,
    })),
  };

  return (
    <section
      aria-labelledby="tools-title"
      className="relative overflow-hidden pt-28 pb-14 sm:pt-36 lg:pb-24"
    >
      <ThemedGridBackdrop />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="relative container xl:max-w-[1440px]!">
        <header className="mb-10 max-w-2xl sm:mb-14">
          <p className="font-ui text-muted-foreground text-[13px]">Полезное</p>
          <h1 id="tools-title" className="mt-4 text-4xl leading-[1.02] text-balance sm:text-6xl">
            Инструменты для маркетологов
          </h1>
          <p className="font-medeo text-muted-foreground mt-5 max-w-md text-[15px] leading-relaxed text-pretty sm:text-base">
            Калькуляторы и справочники, которые мы используем в работе. Бесплатно, без регистрации.
          </p>
        </header>

        <ul className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ALL_TOOL_CARDS.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className="border-border bg-card hover:bg-accent focus-visible:ring-ring group flex h-full flex-col gap-6 rounded-3xl border p-6 outline-none transition-colors duration-300 focus-visible:ring-2 sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#2a5bff] text-white">
                    <tool.icon aria-hidden className="size-6" />
                  </span>
                  <ArrowUpRight aria-hidden className="text-muted-foreground size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="flex flex-col gap-3">
                  <span className="font-ui text-muted-foreground text-[13px]">{tool.tag}</span>
                  <h2 className="font-display text-2xl leading-tight text-balance">{tool.cardTitle}</h2>
                  <p className="text-muted-foreground text-[15px] leading-relaxed text-pretty">{tool.cardDescription}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
