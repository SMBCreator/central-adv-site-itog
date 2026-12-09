"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const MAX_GAZE = 6;
const EASE = 0.14;

/**
 * Black blob with two leaning capsule eyes, inspired by the MIT-licensed
 * bloub avatar (github.com/jeremy-prt/bloub). The body stays still; life
 * comes from the gaze following the cursor and occasional blinking.
 */
export function SupportMascot({
  className,
  lookAt,
  still = false,
}: {
  className?: string;
  lookAt?: { x: number; y: number } | null;
  /** Skip gaze tracking and blinking, e.g. for small repeated chat avatars. */
  still?: boolean;
}) {
  const rootRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const lidsRef = useRef<SVGGElement>(null);
  const lookAtRef = useRef(lookAt);
  lookAtRef.current = lookAt;
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    wakeRef.current();
  }, [lookAt]);

  useEffect(() => {
    const root = rootRef.current;
    const eyes = eyesRef.current;
    const lids = lidsRef.current;
    if (!root || !eyes || !lids || still) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      wake();
    };

    const tick = () => {
      const rect = root.getBoundingClientRect();
      const target = lookAtRef.current ?? pointer;
      const dx = target.x - (rect.left + rect.width / 2);
      const dy = target.y - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 260) * MAX_GAZE;
      const tx = (dx / dist) * reach;
      const ty = (dy / dist) * reach;

      const settled =
        Math.abs(tx - current.x) < 0.005 && Math.abs(ty - current.y) < 0.005;
      current.x += (tx - current.x) * EASE;
      current.y += (ty - current.y) * EASE;
      eyes.setAttribute(
        "transform",
        `translate(${current.x.toFixed(2)} ${current.y.toFixed(2)})`,
      );
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    let blinkTimer = 0;
    const blink = () => {
      lids.animate(
        [
          { transform: "scaleY(1)" },
          { transform: "scaleY(0.08)" },
          { transform: "scaleY(1)" },
        ],
        { duration: 180, easing: "ease-in-out" },
      );
      blinkTimer = window.setTimeout(blink, 2600 + Math.random() * 3200);
    };

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
      frame = requestAnimationFrame(tick);
      blinkTimer = window.setTimeout(blink, 1800);
    }

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      cancelAnimationFrame(frame);
      clearTimeout(blinkTimer);
    };
  }, [still]);

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn("block overflow-visible", className)}
    >
      <circle cx="50" cy="50" r="48" className="fill-foreground" />
      <g ref={eyesRef}>
        <g
          ref={lidsRef}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <rect
            x="33"
            y="34"
            width="9"
            height="24"
            rx="4.5"
            transform="rotate(-26 37.5 46)"
            className="fill-background"
          />
          <rect
            x="56"
            y="34"
            width="9"
            height="24"
            rx="4.5"
            transform="rotate(-26 60.5 46)"
            className="fill-background"
          />
        </g>
      </g>
    </svg>
  );
}
