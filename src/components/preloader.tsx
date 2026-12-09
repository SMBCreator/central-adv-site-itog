"use client";

import { useEffect, useId, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "@/components/wordmark-letters";

const STAGGER_S = 0.06;
const DURATION_S = 1.2;
const DELAY_S = 0;
const HOLD_MS = 350;

const REVEAL_MS = (DELAY_S + (WORDMARK_LETTERS.length - 1) * STAGGER_S + DURATION_S) * 1000;

export function Preloader() {
  const reduceMotion = useReducedMotion();
  const uid = useId();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), reduceMotion ? 300 : REVEAL_MS + HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    if (!visible) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Загрузка Central ADV"
          className="bg-background fixed inset-0 z-[100] flex items-center justify-center"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          <svg
            viewBox={WORDMARK_VIEWBOX}
            className="w-[min(78vw,320px)] md:w-[360px]"
            aria-hidden="true"
          >
            <defs>
              {WORDMARK_LETTERS.map((_, i) => (
                <clipPath key={i} id={`${uid}-letter-${i}`}>
                  <rect
                    x="-1"
                    width="203"
                    height="28"
                    className="preloader-letter"
                    style={{ animationDelay: `${DELAY_S + i * STAGGER_S}s` }}
                  />
                </clipPath>
              ))}
            </defs>
            <g className="fill-foreground/10">
              {WORDMARK_LETTERS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <g className="fill-foreground">
              {WORDMARK_LETTERS.map((d, i) => (
                <path key={i} d={d} clipPath={`url(#${uid}-letter-${i})`} />
              ))}
            </g>
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
