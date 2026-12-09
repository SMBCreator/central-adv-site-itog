/**
 * Imports the legacy blog (src/lib/blog/articles.ts, public/blog/*) and cases
 * (src/content/cases.json) into Payload. Safe to run repeatedly: documents are
 * matched by slug and existing ones are left untouched.
 *
 * Run with: pnpm seed:legacy
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import { getPayload, type Payload } from "payload";

import type { Case } from "../payload-types";
import config from "../payload.config";
import { ARTICLES } from "../src/lib/blog/articles";
import type { CaseBlock, CaseStudy } from "../src/lib/cases-shared";
import { markdownToLexical } from "./lib/markdown-to-lexical";

type SectionHeading = NonNullable<Case["sections"]>[number]["heading"];

const root = process.cwd();
const context = { disableRevalidate: true };

const counters = { created: 0, skipped: 0 };

const slugQuery = (slug: string) => ({ slug: { equals: slug } });

async function findArticle(payload: Payload, slug: string) {
  const { docs } = await payload.find({
    collection: "articles",
    where: slugQuery(slug),
    draft: true,
    limit: 1,
    depth: 0,
    context,
  });
  return docs[0];
}

async function findCase(payload: Payload, slug: string) {
  const { docs } = await payload.find({
    collection: "cases",
    where: slugQuery(slug),
    draft: true,
    limit: 1,
    depth: 0,
    context,
  });
  return docs[0];
}

async function ensureMedia(payload: Payload, publicPath: string, alt: string) {
  const filePath = path.join(root, "public", publicPath);
  const filename = path.basename(publicPath);

  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    context,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const created = await payload.create({
    collection: "media",
    data: { alt },
    filePath: filePath,
    context,
  });
  return created.id;
}

async function seedArticles(payload: Payload) {
  for (const article of ARTICLES) {
    if (await findArticle(payload, article.slug)) {
      counters.skipped += 1;
      console.log(`  articles/${article.slug}: already exists, skipped`);
      continue;
    }

    const mediaId = await ensureMedia(payload, article.image, article.imageAlt);

    await payload.create({
      collection: "articles",
      draft: false,
      context,
      data: {
        _status: "published",
        title: article.h1,
        slug: article.slug,
        cardTitle: article.cardTitle,
        category: article.category,
        publishedAt: `${article.publishedAt}T12:00:00.000Z`,
        modifiedAt: `${article.updatedAt}T12:00:00.000Z`,
        readingMinutes: article.readingMinutes,
        image: mediaId,
        summary: article.summary,
        body: markdownToLexical(article.body),
        faq: article.faq.map((item) => ({
          question: item.q,
          answer: item.a,
        })),
        cta: article.cta,
        sources: article.sources.map((source) => ({
          label: source.label,
          href: source.href,
        })),
        meta: {
          title: article.title,
          description: article.description,
          keywords: article.keywords.join(", "),
          image: mediaId,
        },
      },
    });
    counters.created += 1;
    console.log(`  articles/${article.slug}: created`);
  }
}

const rows = (cells: string[]) => cells.map((cell) => ({ cell }));

function toBlock(block: CaseBlock) {
  switch (block.type) {
    case "ul":
      return {
        blockType: "ul" as const,
        items: block.items.map((text) => ({ text })),
      };
    case "table":
      return {
        blockType: "table" as const,
        head: rows(block.head),
        rows: block.rows.map((row) => ({ cells: rows(row) })),
      };
    case "strong":
      return { blockType: "strong" as const, text: block.text };
    default:
      return { blockType: "p" as const, text: block.text };
  }
}

async function seedCases(payload: Payload, cases: CaseStudy[]) {
  for (const item of cases) {
    if (await findCase(payload, item.slug)) {
      counters.skipped += 1;
      console.log(`  cases/${item.slug}: already exists, skipped`);
      continue;
    }

    await payload.create({
      collection: "cases",
      draft: false,
      context,
      data: {
        _status: "published",
        number: item.number,
        slug: item.slug,
        title: item.title,
        category: item.categorySlug as Case["category"],
        readingMinutes: item.readingMinutes,
        summary: item.summary,
        kpi: item.kpi,
        sections: Object.entries(item.sections).map(([heading, blocks]) => ({
          heading: heading as SectionHeading,
          blocks: blocks.map(toBlock),
        })),
        results: {
          head: rows(item.results.head),
          rows: item.results.rows.map((row) => ({ cells: rows(row) })),
        },
        faq: item.faq.map((entry) => ({ question: entry.q, answer: entry.a })),
        meta: {
          title: item.seoTitle,
          description: item.seoDescription,
          keywords: item.keywords,
        },
      },
    });
    counters.created += 1;
    console.log(`  cases/${item.slug}: created`);
  }

  // Second pass: links between cases need every case to exist first.
  for (const item of cases) {
    if (item.related.length === 0) continue;
    const doc = await findCase(payload, item.slug);
    if (!doc || (doc.related?.length ?? 0) > 0) continue;

    const ids: number[] = [];
    for (const slug of item.related) {
      const target = await findCase(payload, slug);
      if (target && target.id !== doc.id) ids.push(target.id);
    }
    if (ids.length === 0) continue;

    await payload.update({
      collection: "cases",
      id: doc.id,
      draft: false,
      context,
      data: { related: ids },
    });
    console.log(`  cases/${item.slug}: related linked (${ids.length})`);
  }
}

async function main() {
  const casesPath = path.join(root, "src/content/cases.json");
  const cases = JSON.parse(readFileSync(casesPath, "utf8")) as CaseStudy[];

  const payload = await getPayload({ config });

  console.log("Articles:");
  await seedArticles(payload);
  console.log("Cases:");
  await seedCases(payload, cases);

  console.log(
    `Done: ${counters.created} created, ${counters.skipped} skipped (already in Payload).`,
  );
}

// `payload run` awaits the import of this file, so the work happens at top level.
try {
  await main();
} catch (error) {
  console.error("Seed failed:", error);
  process.exit(1);
}
