import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export const HeroAnnouncement = ({ className }: { className?: string }) => {
  return (
    <Link
      href="#how-it-works"
      className={cn(
        "font-ui group/pill bg-background/80 hover:border-foreground/20 focus-visible:ring-ring/50 inline-flex h-8 items-center gap-2.5 rounded-full border py-1 pr-3 pl-1 text-xs shadow-xs backdrop-blur-sm transition-colors outline-none focus-visible:ring-[3px] sm:text-sm",
        className,
      )}
    >
      <span className="bg-foreground text-background rounded-full px-2 py-0.5 text-[0.6875rem] leading-4 font-medium tracking-wide uppercase">
        Новое
      </span>
      <span className="text-foreground/80 group-hover/pill:text-foreground whitespace-nowrap transition-colors">
        Предиктивный скоринг
        <span className="text-muted-foreground max-sm:hidden">
          {" — как это работает"}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="text-muted-foreground group-hover/pill:text-foreground size-3.5 transition-transform duration-200 group-hover/pill:translate-x-0.5"
      />
    </Link>
  );
};
