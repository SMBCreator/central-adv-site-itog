"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import { cn } from "@/lib/utils";

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const openSupport = () => {
  window.dispatchEvent(new CustomEvent("support:open"));
};

const ENTRANCE: Record<number, { x: number; y: number; rotateX?: number; rotateY?: number }> = {
  1: { x: -60, y: 60, rotateY: -8 },
  2: { x: 0, y: -50, rotateX: 8 },
  3: { x: -30, y: 50, rotateY: -4 },
  4: { x: 40, y: -30, rotateX: 6 },
  5: { x: 60, y: 30, rotateY: 6 },
};

// Different speeds per card make the grid feel layered; kept small so cards never cross the 20px gap.
const PARALLAX: Record<number, number> = { 1: 0.15, 2: -0.1, 3: 0.12, 4: -0.08, 5: 0.1 };
const ENTRANCE_ORDER: Record<number, number> = { 1: 0, 2: 1, 4: 2, 3: 3, 5: 4 };

type BentoCardProps = {
  index: 1 | 2 | 3 | 4 | 5;
  tone: "dark" | "light";
  className?: string;
  cardClassName?: string;
  children: ReactNode;
};

export const BentoCard = ({ index, tone, className, cardClassName, children }: BentoCardProps) => {
  const reduceMotion = useReducedMotion() ?? false;
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");

  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  const shift = PARALLAX[index] * 10;
  const parallaxY = useTransform(scrollYProgress, [0, 1], [`${-shift}%`, `${shift}%`]);

  const tilt = useTilt(cardRef, finePointer && !reduceMotion);
  const vector = ENTRANCE[index];

  return (
    <motion.div
      ref={wrapRef}
      style={isDesktop && !reduceMotion ? { y: parallaxY } : undefined}
      className={cn("min-w-0", className)}
    >
      <motion.div
        className="h-full"
        initial={reduceMotion ? false : { opacity: 0, ...vector }}
        whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 1.1,
          ease: [0.16, 1, 0.3, 1],
          delay: ENTRANCE_ORDER[index] * 0.11,
        }}
        style={{ transformPerspective: 1200 }}
      >
        <div
          ref={cardRef}
          onPointerMove={tilt.onPointerMove}
          onPointerLeave={tilt.onPointerLeave}
          style={
            {
              "--spot": tone === "dark" ? "rgb(255 255 255 / 0.08)" : "rgb(0 0 0 / 0.035)",
            } as CSSProperties
          }
          className={cn(
            "solutions-spotlight relative h-full overflow-hidden rounded-3xl border shadow-[0_10px_40px_-10px_rgb(0_0_0/0.05)] transition-shadow duration-300 will-change-transform hover:shadow-[0_20px_60px_-10px_rgb(0_0_0/0.12)]",
            tone === "dark"
              ? "border-transparent bg-origin-border bg-[radial-gradient(120%_95%_at_85%_10%,#a9c4ff_0%,#2a5bff_36%,#050505_80%)] text-white"
              : "bg-card text-foreground",
            cardClassName,
          )}
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
};

function useTilt(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const state = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, lift: 0, hovering: false, raf: 0 });

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  useEffect(() => {
    if (!enabled && ref.current) ref.current.style.transform = "";
  }, [enabled, ref]);

  const loop = () => {
    const s = state.current;
    const el = ref.current;
    if (!el) return;
    s.cx += (s.tx - s.cx) * 0.12;
    s.cy += (s.ty - s.cy) * 0.12;
    s.lift += ((s.hovering ? -4 : 0) - s.lift) * 0.12;
    el.style.transform = `perspective(1200px) rotateX(${s.cx.toFixed(2)}deg) rotateY(${s.cy.toFixed(2)}deg) translateY(${s.lift.toFixed(2)}px)`;
    const settled =
      !s.hovering && Math.abs(s.cx) < 0.01 && Math.abs(s.cy) < 0.01 && Math.abs(s.lift) < 0.01;
    if (settled) {
      el.style.transform = "";
      s.raf = 0;
      return;
    }
    s.raf = requestAnimationFrame(loop);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--mx", `${(nx + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(ny + 0.5) * 100}%`);
    if (!enabled) return;
    const s = state.current;
    s.hovering = true;
    s.tx = -ny * 6;
    s.ty = nx * 8;
    if (!s.raf) s.raf = requestAnimationFrame(loop);
  };

  const onPointerLeave = () => {
    if (!enabled) return;
    const s = state.current;
    s.hovering = false;
    s.tx = 0;
    s.ty = 0;
    if (!s.raf) s.raf = requestAnimationFrame(loop);
  };

  return { onPointerMove, onPointerLeave };
}

type MagnetButtonProps = {
  tone: "dark" | "light";
  full?: boolean;
  href?: string;
} & Omit<ComponentProps<"button">, "ref">;

export const MagnetButton = ({
  tone,
  full,
  href,
  className,
  children,
  ...props
}: MagnetButtonProps) => {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left - r.width / 2) / r.width;
    const ny = (e.clientY - r.top - r.height / 2) / r.height;
    el.style.setProperty("--mtx", `${(nx * 12).toFixed(1)}px`);
    el.style.setProperty("--mty", `${(ny * 8).toFixed(1)}px`);
  };
  const onLeave = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--mtx", "0px");
    e.currentTarget.style.setProperty("--mty", "0px");
  };

  const classes = cn(
    "solutions-magnet font-ui relative z-[2] inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4",
    tone === "dark"
      ? "bg-foreground text-background hover:bg-foreground/85"
      : "bg-background text-foreground hover:bg-background/85",
    full && "w-full",
    className,
  );

  if (href) {
    return (
      <a href={href} className={classes} onPointerMove={onMove} onPointerLeave={onLeave}>
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...props}
    >
      {children}
    </button>
  );
};

const numberFormat = new Intl.NumberFormat("ru-RU");

type CountUpProps = {
  value: number;
  duration?: number;
  nextDuration?: number;
  className?: string;
};

export const CountUp = ({ value, duration = 1.6, nextDuration = 0.8, className }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduceMotion = useReducedMotion() ?? false;
  const [display, setDisplay] = useState(0);
  const current = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const controls = animate(current.current, value, {
      duration: started.current ? nextDuration : duration,
      ease: [0.33, 1, 0.68, 1],
      onUpdate: (n) => {
        current.current = n;
        setDisplay(Math.round(n));
      },
    });
    started.current = true;
    return () => controls.stop();
  }, [inView, value, duration, nextDuration, reduceMotion]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {numberFormat.format(display)}
    </span>
  );
};
