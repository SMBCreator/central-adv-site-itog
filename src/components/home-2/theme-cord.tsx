"use client";

import { useEffect, useState } from "react";

import { useTheme } from "next-themes";
import { PullCord } from "pullcord";
import "pullcord/pullcord.css";

export function ThemeCord() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const isLight = resolvedTheme !== "dark";

  return (
    <PullCord
      pulled={isLight}
      onPull={() => setTheme(isLight ? "dark" : "light")}
      ariaLabel={isLight ? "Включить тёмную тему" : "Включить светлую тему"}
      className="theme-cord"
    />
  );
}
