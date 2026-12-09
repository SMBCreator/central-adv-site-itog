"use client";

import { motion, useAnimationControls, useReducedMotion } from "motion/react";

const SOFT = "drop-shadow(0 18px 28px rgba(23,23,23,0.18))";
const GLOW = "drop-shadow(0 0 22px rgba(23,23,23,0.55))";

export function HeroMark() {
  const controls = useAnimationControls();
  const reduceMotion = useReducedMotion();

  const pulse = () => {
    if (reduceMotion) return;
    controls.start({
      filter: [SOFT, GLOW, SOFT],
      scale: [1, 0.97, 1],
      transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1], times: [0, 0.25, 1] },
    });
  };

  return (
    <div className="relative flex aspect-square w-full max-w-[280px] md:max-w-[380px] xl:max-w-[420px] items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,#ffffff_0%,#ffffff_45%,rgba(255,255,255,0)_70%)]"
      />
      <button
        type="button"
        onPointerEnter={(e) => e.pointerType === "mouse" && pulse()}
        onClick={pulse}
        aria-label="Central Advertising"
        className="focus-visible:ring-ring/50 relative rounded-2xl p-4 outline-none focus-visible:ring-2"
      >
        <motion.svg
          animate={controls}
          initial={{ filter: SOFT }}
          viewBox="0 0 514 387"
          className="h-auto w-[180px] text-foreground md:w-[220px] lg:w-[150px] xl:w-[220px]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M196.627 295.19L316.092 295.671L255.998 385.03L196.627 295.19Z" />
          <path d="M381.91 197.803L321.816 287.161L190.972 286.633L131.601 196.793L381.91 197.803Z" />
          <path d="M447.727 99.9342L387.633 189.292L125.946 188.237L66.5751 98.3965L447.727 99.9342Z" />
          <path d="M453.451 91.4238L60.9206 89.8402L1.54923 0L513.545 2.06552L453.451 91.4238Z" />
        </motion.svg>
      </button>
    </div>
  );
}
