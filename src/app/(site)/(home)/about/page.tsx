import type { Metadata } from "next";

import { AboutHero } from "@/components/about/about-hero";
import { AboutTech } from "@/components/about/about-tech";
import { Solutions } from "@/components/blocks/solutions/solutions";

export const metadata: Metadata = {
  title: "О нас — Central ADV",
  description:
    "Эксперты в области Programmatic-рекламы и AdTech-решений. Автоматизированная закупка рекламы, собственные технологии, медиапланирование и аналитика digital-кампаний.",
  alternates: { canonical: "/about" },
  openGraph: { type: "website", locale: "ru_RU", url: "/about", siteName: "Central ADV", title: "О нас — Central ADV" },
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutTech />
      <Solutions />
    </>
  );
}
