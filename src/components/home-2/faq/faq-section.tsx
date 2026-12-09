"use client";

import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import type { Variants } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";

import { RevealHeading } from "@/components/home-2/reveal-heading";
import { openBrief } from "@/lib/chat-events";
import { cn } from "@/lib/utils";

import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqItem } from "./data";

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];
const SPRING = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;

const panelVariants: Variants = {
  open: {
    height: "auto",
    opacity: 1,
    transition: { height: SPRING, opacity: { duration: 0.25, ease: EASE_OUT } },
  },
  closed: {
    height: 0,
    opacity: 0,
    transition: { height: SPRING, opacity: { duration: 0.12 } },
  },
};

const contentVariants: Variants = {
  open: {
    y: 0,
    filter: "blur(0px)",
    transition: { y: SPRING, filter: { duration: 0.25, ease: EASE_OUT } },
  },
  closed: { y: -6, filter: "blur(4px)", transition: { duration: 0.12 } },
};

const reducedPanel: Variants = {
  open: { height: "auto", opacity: 1, transition: { duration: 0 } },
  closed: { height: 0, opacity: 0, transition: { duration: 0 } },
};

function onListKeyDown(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const triggers = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("[data-faq-trigger]"),
  );
  const index = triggers.indexOf(document.activeElement as HTMLElement);
  if (index < 0) return;
  event.preventDefault();
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? triggers.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) %
          triggers.length;
  triggers[next]?.focus();
}

function Answer({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="text-muted-foreground flex flex-col gap-2 text-[15px] leading-relaxed text-pretty sm:text-base">
      {lines.map((line, index) => {
        const bullet = line.startsWith("- ");
        const numbered = /^\d+\.\s/.test(line);
        if (bullet || numbered) {
          const marker = bullet ? "•" : line.match(/^\d+\./)?.[0];
          const body = bullet ? line.slice(2) : line.replace(/^\d+\.\s/, "");
          return (
            <p key={index} className="flex gap-3 pl-1">
              <span className="font-ui text-foreground/60 w-5 shrink-0 text-[13px] leading-[1.9]">
                {marker}
              </span>
              <span>{body}</span>
            </p>
          );
        }
        return <p key={index}>{line}</p>;
      })}
    </div>
  );
}

