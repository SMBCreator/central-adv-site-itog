"use client";

import { usePathname } from "next/navigation";

import { Navbar } from "@/components/blocks/navbar";
import { SupportWidget } from "@/components/support/support-widget";

/** Routes that render their own header and support widget in a nested layout. */
const SELF_CHROMED_ROUTES = ["/", "/blog", "/cases", "/about", "/contact", "/tools", "/privacy"];

export function SiteChrome({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const selfChromed = SELF_CHROMED_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  if (selfChromed) return <>{children}</>;

  return (
    <>
      <Navbar />
      <main>{children}</main>
      {footer}
      <SupportWidget />
    </>
  );
}
