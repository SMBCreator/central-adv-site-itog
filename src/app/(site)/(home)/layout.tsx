import type { Metadata } from "next";

import { Footer } from "@/components/blocks/footer";
import { Navbar } from "@/components/blocks/navbar";
import { ThemeCord } from "@/components/home-2/theme-cord";
import { SupportWidget } from "@/components/support/support-widget";

export const metadata: Metadata = {
  title: { absolute: "Central ADV — Programmatic-реклама и AdTech-решения" },
  description:
    "Эксперты в области Programmatic-рекламы и AdTech-решений. Технологии, экспертиза и персональный подход для достижения ваших целей в digital-маркетинге.",
  alternates: { canonical: "/" },
};

export default function HomeTwoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="home-2 min-h-svh">
      <Navbar brand="v2" />
      <ThemeCord />
      <main>{children}</main>
      <Footer />
      <SupportWidget />
    </div>
  );
}
