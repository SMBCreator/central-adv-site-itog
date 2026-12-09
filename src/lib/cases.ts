import casesJson from "@/content/cases.json";

export type CaseBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "strong"; text: string };

export type CaseStudy = {
  number: number;
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string;
  category: string;
  categorySlug: string;
  readingMinutes: number;
  summary: string;
  kpi: { label: string; value: string }[];
  sections: Record<string, CaseBlock[]>;
  results: { head: string[]; rows: string[][] };
  faq: { q: string; a: string }[];
  related: string[];
};

export const CASES = casesJson as CaseStudy[];

export type CaseCategory = {
  slug: string;
  name: string;
  short: string;
  bg: string;
  fg: string;
  darkBg: string;
  darkFg: string;
};

export const CASE_CATEGORIES: CaseCategory[] = [
  { slug: "ecommerce-fmcg", name: "E-commerce и FMCG", short: "E-commerce и FMCG", bg: "#C7D7FF", fg: "#1E3A8A", darkBg: "#1B2E6B", darkFg: "#D6E2FF" },
  { slug: "pharma", name: "Фарма и медицина", short: "Фарма и медицина", bg: "#DCE6FF", fg: "#1E3A8A", darkBg: "#14245A", darkFg: "#D6E2FF" },
  { slug: "auto", name: "Авто", short: "Авто", bg: "#B3C8FF", fg: "#1B2F7A", darkBg: "#22398A", darkFg: "#E4ECFF" },
  { slug: "realty", name: "Недвижимость", short: "Недвижимость", bg: "#E8EEFF", fg: "#2A4BB0", darkBg: "#0F1B45", darkFg: "#D6E2FF" },
  { slug: "retail", name: "Ритейл и торговые центры", short: "Ритейл и ТЦ", bg: "#A9BFFF", fg: "#14296B", darkBg: "#2A45A0", darkFg: "#E4ECFF" },
  { slug: "b2b", name: "B2B и услуги", short: "B2B и услуги", bg: "#D3DEFB", fg: "#1E3A8A", darkBg: "#182B66", darkFg: "#D6E2FF" },
];

export const getCategory = (slug: string) =>
  CASE_CATEGORIES.find((category) => category.slug === slug);

export const getCase = (slug: string) => CASES.find((item) => item.slug === slug);

export const countByCategory = (slug: string) =>
  CASES.filter((item) => item.categorySlug === slug).length;

export function getRelated(item: CaseStudy): CaseStudy[] {
  const picked = item.related
    .map((slug) => getCase(slug))
    .filter((found): found is CaseStudy => Boolean(found) && found!.slug !== item.slug);
  if (picked.length >= 3) return picked.slice(0, 3);
  const fill = CASES.filter(
    (other) =>
      other.slug !== item.slug &&
      !picked.some((p) => p.slug === other.slug) &&
      other.categorySlug === item.categorySlug,
  );
  const rest = CASES.filter(
    (other) =>
      other.slug !== item.slug &&
      !picked.some((p) => p.slug === other.slug) &&
      !fill.includes(other),
  );
  return [...picked, ...fill, ...rest].slice(0, 3);
}
