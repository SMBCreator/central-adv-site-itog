import { cache } from "react";

import type { Case } from "@payload-types";

import { getPayloadClient } from "./payload";
import {
  CASE_CATEGORIES,
  getCategory,
  type CaseBlock,
  type CaseStudy,
} from "./cases-shared";

export * from "./cases-shared";

const SECTION_HEADINGS = [
  "Клиент и задача",
  "Аудитория и гео",
  "Стратегия и форматы",
  "Как это работает технически",
  "Как измеряли",
  "Выводы",
  "Что можно перенять",
];

type SectionBlock = NonNullable<
  NonNullable<Case["sections"]>[number]["blocks"]
>[number];

function toBlock(block: SectionBlock): CaseBlock {
  switch (block.blockType) {
    case "ul":
      return { type: "ul", items: (block.items ?? []).map((item) => item.text) };
    case "table":
      return {
        type: "table",
        head: (block.head ?? []).map((cell) => cell.cell),
        rows: (block.rows ?? []).map((row) =>
          (row.cells ?? []).map((cell) => cell.cell),
        ),
      };
    case "strong":
      return { type: "strong", text: block.text };
    default:
      return { type: "p", text: block.text };
  }
}

function toCaseStudy(doc: Case): CaseStudy {
  const category = getCategory(doc.category);
  const sections: Record<string, CaseBlock[]> = Object.fromEntries(
    SECTION_HEADINGS.map((heading) => [heading, [] as CaseBlock[]]),
  );
  for (const section of doc.sections ?? []) {
    sections[section.heading] = (section.blocks ?? []).map(toBlock);
  }

  return {
    number: doc.number,
    slug: doc.slug,
    title: doc.title,
    seoTitle: doc.meta?.title || doc.title,
    seoDescription: doc.meta?.description || doc.summary,
    keywords: doc.meta?.keywords ?? "",
    category: category?.name ?? doc.category,
    categorySlug: doc.category,
    readingMinutes: doc.readingMinutes,
    summary: doc.summary,
    kpi: (doc.kpi ?? []).map((item) => ({
      label: item.label,
      value: item.value,
    })),
    sections,
    results: {
      head: (doc.results?.head ?? []).map((cell) => cell.cell),
      rows: (doc.results?.rows ?? []).map((row) =>
        (row.cells ?? []).map((cell) => cell.cell),
      ),
    },
    ogImage:
      doc.meta?.image && typeof doc.meta.image === "object"
        ? (doc.meta.image.url ?? undefined)
        : undefined,
    faq: (doc.faq ?? []).map((item) => ({
      q: item.question,
      a: item.answer,
    })),
    related: (doc.related ?? [])
      .map((item) => (typeof item === "object" ? item.slug : undefined))
      .filter((slug): slug is string => Boolean(slug)),
  };
}

const PUBLISHED = { _status: { equals: "published" } } as const;

/** Every published case ordered by number. Throws when Payload or the database is unavailable. */
export const getCases = cache(async (): Promise<CaseStudy[]> => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "cases",
    where: PUBLISHED,
    sort: "number",
    pagination: false,
    depth: 1,
  });
  return docs.map(toCaseStudy);
});

export const getCase = cache(
  async (slug: string): Promise<CaseStudy | undefined> => {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: "cases",
      where: { and: [PUBLISHED, { slug: { equals: slug } }] },
      limit: 1,
      depth: 1,
    });
    return docs[0] ? toCaseStudy(docs[0]) : undefined;
  },
);

export async function countByCategory(slug: string): Promise<number> {
  const cases = await getCases();
  return cases.filter((item) => item.categorySlug === slug).length;
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const cases = await getCases();
  return Object.fromEntries(
    CASE_CATEGORIES.map((category) => [
      category.slug,
      cases.filter((item) => item.categorySlug === category.slug).length,
    ]),
  );
}

export async function getRelated(item: CaseStudy): Promise<CaseStudy[]> {
  const cases = await getCases();
  const bySlug = new Map(cases.map((other) => [other.slug, other]));
  const picked = item.related
    .map((slug) => bySlug.get(slug))
    .filter((found): found is CaseStudy => Boolean(found) && found!.slug !== item.slug);
  if (picked.length >= 3) return picked.slice(0, 3);
  const fill = cases.filter(
    (other) =>
      other.slug !== item.slug &&
      !picked.some((p) => p.slug === other.slug) &&
      other.categorySlug === item.categorySlug,
  );
  const rest = cases.filter(
    (other) =>
      other.slug !== item.slug &&
      !picked.some((p) => p.slug === other.slug) &&
      !fill.includes(other),
  );
  return [...picked, ...fill, ...rest].slice(0, 3);
}
