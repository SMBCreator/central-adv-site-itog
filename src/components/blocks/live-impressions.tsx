"use client";

import { useEffect, useState } from "react";

import { CountUp } from "@/components/blocks/solutions/bento-primitives";
import { cn } from "@/lib/utils";

const START_MIN = 500_000;
const START_MAX = 540_000;

const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min));

export const LiveImpressions = ({
  className,
  variant = "glass",
}: {
  className?: string;
  variant?: "glass" | "plain";
}) => {
  const plain = variant === "plain";
  const [count, setCount] = useState(START_MIN);

  useEffect(() => {
    setCount(randomInt(START_MIN, START_MAX));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setCount((c) => c + randomInt(12, 64)), 1600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className={cn(
        "font-ui flex items-center gap-2.5 text-[13px]",
        plain
          ? "text-muted-foreground text-sm"
          : "rounded-md border border-white/20 bg-white/10 px-3 py-1 text-white/75 backdrop-blur-md",
        className,
      )}
    >
      <span className="relative flex size-2" aria-hidden="true">
        <span
          className={cn(
            "absolute inline-flex size-full animate-ping rounded-full motion-reduce:animate-none",
            plain ? "bg-foreground/40" : "bg-white/50",
          )}
        />
        <span className={cn("relative inline-flex size-2 rounded-full", plain ? "bg-foreground" : "bg-white")} />
      </span>
      <span>
        Показов сегодня ·{" "}
        <CountUp
          value={count}
          duration={2.4}
          nextDuration={1.2}
          className={cn("font-mono tabular-nums", plain ? "text-foreground" : "text-white")}
        />
      </span>
    </div>
  );
};
