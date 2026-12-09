"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

export function NavThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="hover:bg-accent focus-visible:ring-ring/50 relative grid size-9 shrink-0 place-items-center rounded-full border transition-colors outline-none focus-visible:ring-2"
    >
      <Sun
        aria-hidden
        className={`absolute size-[17px] rotate-0 opacity-100 transition-all duration-500 ${ease} dark:rotate-[120deg] dark:opacity-0`}
        strokeWidth={1.6}
      />
      <Moon
        aria-hidden
        className={`absolute size-[17px] -rotate-[120deg] opacity-0 transition-all duration-500 ${ease} dark:rotate-0 dark:opacity-100`}
        strokeWidth={1.6}
      />
      <span className="sr-only">Переключить тему</span>
    </button>
  );
}
