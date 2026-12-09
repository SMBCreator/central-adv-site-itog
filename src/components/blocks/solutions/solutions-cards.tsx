"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import { useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronRight, FileText } from "lucide-react";

import { logos } from "@/components/blocks/hero-logo-marquee";
import {
  BentoCard,
  CountUp,
  MagnetButton,
  openSupport,
} from "@/components/blocks/solutions/bento-primitives";
import {
  BID_LOG_LINES,
  type PanelVisual,
  type Segment,
  STACK_KEY_INDEX,
} from "@/components/blocks/solutions/solutions-data";
import { MediaKitDialog } from "@/components/blocks/solutions/launch-request";
import { cn } from "@/lib/utils";

function useCycle(length: number, ms: number, start = 0) {
  const reduceMotion = useReducedMotion() ?? false;
  const [index, setIndex] = useState(start);
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [length, ms, reduceMotion]);
  return index;
}

function useTicker(ms: number, start: number) {
  const reduceMotion = useReducedMotion() ?? false;
  const [tick, setTick] = useState(start);
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [ms, reduceMotion]);
  return tick;
}

const STACK_STEP = 50;
const STACK_VISIBLE = 2;
const SLOT_OFFSETS = Array.from(
  { length: STACK_VISIBLE * 2 + 3 },
  (_, i) => i - STACK_VISIBLE - 1,
);

