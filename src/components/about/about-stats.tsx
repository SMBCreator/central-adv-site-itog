"use client";

import { useEffect, useRef, useState } from "react";

import NumberFlow from "@number-flow/react";
import { useInView } from "motion/react";

const STATS = [
  { value: 8, suffix: "", label: "лет на рынке" },
  { value: 1, suffix: " млрд+", label: "показов ежемесячно" },
  { value: 98, suffix: "%", label: "положительных отзывов" },
  { value: 11000, suffix: "+", label: "рекламных кампаний" },
];

export function AboutStats() {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const id = window.setTimeout(() => setShown(true), 250);
    return () => window.clearTimeout(id);
  }, [inView]);

  return (
    <dl
      ref={ref}
      className="relative grid w-full grid-cols-2 overflow-hidden rounded-3xl border border-border bg-card/60 text-foreground backdrop-blur-md lg:border-white/20 lg:bg-white/10 lg:text-white"
    >
      <span aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-border lg:bg-white/15" />
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-border lg:bg-white/15" />
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col items-center justify-center gap-2 px-3 py-8 text-center sm:py-12 lg:py-14"
        >
          <dd className="order-1 font-display text-[28px] leading-none whitespace-nowrap sm:text-5xl lg:text-[44px] xl:text-5xl">
            <NumberFlow
              value={shown ? stat.value : 0}
              suffix={stat.suffix}
              format={{ useGrouping: false }}
              transformTiming={{ duration: 1400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
              spinTiming={{ duration: 1400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
              willChange
            />
          </dd>
          <dt className="font-ui order-2 text-[12px] text-muted-foreground sm:text-[13px] lg:text-white/65">{stat.label}</dt>
        </div>
      ))}
    </dl>
  );
}
