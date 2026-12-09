import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const source = readFileSync(new URL("./cases-source.md", import.meta.url), "utf8");

const CATEGORY_SLUGS = {
  "B2B и услуги": "b2b",
  "E-commerce и FMCG": "ecommerce-fmcg",
  "Авто": "auto",
  "Недвижимость": "realty",
  "Ритейл и торговые центры": "retail",
  "Фарма и медицина": "pharma",
};

const clean = (s) => s.replace(/`/g, "").replace(/\*\*/g, "").trim();

function parseBlocks(body) {
  const lines = body.split("\n");
  const blocks = [];
  let para = [];
  let list = null;
  let table = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", text: clean(para.join(" ")) });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: "ul", items: list });
    list = null;
  };
  const flushTable = () => {
    if (table) {
      const [head, ...rows] = table;
      blocks.push({ type: "table", head, rows });
    }
    table = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("|")) {
      flushPara();
      flushList();
      if (/^\|[\s|:-]+\|?$/.test(line) && line.includes("---")) continue;
      const cells = line.replace(/^\|/, "").replace(/\|$/, "").split("|").map(clean);
      (table ??= []).push(cells);
      continue;
    }
    flushTable();
    if (line.startsWith("- ")) {
      flushPara();
      (list ??= []).push(clean(line.slice(2)));
      continue;
    }
    flushList();
    if (!line) {
      flushPara();
      continue;
    }
    if (/^\*\*.+\*\*$/.test(line)) {
      flushPara();
      blocks.push({ type: "strong", text: clean(line) });
      continue;
    }
    para.push(line);
  }
  flushPara();
  flushList();
  flushTable();
  return blocks;
}

const chunks = source.split(/^## Кейс \d+\. /m).slice(1);
const cases = chunks.map((chunk, index) => {
  const [headingLine, ...rest] = chunk.split("\n");
  const text = rest.join("\n").replace(/\n---\s*$/m, "");
  const parts = text.split(/^### /m);
  const intro = parts.shift();

  const seoBlocks = parseBlocks(intro);
  const seoTable = seoBlocks.find((b) => b.type === "table");
  const seo = Object.fromEntries(seoTable.rows.map(([k, v]) => [k, v]));

  const sections = {};
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const name = part.slice(0, nl).trim();
    sections[name] = part.slice(nl + 1);
  }

  const slug = seo["URL"].replace(/\/$/, "").split("/").pop();
  const category = seo["Категория"];

  const short = parseBlocks(sections["Коротко"]);
  const kpiTable = short.find((b) => b.type === "table");
  const summary = short.filter((b) => b.type === "p").map((b) => b.text).join(" ");

  const results = parseBlocks(sections["Результаты"]).find((b) => b.type === "table");

  const faqBlocks = parseBlocks(sections["Вопросы и ответы"]);
  const faq = [];
  for (let i = 0; i < faqBlocks.length; i++) {
    if (faqBlocks[i].type === "strong" && faqBlocks[i + 1]?.type === "p") {
      faq.push({ q: faqBlocks[i].text, a: faqBlocks[i + 1].text });
    }
  }

  const related = [...sections["Похожие кейсы"].matchAll(/\(\/cases\/([^/)]+)\/\)/g)].map(
    (m) => m[1],
  );

  const wordCount = text.split(/\s+/).length;

  return {
    number: index + 1,
    slug,
    title: clean(seo["H1"]),
    seoTitle: seo["Title"],
    seoDescription: seo["Meta description"],
    keywords: seo["Ключевые слова"],
    category,
    categorySlug: CATEGORY_SLUGS[category],
    readingMinutes: Math.max(3, Math.round(wordCount / 170)),
    summary,
    kpi: kpiTable.rows.map(([label, value]) => ({ label, value })),
    sections: Object.fromEntries(
      ["Клиент и задача", "Аудитория и гео", "Стратегия и форматы", "Как это работает технически", "Как измеряли", "Выводы", "Что можно перенять"].map(
        (name) => [name, parseBlocks(sections[name])],
      ),
    ),
    results: { head: results.head, rows: results.rows },
    faq,
    related,
  };
});

mkdirSync(new URL("../src/content", import.meta.url), { recursive: true });
writeFileSync(new URL("../src/content/cases.json", import.meta.url), JSON.stringify(cases, null, 2));
console.log(cases.length, "cases;", cases.filter((c) => !c.categorySlug).length, "without category;", cases.filter((c) => c.faq.length === 0).length, "without faq;", cases.filter((c) => c.related.length !== 3).length, "bad related");
