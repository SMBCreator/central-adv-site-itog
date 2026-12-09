"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

/** Routes where visitors may switch between light and dark; everything else stays light. */
const THEMEABLE_ROUTES = ["/", "/blog", "/cases", "/about", "/tools", "/contact"];

export function RouteThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const themeable = THEMEABLE_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      forcedTheme={themeable ? undefined : "light"}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
