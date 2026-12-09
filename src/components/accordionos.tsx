"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import Image from "next/image";

import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  title: string;
  badge?: string;
  claim: ReactNode;
  image?: string;
  alt?: string;
  visual?: ReactNode;
}

export interface AccordionOSProps {
  items: AccordionItem[];
  defaultActiveIndex?: number | null;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  className?: string;
  label?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function AccordionOS({
  items,
  defaultActiveIndex = 0,
  autoPlay = true,
  autoPlayInterval = 5000,
  className,
  label = "Форматы рекламы",
}: AccordionOSProps) {
  const baseId = useId();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(
    defaultActiveIndex,
  );
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);

  const total = items.length;

  const toggle = useCallback(
    (index: number) => setActiveIndex((prev) => (prev === index ? null : index)),
    [],
  );
  const next = useCallback(
    () => setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % total)),
    [total],
  );
  const prev = useCallback(
    () =>
      setActiveIndex((current) =>
        current === null ? 0 : (current - 1 + total) % total,
      ),
    [total],
  );

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoPlay || reduceMotion || paused || !inView || total <= 1) return;
    const timer = setInterval(next, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, inView, next, paused, reduceMotion, total]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "Escape") {
      setActiveIndex(null);
    }
  };

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 340, damping: 28, mass: 0.8 };
  const fade = { duration: reduceMotion ? 0 : 0.45, ease: EASE };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "bg-muted relative flex flex-col overflow-hidden rounded-[24px] p-3 xl:aspect-[16/9] xl:flex-row xl:rounded-[36px] xl:bg-[#02040d] xl:p-5",
        className,
      )}
    >
      <div className="relative z-10 flex w-full flex-col items-start xl:w-[270px] xl:shrink-0">
        <div className="flex w-full flex-col items-start gap-2.5">
          {items.map((item, index) => {
            const isOpen = activeIndex === index;
            const panelId = `${baseId}-panel-${index}`;
            return (
              <motion.div
                key={item.id}
                layout
                transition={spring}
                className={cn(
                  "bg-card/85 rounded-[22px] border border-black/5 px-[18px] shadow-sm xl:border-white/70 xl:shadow-none py-[13px] backdrop-blur-xl transition-colors",
                  isOpen
                    ? "bg-card/90 w-full xl:w-[270px]"
                    : "hover:bg-card/95 w-full xl:w-fit",
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                  className="focus-visible:ring-ring/60 flex w-full items-center gap-3 rounded-lg text-left outline-none focus-visible:ring-2"
                >
                  <span
                    className={cn(
                      "flex size-[22px] shrink-0 items-center justify-center rounded-full border transition-colors",
                      isOpen
                        ? "bg-foreground text-background border-foreground"
                        : "bg-card border-foreground/25",
                    )}
                  >
                    <Plus
                      aria-hidden
                      className={cn(
                        "size-3.5 transition-transform duration-300",
                        isOpen && "rotate-[135deg]",
                      )}
                    />
                  </span>
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap">
                      {item.title}
                    </span>
                    {isOpen && item.badge && (
                      <span className="font-ui text-muted-foreground text-[11px]">
                        {item.badge}
                      </span>
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      key="claim"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="text-muted-foreground flex flex-col gap-2 pt-3 text-[13px] leading-relaxed">
                        {item.claim}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 flex h-10 items-center xl:mt-auto">
          <AnimatePresence>
            {activeIndex !== null && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className="bg-card/70 flex items-center gap-2 rounded-full border border-black/5 p-1 backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Предыдущий формат"
                  className="bg-card hover:bg-accent focus-visible:ring-ring/60 flex size-[26px] items-center justify-center rounded-full border border-black/5 outline-none focus-visible:ring-2"
                >
                  <ChevronUp aria-hidden className="size-3.5" />
                </button>
                <span
                  className="font-ui flex items-center gap-1 text-[11px] tabular-nums"
                  aria-live="polite"
                >
                  {String(activeIndex + 1).padStart(2, "0")}
                  <span className="opacity-40">/</span>
                  {String(total).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Следующий формат"
                  className="bg-card hover:bg-accent focus-visible:ring-ring/60 flex size-[26px] items-center justify-center rounded-full border border-black/5 outline-none focus-visible:ring-2"
                >
                  <ChevronDown aria-hidden className="size-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pointer-events-none relative z-0 order-first mb-3 aspect-[4/3] overflow-hidden rounded-2xl bg-[#02040d] xl:absolute xl:inset-0 xl:order-none xl:mb-0 xl:aspect-auto xl:rounded-none">
        {items.map((item, index) => {
          const isActive = activeIndex === index;
          return (
            <motion.div
              key={item.id}
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: isActive || reduceMotion ? 1 : 1.05,
              }}
              transition={fade}
              className="absolute inset-0"
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.alt ?? item.title}
                  fill
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  priority={index === 0}
                  className="object-cover object-[94%_center] xl:object-center"
                />
              ) : (
                item.visual
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
