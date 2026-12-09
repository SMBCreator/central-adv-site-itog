import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CopyButton } from "@/components/tools/fields";
import { ToolLayout } from "@/components/tools/tool-layout";
import { SITE_URL } from "@/lib/blog/shared";
import { getKktuData } from "@/lib/tools/kktu-data";

export function generateStaticParams() {
  return getKktuData().sections.map((s) => ({ section: s.slug }));
}

function find(slug: string) {
  return getKktuData().sections.find((s) => s.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const s = find(section);
  if (!s) return {};
  const title = `Коды ККТУ: ${s.name} | Central ADV`;
  const description = `Коды ККТУ для маркировки рекламы в разделе «${s.name}»: ${s.items.length} категорий 3-го уровня с названиями и кодами для ЕРИР.`;
  const url = `${SITE_URL}/tools/kktu/${s.slug}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, locale: "ru_RU", siteName: "Central ADV" },
  };
}

export default async function KktuSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const s = find(section);
  if (!s) notFound();

  const byLevel2 = new Map<string, { name: string; items: typeof s.items }>();
  for (const item of s.items) {
    const g = byLevel2.get(item.level2.code) ?? { name: item.level2.name, items: [] };
    g.items.push(item);
    byLevel2.set(item.level2.code, g);
  }

  return (
    <ToolLayout
      slug={`kktu/${s.slug}`}
      title={s.name}
      h1={`Коды ККТУ для раздела «${s.name}»`}
      lead="Коды категорий товаров и услуг для маркировки рекламы. Указывайте код 3-го уровня."
      description={`Коды ККТУ раздела «${s.name}».`}
      related={["kktu", "utm-generator", "roi-calculator"]}
    >
      <div className="flex flex-col gap-6">
        {[...byLevel2.entries()].map(([code, g]) => (
          <section key={code} className="border-border bg-card rounded-3xl border p-5 sm:p-8">
            <h2 className="font-display text-xl leading-tight text-balance sm:text-2xl">
              <span className="font-ui text-muted-foreground mr-2 text-[13px]">{code}</span>
              {g.name}
            </h2>
            <ul className="divide-border mt-4 divide-y">
              {g.items.map((item) => (
                <li key={item.code} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="font-display text-xl tabular-nums text-[#2a5bff]">{item.code}</span>
                    <span className="text-[15px] leading-snug text-pretty">{item.name}</span>
                  </div>
                  <CopyButton text={item.code} label="Код" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ToolLayout>
  );
}
