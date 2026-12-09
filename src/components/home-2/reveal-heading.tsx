"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "motion/react";

import { TextReveal } from "@/components/arc/text-reveal/text-reveal";
import { cn } from "@/lib/utils";

interface RevealHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  wrapperClassName?: string;
}

export function RevealHeading({
  text,
  as = "h2",
  id,
  className,
  wrapperClassName,
}: RevealHeadingProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const Placeholder = as;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={wrapperClassName}>
      {seen && !reduceMotion ? (
        <TextReveal
          text={text}
          as={as}
          id={id}
          className={cn("max-w-none! text-inherit!", className)}
        />
      ) : (
        <Placeholder id={id} className={cn(!reduceMotion && "opacity-0", className)}>
          {text}
        </Placeholder>
      )}
    </div>
  );
}
