"use client";

import { useState, type CSSProperties } from "react";

import Link from "next/link";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export interface TiltCard {
  id: string;
  title: string;
  href: string;
  caption: string;
  bg: string;
  fg: string;
  darkBg: string;
  darkFg: string;
}

const CARD_WIDTH = 260;
const CARD_HEIGHT = 400;
const CARD_OFFSET = 164;
const HOVER_SPREAD = 80;
const TILT_ANGLE = 18;
const POP_HEIGHT = 90;

const HOVER_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
  bounce: 0,
};

export default function PopTiltCards({ cards }: { cards: TiltCard[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const containerWidth =
    CARD_WIDTH + (cards.length - 1) * CARD_OFFSET + HOVER_SPREAD;
  const containerHeight = CARD_HEIGHT + POP_HEIGHT + 40;

  return (
    <div
      className="mx-auto flex w-full min-w-0 justify-center [container-type:inline-size]"
      style={{ maxWidth: containerWidth }}
    >
      <div
        className="relative flex w-full justify-center"
        style={{
          height: `calc(${containerHeight}px * min(1, 100cqi / ${containerWidth}px))`,
        }}
      >
        <div
          className="relative flex shrink-0 select-none items-end justify-center [perspective:1200px] [transform-origin:top_center]"
          style={{
            width: `${containerWidth}px`,
            height: `${containerHeight}px`,
            transform: `scale(min(1, calc(100cqi / ${containerWidth}px)))`,
          }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <div
            className="relative bottom-5"
            style={{ width: `${containerWidth}px`, height: `${CARD_HEIGHT}px` }}
          >
            {cards.map((card, index) => {
              let targetX = index * CARD_OFFSET;
              let targetY = 0;
              let targetRotate = 0;
              let targetScale = 1;
              let zIndex = index + 1;

              if (hoveredIndex !== null) {
                if (index < hoveredIndex) {
                  targetRotate = TILT_ANGLE;
                } else if (index === hoveredIndex) {
                  targetY = -POP_HEIGHT;
                  targetScale = 1.02;
                  zIndex = 50;
                } else {
                  targetRotate = -TILT_ANGLE;
                  targetX = index * CARD_OFFSET + HOVER_SPREAD;
                }
              }

              const isHovered = hoveredIndex === index;
              const style = {
                "--card-bg": card.bg,
                "--card-fg": card.fg,
                "--card-bg-dark": card.darkBg,
                "--card-fg-dark": card.darkFg,
                width: `${CARD_WIDTH}px`,
                height: `${CARD_HEIGHT}px`,
              } as CSSProperties;

              return (
                <Link
                  key={card.id}
                  href={card.href}
                  aria-label={`${card.title}: ${card.caption}`}
                  className="absolute top-0 left-0 rounded-xl outline-none"
                  style={{
                    width: `${CARD_WIDTH}px`,
                    height: `${CARD_HEIGHT}px`,
                    transform: `translateX(${index * CARD_OFFSET}px)`,
                    zIndex,
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                >
                  <motion.div
                    className="border-foreground/10 absolute top-0 left-0 flex flex-col items-start justify-between overflow-hidden rounded-xl border bg-(--card-bg) p-5 text-(--card-fg) will-change-transform [transform-origin:50%_90%] dark:border-white/10 dark:bg-(--card-bg-dark) dark:text-(--card-fg-dark)"
                    style={{
                      ...style,
                      boxShadow: isHovered
                        ? "0 10px 24px -10px rgba(0, 0, 0, 0.25)"
                        : "none",
                    }}
                    animate={{
                      x: targetX - index * CARD_OFFSET,
                      y: targetY,
                      rotate: targetRotate,
                      scale: targetScale,
                    }}
                    transition={HOVER_SPRING}
                  >
                    <span className="font-display inline-block text-[28px] leading-none font-semibold tracking-tight whitespace-nowrap [text-orientation:mixed] [writing-mode:vertical-rl]">
                      {card.title}
                    </span>
                    <span className="font-ui flex items-center gap-2 text-[13px]">
                      {card.caption}
                      <ArrowUpRight aria-hidden className="size-5 shrink-0" />
                    </span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
