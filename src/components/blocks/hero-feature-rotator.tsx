"use client";

import { useEffect, useState } from "react";

import { SpecialText } from "@/components/special-text";

interface HeroFeatureRotatorProps {
  items: string[];
  interval?: number;
}

export function HeroFeatureRotator({
  items,
  interval = 3500,
}: HeroFeatureRotatorProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      interval,
    );
    return () => window.clearInterval(id);
  }, [items.length, interval]);

  return (
    <p className="text-muted-foreground flex h-7 items-center justify-center text-base">
      <span className="sr-only">{items.join(", ")}</span>
      <span aria-hidden="true">
        <SpecialText key={index} speed={22} className="h-7 leading-7">
          {items[index]}
        </SpecialText>
      </span>
    </p>
  );
}
