import type { ReactNode } from "react";

import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SITE_URL } from "@/lib/blog/shared";
import {
  ALL_TOOL_CARDS,
  type ToolFaq,
  type ToolSection,
} from "@/lib/tools/registry";

export interface ToolLayoutProps {
  slug: string;
  title: string;
  h1: string;
  lead: string;
  description: string;
  children: ReactNode;
  sections?: ToolSection[];
  faq?: ToolFaq[];
  related?: string[];
}

export function ToolLayout({
  slug,
  title,
  h1,
  lead,
  description,
  children,
  sections = [],
  faq = [],
  related = [],
}: ToolLayoutProps) {
  const url = `${SITE_URL}/tools/${slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Инструменты", item: `${SITE_URL}/tools` },
        { "@type": "ListItem", position: 3, name: title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: h1,
      description,
      url,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "RUB" },
    },
    ...(faq.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
  ];

  const relatedCards = ALL_TOOL_CARDS.filter((c) => related.includes(c.slug));

  return (
    <>
      <section className="relative overflow-hidden pt-28 pb-10 sm:pt-36">
        <ThemedGridBackdrop />
        {jsonLd.map((item, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}
        <div className="relative container xl:max-w-5xl!">
          <nav aria-label="Хлебные крошки" className="font-ui text-muted-foreground mb-6 text-[13px]">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li><Link href="/" className="hover:text-foreground">Главная</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/tools" className="hover:text-foreground">Инструменты</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-foreground">{title}</li>
            </ol>
          </nav>
          <header className="mb-8 max-w-3xl sm:mb-10">
            <h1 className="text-3xl leading-[1.05] text-balance sm:text-5xl">{h1}</h1>
            <p className="font-medeo text-muted-foreground mt-5 max-w-2xl text-[15px] leading-relaxed text-pretty sm:text-base">
              {lead}
            </p>
          </header>
          <div className="max-w-5xl">{children}</div>
        </div>
      </section>

      {sections.length > 0 ? (
        <section className="pb-10 lg:pb-14">
          <div className="container xl:max-w-5xl!">
            <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
              {sections.map((s) => (
                <article key={s.heading} className="flex flex-col gap-3">
                  <h2 className="font-display text-2xl leading-tight text-balance">{s.heading}</h2>
                  {s.paragraphs?.map((p) => (
                    <p key={p} className="text-muted-foreground text-[15px] leading-relaxed text-pretty">{p}</p>
                  ))}
                  {s.bullets ? (
                    <ul className="text-muted-foreground flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed">
                      {s.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {faq.length > 0 ? (
        <section aria-labelledby="tool-faq" className="pb-10 lg:pb-14">
          <div className="container xl:max-w-5xl!">
            <div className="max-w-3xl">
              <h2 id="tool-faq" className="font-display text-2xl leading-tight sm:text-3xl">Частые вопросы</h2>
              <Accordion type="single" collapsible className="mt-5">
                {faq.map((f, i) => (
                  <AccordionItem key={f.q} value={`q-${i}`}>
                    <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-[15px] leading-relaxed">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
      ) : null}

      {relatedCards.length > 0 ? (
        <section aria-labelledby="tool-related" className="pb-16 lg:pb-24">
          <div className="container xl:max-w-5xl!">
            <h2 id="tool-related" className="font-display text-2xl leading-tight sm:text-3xl">Другие инструменты</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {relatedCards.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/tools/${c.slug}`}
                    className="border-border bg-card hover:bg-accent focus-visible:ring-ring group flex h-full items-center justify-between gap-3 rounded-2xl border p-4 outline-none transition-colors focus-visible:ring-2"
                  >
                    <span className="flex items-center gap-3">
                      <c.icon aria-hidden className="size-5 shrink-0 text-[#2a5bff]" />
                      <span className="text-[15px] leading-snug">{c.cardTitle}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

    </>
  );
}
