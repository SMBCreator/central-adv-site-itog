"use client";

import { useTheme } from "next-themes";

import { HeroGridBackdrop } from "@/components/blocks/hero-grid-backdrop";

const GRID_COLORS = {
  light: {
    line: "rgba(10, 10, 10, 0.055)",
    hoverFill: "rgba(10, 10, 10, 0.03)",
    hoverStroke: "rgba(10, 10, 10, 0.14)",
  },
  dark: {
    line: "rgba(242, 242, 240, 0.06)",
    hoverFill: "rgba(242, 242, 240, 0.035)",
    hoverStroke: "rgba(242, 242, 240, 0.16)",
  },
};

export function ThemedGridBackdrop() {
  const { resolvedTheme } = useTheme();

  return (
    <HeroGridBackdrop
      colors={resolvedTheme === "dark" ? GRID_COLORS.dark : GRID_COLORS.light}
    />
  );
}
