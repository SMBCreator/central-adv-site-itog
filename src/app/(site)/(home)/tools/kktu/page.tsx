import type { Metadata } from "next";
import Link from "next/link";

import { ToolLayout } from "@/components/tools/tool-layout";
import { KktuSearch } from "@/components/tools/kktu-search";
import { Notice } from "@/components/tools/fields";
import { SITE_URL } from "@/lib/blog/shared";
import { getKktuData, KKTU_FAQ } from "@/lib/tools/kktu-data";

const TITLE = "Каталог ККТУ: коды категорий для маркировки рекламы | Central ADV";
const DESCRIPTION =
  "Каталог ККТУ: коды категорий товаров и услуг для маркировки рекламы в ЕРИР. Поиск по названию и коду, 30 разделов, 294 категории 3-го уровня.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/tools/kktu` },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/kktu`,
    locale: "ru_RU",
    siteName: "Central ADV",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function KktuPage() {
  const { items, sections, meta } = getKktuData();
  return (
    <ToolLayout
      slug="kktu"
      title="Каталог ККТУ"
      h1="Каталог ККТУ: коды категорий товаров и услуг для маркировки рекламы"
      lead="Найдите код категории для токена ЕРИР по названию товара или услуги. Указывайте код 3-го уровня."
      description={DESCRIPTION}
      faq={KKTU_FAQ}
      related={["utm-generator", "roi-calculator", "ad-metrics-calculator"]}
    >
      <div className="flex flex-col gap-6">
        <Notice>
          Если подходящей категории нет, выбирают «Прочие товары и услуги» (30.15.1) с описанием объекта. Код выбирается под конкретную рекламу. Справочник информационный, ответственность за выбор кода несёт рекламодатель.
        </Notice>
        <KktuSearch items={items} />
        <div>
          <h2 className="font-display mb-4 text-2xl leading-tight">Разделы классификатора</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((s) => (
              <li key={s.code}>
                <Link
                  href={`/tools/kktu/${s.slug}`}
                  className="border-border bg-card hover:bg-accent focus-visible:ring-ring flex h-full items-center justify-between gap-3 rounded-2xl border p-4 outline-none transition-colors focus-visible:ring-2"
                >
                  <span className="text-[15px] leading-snug text-pretty">
                    <span className="font-ui text-muted-foreground mr-2 text-[13px]">{s.code}</span>
                    {s.name}
                  </span>
                  <span className="font-ui text-muted-foreground shrink-0 text-[13px]">{s.items.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted-foreground text-[13px]">
          Версия классификатора: {meta.version}. Обновлено: {meta.updatedAt}.
        </p>
      </div>
    </ToolLayout>
  );
}