export const StackCard = ({ segment }: { segment: Segment }) => {
  const tick = useTicker(3000, STACK_KEY_INDEX);
  const n = segment.stack.length;

  return (
    <BentoCard
      index={1}
      tone="dark"
      className="md:col-span-2 lg:col-span-2 lg:row-span-2"
      cardClassName="p-2"
    >
      <div className="flex h-full flex-col">
        <div className="bg-muted relative min-h-72 flex-1 overflow-hidden rounded-[18px] lg:min-h-0">
          <ul className="sr-only">
            {segment.stack.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
          {SLOT_OFFSETS.map((rel) => {
            const k = tick + rel;
            const offset = rel;
            const distance = Math.abs(offset);
            const isActive = offset === 0;
            const label = segment.stack[((k % n) + n) % n];
            return (
              <div
                key={k}
                aria-hidden="true"
                className={cn(
                  "font-ui absolute inset-x-4 top-1/2 mx-auto flex max-w-[17rem] items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm leading-5 tracking-[0.01em] will-change-transform",
                  "transition-[transform,opacity,filter,background-color,color,box-shadow] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
                  isActive
                    ? "bg-foreground text-background z-10 shadow-[0_12px_24px_-8px_rgb(0_0_0/0.4)]"
                    : "bg-card text-foreground shadow-sm",
                )}
                style={{
                  transform: `translateY(calc(-50% + ${offset * STACK_STEP}px)) scale(${1 - distance * 0.07})`,
                  opacity: distance > STACK_VISIBLE ? 0 : 1 - distance * 0.28,
                  filter: distance ? `blur(${distance * 1.4}px)` : "none",
                }}
              >
                <span data-swap className="truncate">
                  {label}
                </span>
                <span
                  className={cn(
                    "relative flex size-2 shrink-0 transition-opacity duration-500",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                >
                  <span className="bg-background/50 absolute inline-flex size-full animate-ping rounded-full motion-reduce:animate-none" />
                  <span className="bg-background relative inline-flex size-2 rounded-full" />
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 px-4 pt-5 pb-4 md:px-5">
          <h4 data-swap className="font-display text-2xl leading-[1.15] text-balance">
            {segment.c1Title}
          </h4>
          <p data-swap className="text-white/70 text-[13px] leading-[1.55] text-pretty">
            {segment.c1Body}
          </p>
          <MagnetButton tone="light" onClick={openSupport} className="mt-2 self-start">
            <span data-swap>{segment.c1Btn}</span>
            <ArrowRight aria-hidden="true" />
          </MagnetButton>
        </div>
      </div>
    </BentoCard>
  );
};

const ICON_PATH = [1, 4, 3, 0, 2, 5];

export const IconGridCard = ({ segment }: { segment: Segment }) => {
  const step = useCycle(ICON_PATH.length, 2600);
  const activeCell = ICON_PATH[step];

  return (
    <BentoCard index={2} tone="light" className="lg:col-span-2" cardClassName="p-3">
      <ul className="grid h-full grid-cols-2 gap-2 sm:min-h-64 sm:grid-cols-3 sm:grid-rows-2">
        {segment.icons.map(({ icon: Icon, title, sub }, i) => {
          const isActive = i === activeCell;
          return (
            <li
              key={i}
              className={cn(
                "relative flex min-w-0 flex-col justify-between gap-3 rounded-2xl p-3 transition-colors duration-700",
                isActive ? "bg-foreground text-background solutions-ping" : "bg-muted text-foreground",
              )}
            >
              <span data-swap>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div data-swap className="min-w-0">
                <p className="font-display text-sm leading-[1.25] [overflow-wrap:anywhere] sm:text-xs">{title}</p>
                <p
                  className={cn(
                    "font-ui mt-1 text-[10px] leading-[1.35] transition-colors duration-700",
                    isActive ? "text-background/70" : "text-muted-foreground",
                  )}
                >
                  {sub}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </BentoCard>
  );
};

const PanelVisualView = ({ visual }: { visual: PanelVisual }) => {
  if (visual.kind === "ssp") {
    return (
      <div className="grid grid-cols-4 gap-1.5">
        {logos.slice(0, 4).map((logo) => (
          <div
            key={logo.name}
            className="bg-card flex h-9 items-center justify-center rounded-lg px-2"
            title={logo.name}
          >
            <Image
              src={logo.src}
              alt={logo.name}
              width={logo.width}
              height={logo.height}
              className="h-3.5 w-auto max-w-full object-contain opacity-60 grayscale dark:invert"
            />
          </div>
        ))}
      </div>
    );
  }

  if (visual.kind === "funnel") {
    return (
      <ol className="font-ui flex flex-wrap items-center gap-1 text-[11px]">
        {visual.items.map((item, i) => (
          <li key={item} className="flex items-center gap-1">
            <span className="border-foreground/15 rounded-md border px-2 py-1">{item}</span>
            {i < visual.items.length - 1 && (
              <ChevronRight className="text-muted-foreground size-3" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className="font-ui flex flex-wrap gap-1.5 text-xs">
      {visual.items.map((item) => (
        <li key={item} className="border-foreground/15 rounded-md border px-2.5 py-1.5">
          {item}
        </li>
      ))}
    </ul>
  );
};

export const MediaPlanCard = ({ segment }: { segment: Segment }) => {
  const [mediaKitOpen, setMediaKitOpen] = useState(false);
  return (
  <BentoCard index={4} tone="dark" className="md:col-span-2 lg:col-span-3" cardClassName="p-2">
    <div className="flex h-full flex-col gap-2 sm:flex-row">
      <div className="flex flex-col justify-between gap-4 p-4 sm:w-[45%] md:p-5">
        <h4 data-swap className="font-display text-2xl leading-[1.15] text-balance">
          {segment.c4Title}
        </h4>
        <p data-swap className="text-white/70 text-[13px] leading-[1.55] text-pretty">
          {segment.c4Sub}
        </p>
      </div>
      <div className="bg-muted text-foreground flex flex-1 flex-col justify-between gap-3 rounded-[18px] p-4">
        <p data-swap className="font-ui text-muted-foreground text-[11px] leading-none tracking-[0.12em] uppercase">
          {segment.c4Kicker}
        </p>
        <div data-swap>
          <PanelVisualView visual={segment.c4Visual} />
        </div>
        <div className="font-ui bg-card flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm">
          <span data-swap>{segment.c4CountLabel}</span>
          <span className="font-mono tabular-nums">
            (<CountUp value={segment.c4Count} />
            {segment.c4CountSuffix})
          </span>
        </div>
        {segment.c4Action === "media-kit" ? (
          <>
            <MagnetButton tone="dark" full onClick={() => setMediaKitOpen(true)}>
              <span data-swap>{segment.c4Btn}</span>
            </MagnetButton>
            <MediaKitDialog open={mediaKitOpen} onClose={() => setMediaKitOpen(false)} />
          </>
        ) : (
          <MagnetButton tone="dark" full href={segment.c4Href ?? "#how-it-works"}>
            <span data-swap>{segment.c4Btn}</span>
          </MagnetButton>
        )}
      </div>
    </div>
  </BentoCard>
);
};

export const BuyingCard = ({ segment }: { segment: Segment }) => (
  <BentoCard index={3} tone="light" className="lg:col-span-2" cardClassName="p-6 sm:min-h-72 lg:min-h-0 md:p-7">
    <div className="relative z-[2] flex flex-col">
      <h4 data-swap className="font-display text-xl leading-[1.2] text-balance">
        {segment.c3Title}
      </h4>
      <p data-swap className="text-muted-foreground mt-3 text-[13px] leading-[1.55] text-pretty">
        {segment.c3Body}
      </p>
    </div>

    <div className="relative mt-6 h-28">
    <div
      aria-hidden="true"
      className="text-muted-foreground/70 absolute right-0 bottom-0 h-full w-full overflow-hidden pr-4 font-mono text-[10px] leading-5 [mask-image:linear-gradient(to_bottom,black_10%,transparent)]"
    >
      {BID_LOG_LINES.map((line) => (
        <p key={line} className="truncate">
          {line}
        </p>
      ))}
    </div>

    <div className="solutions-bob absolute top-[30%] right-[8%] z-[2] flex flex-col items-center">
      <div
        data-swap
        className="font-ui bg-foreground text-background relative rounded-lg px-3 py-1.5 text-xs whitespace-nowrap shadow-[0_10px_24px_-8px_rgb(0_0_0/0.35)]"
      >
        {segment.c3Tooltip}
        <span
          aria-hidden="true"
          className="border-t-foreground absolute top-full left-1/2 -translate-x-1/2 border-x-[6px] border-t-[6px] border-x-transparent"
        />
      </div>
      <div
        aria-hidden="true"
        className="text-muted-foreground bg-card mt-3 flex items-center gap-1 rounded-md border border-dashed px-2 py-1 font-mono text-[10px]"
      >
        <Check className="size-3" />
        win
      </div>
    </div>
    </div>
  </BentoCard>
);

export const CampaignsCard = ({
  segment,
  campaigns,
}: {
  segment: Segment;
  campaigns: number;
}) => {
  const rows = Array.from(
    { length: Math.ceil(6 / segment.c5Files.length) * segment.c5Files.length },
    (_, i) => segment.c5Files[i % segment.c5Files.length],
  );

  return (
    <BentoCard index={5} tone="light" className="md:col-span-2 lg:col-span-3" cardClassName="p-6 md:p-7">
      <div className="flex h-full flex-col gap-6 sm:flex-row">
        <div className="flex flex-col justify-between gap-6 sm:w-[52%]">
          <p data-swap className="text-lg leading-[1.45] tracking-[-0.005em] text-pretty">
            {segment.c5Big}
          </p>
          <MagnetButton tone="dark" full onClick={openSupport}>
            <span data-swap>{segment.c5Btn}</span>
            <ArrowRight aria-hidden="true" />
          </MagnetButton>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <p className="font-ui text-muted-foreground text-[11px] leading-none tracking-[0.12em] uppercase">
            Кампаний в работе ·{" "}
            <CountUp value={campaigns} duration={1.8} className="text-foreground tabular-nums" />
          </p>
          <div className="solutions-list relative mt-3 h-40 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_70%,transparent)] sm:h-auto sm:flex-1">
            <ul className="solutions-track">
              {[...rows, ...rows].map((file, i) => (
                <li key={i} className="pb-2" aria-hidden={i >= rows.length || undefined}>
                  <div className="bg-muted/60 flex items-center gap-2.5 rounded-xl border px-3 py-2.5">
                    <FileText className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                    <span data-swap className="min-w-0 flex-1 truncate font-mono text-xs">
                      {file}
                    </span>
                    <span className="text-muted-foreground flex items-center gap-1.5 font-mono text-[10px]">
                      <span className="bg-foreground/60 size-1.5 rounded-full" aria-hidden="true" />
                      live
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </BentoCard>
  );
};
