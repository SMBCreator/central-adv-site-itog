"use client";

import type { ReactNode } from "react";

import { HeroGridBackdrop } from "@/components/blocks/hero-grid-backdrop";
import { HeroGradient } from "@/components/home-2/hero";

const GRID_DARK = {
  line: "rgba(242, 242, 240, 0.06)",
  hoverFill: "rgba(242, 242, 240, 0.035)",
  hoverStroke: "rgba(242, 242, 240, 0.16)",
};

export function MediaKitHero({ children }: { children: ReactNode }) {
  return (
    <section className="mk-slide relative overflow-hidden">
      <HeroGridBackdrop colors={GRID_DARK} />
      <div className="relative container pt-28 pb-10 lg:pt-32 xl:max-w-[1440px]!">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[#2a5bff] px-6 py-12 text-white sm:px-10 sm:py-16 lg:p-16">
          <HeroGradient />
          <div className="relative">{children}</div>
        </div>
      </div>
    </section>
  );
}