function Question({
  item,
  open,
  onToggle,
  baseId,
  reduced,
}: {
  item: FaqItem;
  open: boolean;
  onToggle: () => void;
  baseId: string;
  reduced: boolean;
}) {
  const safe = `${baseId}-${item.id}`;
  return (
    <li className="border-border border-b first:border-t">
      <h3>
        <button
          type="button"
          id={`${safe}-q`}
          data-faq-trigger=""
          aria-expanded={open}
          aria-controls={`${safe}-a`}
          onClick={onToggle}
          className="group focus-visible:ring-ring flex w-full items-center justify-between gap-6 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:py-6"
        >
          <span
            className={cn(
              "font-display text-lg leading-snug text-balance transition-colors duration-300 sm:text-xl",
              open ? "text-foreground" : "text-foreground/80 group-hover:text-foreground",
            )}
          >
            {item.question}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "border-border flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
              open
                ? "bg-foreground text-background border-foreground"
                : "text-foreground group-hover:bg-accent",
            )}
          >
            <Plus
              size={16}
              strokeWidth={1.75}
              className={cn(
                "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                open && "rotate-45",
              )}
            />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            id={`${safe}-a`}
            role="region"
            aria-labelledby={`${safe}-q`}
            variants={reduced ? reducedPanel : panelVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="overflow-hidden"
          >
            <motion.div
              variants={reduced ? undefined : contentVariants}
              className="max-w-2xl pr-14 pb-6 sm:pb-7"
            >
              <Answer text={item.answer} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function FaqSection() {
  const baseId = useId();
  const reduced = !!useReducedMotion();
  const [category, setCategory] = useState<string>(FAQ_CATEGORIES[0]);
  const [direction, setDirection] = useState(0);
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const items = FAQ_ITEMS.filter((item) => item.category === category);

  const choose = (next: string) => {
    if (next === category) return;
    setDirection(
      Math.sign(
        FAQ_CATEGORIES.indexOf(next as (typeof FAQ_CATEGORIES)[number]) -
          FAQ_CATEGORIES.indexOf(category as (typeof FAQ_CATEGORIES)[number]),
      ),
    );
    setCategory(next);
    setOpenId(FAQ_ITEMS.find((item) => item.category === next)?.id ?? null);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative scroll-mt-24 py-14 lg:py-20"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-ui text-muted-foreground text-[13px]">FAQ</p>
            <RevealHeading
              id="faq-title"
              text="Частые вопросы"
              wrapperClassName="mt-4"
              className="text-3xl leading-[1.05] text-balance sm:text-5xl"
            />
            <p className="font-medeo text-muted-foreground mt-5 max-w-md text-[15px] leading-relaxed text-pretty sm:text-base">
              Коротко о программатике, платформе и о том, как мы работаем с
              рекламодателями.
            </p>

            <LayoutGroup id={`${baseId}-rail`}>
              <div
                role="group"
                aria-label="Темы вопросов"
                className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col lg:items-start [&::-webkit-scrollbar]:hidden"
              >
                {FAQ_CATEGORIES.map((entry) => {
                  const active = entry === category;
                  const count = FAQ_ITEMS.filter(
                    (item) => item.category === entry,
                  ).length;
                  return (
                    <button
                      key={entry}
                      type="button"
                      aria-pressed={active}
                      onClick={() => choose(entry)}
                      className={cn(
                        "focus-visible:ring-ring relative flex shrink-0 items-center gap-3 rounded-full border px-4 py-2.5 text-sm outline-none transition-colors duration-300 focus-visible:ring-2",
                        active
                          ? "border-transparent"
                          : "border-border text-foreground/70 hover:text-foreground hover:bg-accent",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="faq-category"
                          aria-hidden="true"
                          className="bg-foreground absolute inset-0 rounded-full"
                          transition={
                            reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                          }
                        />
                      )}
                      <span
                        className={cn(
                          "relative font-medium",
                          active && "text-background",
                        )}
                      >
                        {entry}
                      </span>
                      <span
                        className={cn(
                          "font-ui relative text-[12px]",
                          active ? "text-background/60" : "text-foreground/50",
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <button
              type="button"
              onClick={() => openBrief()}
              className="group border-border hover:bg-accent mt-8 hidden w-full max-w-sm text-left items-center justify-between gap-4 rounded-2xl border p-4 transition-colors duration-300 lg:flex"
            >
              <span className="flex flex-col">
                <span className="text-foreground text-[15px] font-medium">
                  Не нашли ответ?
                </span>
                <span className="text-muted-foreground text-sm">
                  Расскажите о задаче, ответим в течение дня
                </span>
              </span>
              <ArrowUpRight
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          </div>

          <div className="min-w-0">
            <AnimatePresence initial={false} mode="popLayout" custom={direction}>
              <motion.div
                key={category}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: direction * 16, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : {
                        opacity: 0,
                        y: direction * -12,
                        filter: "blur(4px)",
                        transition: { duration: 0.12 },
                      }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : { y: SPRING, opacity: { duration: 0.25, ease: EASE_OUT }, filter: { duration: 0.25, ease: EASE_OUT } }
                }
              >
                <ul onKeyDown={onListKeyDown}>
                  {items.map((item) => (
                    <Question
                      key={item.id}
                      item={item}
                      open={openId === item.id}
                      onToggle={() =>
                        setOpenId(openId === item.id ? null : item.id)
                      }
                      baseId={baseId}
                      reduced={reduced}
                    />
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => openBrief()}
              className="group border-border hover:bg-accent mt-8 flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors duration-300 lg:hidden"
            >
              <span className="flex flex-col">
                <span className="text-foreground text-[15px] font-medium">
                  Не нашли ответ?
                </span>
                <span className="text-muted-foreground text-sm">
                  Расскажите о задаче, ответим в течение дня
                </span>
              </span>
              <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
