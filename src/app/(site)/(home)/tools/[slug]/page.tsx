import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AbTestCalculator } from "@/components/tools/ab-test-calculator";
import { AdMetricsCalculator } from "@/components/tools/ad-metrics-calculator";
import { RoiCalculator } from "@/components/tools/roi-calculator";
import { QuickCalcs } from "@/components/tools/quick-calcs";
import { ToolLayout } from "@/components/tools/tool-layout";
import { UnitEconomicsCalculator } from "@/components/tools/unit-economics-calculator";
import { UtmGenerator } from "@/components/tools/utm-generator";
import { SITE_URL } from "@/lib/blog/shared";
import { getTool, TOOLS } from "@/lib/tools/registry";

const WIDGETS: Record<string, () => React.JSX.Element> = {
  "roi-calculator": RoiCalculator,
  "ad-metrics-calculator": AdMetricsCalculator,
  "utm-generator": UtmGenerator,
  "unit-economics-calculator": UnitEconomicsCalculator,
  "ab-test-calculator": AbTestCalculator,
};

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const title = `${tool.metaTitle} | Central ADV`;
  const url = `${SITE_URL}/tools/${tool.slug}`;
  return {
    title: { absolute: title },
    description: tool.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description: tool.metaDescription,
      url,
      locale: "ru_RU",
      siteName: "Central ADV",
    },
    twitter: { card: "summary_large_image", title, description: tool.metaDescription },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  const Widget = WIDGETS[slug];
  if (!tool || !Widget) notFound();

  return (
    <ToolLayout
      slug={tool.slug}
      title={tool.cardTitle}
      h1={tool.h1}
      lead={tool.lead}
      description={tool.metaDescription}
      sections={tool.sections}
      faq={tool.faq}
      related={tool.related}
    >
      <Widget />
      <QuickCalcs slug={tool.slug} />
    </ToolLayout>
  );
}
