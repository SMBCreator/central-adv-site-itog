"use client";

import {
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface CardItem {
  id: string;
  caption: string;
  title: string;
  description: string;
  icon?: ReactNode;
  details?: ReactNode;
  visual: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export interface RollingCardStackProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  cards: CardItem[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  onCardChange?: (index: number, card: CardItem) => void;
}

const MOBILE_QUERY = "(max-width: 767px)";

function subscribeToViewport(callback: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

const DESKTOP = { widths: ["100%", "90%", "80%", "70%"], offsets: [0, 50, 100, 150] };
const MOBILE = { widths: ["100%", "92%", "84%", "76%"], offsets: [0, 42, 84, 126] };

export function RollingCardStack({
  cards,
  autoPlay = false,
  autoPlayInterval = 4000,
  onCardChange,
  className,
  ...props
}: RollingCardStackProps) {
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [detailsIndex, setDetailsIndex] = useState<number | null>(null);

  const total = cards.length;
  const layout = isMobile ? MOBILE : DESKTOP;

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      const next = ((index % total) + total) % total;
      setActiveIndex(next);
      onCardChange?.(next, cards[next]);
    },
    [cards, onCardChange, total],
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      prev();
    }
  };

  useEffect(() => {
    if (!autoPlay || isHovered || total <= 1) return;
    const timer = setInterval(next, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, next, isHovered, total]);

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.75 };

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center overflow-hidden rounded-3xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      role="region"
      aria-roledescription="carousel"
      aria-label="Задачи, которые мы решаем"
      tabIndex={0}
      onKeyDown={onKeyDown}
      {...props}
    >
      <div
        className="relative h-[690px] w-full max-w-4xl md:h-[590px] lg:h-[790px] lg:max-w-none xl:h-[720px] min-[1400px]:h-[690px]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {cards.map((card, index) => {
          const position = (index - activeIndex + total) % total;
          const isTop = position === 0;
          const offset = layout.offsets[position] ?? 0;

          return (
            <motion.article
              key={card.id}
              aria-label={card.caption}
              onClick={() => goTo(index)}
              drag={isTop ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDrag={(_, info) => {
                if (isTop) setDragOffset(info.offset.x);
              }}
              onDragEnd={(_, info) => {
                setDragOffset(0);
                if (info.offset.x < -80 || info.velocity.x < -400) next();
                else if (info.offset.x > 80 || info.velocity.x > 400) prev();
              }}
              layout="position"
              initial={false}
              animate={{
                y: -offset,
                width: layout.widths[position] ?? "70%",
                rotate: isTop && !reduceMotion ? dragOffset * 0.04 : 0,
                zIndex: total - position,
              }}
              whileHover={
                isTop || reduceMotion
                  ? {}
                  : {
                      y: -offset - 8,
                      transition: { type: "spring", stiffness: 450, damping: 25 },
                    }
              }
              transition={spring}
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                margin: "0 auto",
                transformOrigin: "bottom center",
              }}
              className={cn(
                "group bg-card overflow-hidden rounded-2xl border shadow-[0_12px_40px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.04)]",
                isTop ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                isMobile ? "h-[545px]" : "h-auto lg:h-[630px] xl:h-[560px] min-[1400px]:h-[530px]",
              )}
            >
              <header
                className={cn(
                  "bg-muted/60 flex items-center justify-between border-b transition-colors duration-200",
                  !isTop && "group-hover:bg-muted",
                  isMobile ? "h-11 px-4" : "h-14 px-6",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-foreground flex shrink-0 items-center [&_svg]:size-4">
                    {card.icon}
                  </span>
                  <span className="truncate text-sm font-semibold tracking-tight">
                    {card.caption}
                  </span>
                </div>
                <span className="font-ui text-muted-foreground text-xs">
                  0{index + 1}
                </span>
              </header>

              <div
                className={cn(
                  "flex",
                  isMobile ? "flex-col pb-3" : "flex-row items-stretch gap-2.5 pb-6",
                )}
              >
                <div
                  className={cn(
                    "flex flex-col gap-3",
                    isMobile ? "p-4 pb-2" : "min-w-0 flex-1 p-8",
                  )}
                >
                  <h3
                    className={cn(
                      "leading-tight font-semibold tracking-tight text-balance",
                      isMobile ? "text-lg" : "text-2xl",
                    )}
                  >
                    {card.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {card.description}
                  </p>
                  {card.details && !isMobile && (
                    <div className="hidden lg:block">{card.details}</div>
                  )}
                  {card.details && isMobile && (
                    <button
                      type="button"
                      tabIndex={isTop ? 0 : -1}
                      onClick={(event) => {
                        event.stopPropagation();
                        setDetailsIndex(index);
                      }}
                      className="border-foreground/15 hover:bg-accent mt-1 inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                    >
                      Подробнее
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </button>
                  )}
                  {card.onAction && !isMobile && (
                    <button
                      type="button"
                      tabIndex={isTop ? 0 : -1}
                      onClick={(event) => {
                        event.stopPropagation();
                        card.onAction?.();
                      }}
                      className="mt-auto flex items-center gap-1.5 self-start pt-3 text-xs font-semibold transition-opacity hover:opacity-70"
                    >
                      {card.actionLabel}
                      <ArrowUpRight
                        aria-hidden
                        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </button>
                  )}
                </div>

                <div
                  className={cn(
                    "flex",
                    isMobile ? "px-4 pb-1" : "min-w-0 flex-1 p-6 pt-6 pl-0",
                  )}
                >
                  <div
                    className={cn(
                      "relative w-full overflow-hidden rounded-xl border border-black/5",
                      isMobile ? "h-[210px]" : "min-h-64 lg:min-h-[380px]",
                    )}
                  >
                    {card.visual}
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <DetailsDialog
        card={detailsIndex === null ? null : cards[detailsIndex]}
        onClose={() => setDetailsIndex(null)}
      />

      <div className="mt-6 flex w-full max-w-3xl items-center lg:max-w-none justify-between px-2">
        <div className="flex items-center gap-1.5" role="group" aria-label="Выбор карточки">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Карточка ${i + 1}: ${card.caption}`}
              aria-current={i === activeIndex}
              className="focus-visible:ring-ring/60 rounded-full p-1 focus-visible:ring-2 focus-visible:outline-none"
            >
              <span
                className={cn(
                  "bg-foreground block h-1.5 rounded-full transition-all duration-300",
                  i === activeIndex ? "w-7" : "w-2 opacity-25 hover:opacity-50",
                )}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "Предыдущая карточка", onClick: prev, Icon: ChevronLeft },
            { label: "Следующая карточка", onClick: next, Icon: ChevronRight },
          ].map(({ label, onClick, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              aria-label={label}
              className="bg-card hover:bg-accent focus-visible:ring-ring/60 inline-flex size-9 items-center justify-center rounded-full border transition-all active:scale-95 focus-visible:ring-2 focus-visible:outline-none"
            >
              <Icon aria-hidden className="size-4" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DetailsDialog({ card, onClose }: { card: CardItem | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (card && !dialog.open) dialog.showModal();
    if (!card && dialog.open) dialog.close();
  }, [card]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-label={card?.caption}
      className="bg-card text-card-foreground m-auto max-h-[85dvh] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-2xl border p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {card && (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <p className="font-ui text-muted-foreground text-[13px]">{card.caption}</p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="hover:bg-accent -mt-1.5 -mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
          <h3 className="text-xl leading-tight font-semibold tracking-tight text-balance">{card.title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{card.description}</p>
          {card.details}
          {card.onAction && (
            <button
              type="button"
              onClick={() => {
                onClose();
                card.onAction?.();
              }}
              className="bg-foreground text-background mt-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold"
            >
              {card.actionLabel}
              <ArrowUpRight aria-hidden className="size-4" />
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}
