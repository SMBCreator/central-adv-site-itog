"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "motion/react";

import {
  BuyingCard,
  CampaignsCard,
  IconGridCard,
  MediaPlanCard,
  StackCard,
} from "@/components/blocks/solutions/solutions-cards";
import { segments } from "@/components/blocks/solutions/solutions-data";
import { cn } from "@/lib/utils";

const SWAP_MS = 300;

const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min));

export const Solutions = () => {
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [campaigns, setCampaigns] = useState<number[]>(() => segments.map(() => 0));
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setCampaigns(segments.map(() => randomInt(90, 240)));
    return () => window.clearTimeout(timer.current);
  }, []);

  const select = (index: number) => {
    if (index === selected) return;
    setSelected(index);
    setSwapping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setShown(index);
      setSwapping(false);
    }, SWAP_MS);
  };

  const segment = segments[shown];

  return (
    <section id="solutions" className="scroll-mt-24 overflow-x-clip pt-6 pb-12 lg:pt-8 lg:pb-14">
      <div className="container xl:max-w-[1440px]!">
        <div
          data-swapping={swapping}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h3 data-swap className="font-display max-w-xl text-xl leading-[1.25] text-balance max-lg:mx-auto max-lg:text-center md:text-2xl">
              {segment.headline[0]}{" "}
              <span className="text-muted-foreground">{segment.headline[1]}</span>
            </h3>
            <SegmentToggle selected={selected} onSelect={select} />
          </div>

          <div
            className="mt-8 grid grid-flow-row-dense grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-[280px] lg:grid-cols-7">
            <StackCard segment={segment} />
            <IconGridCard segment={segment} />
            <MediaPlanCard segment={segment} />
            <BuyingCard segment={segment} />
            <CampaignsCard segment={segment} campaigns={campaigns[shown]} />
          </div>
        </div>
      </div>
    </section>
  );
};

type SegmentToggleProps = {
  selected: number;
  onSelect: (index: number) => void;
};

const SegmentToggle = ({ selected, onSelect }: SegmentToggleProps) => {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div className="font-ui flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
      <span id="solutions-toggle-label" className="text-muted-foreground text-[11px] leading-none tracking-[0.12em] whitespace-nowrap uppercase">
        Для кого мы работаем:
      </span>
      <div
        role="group"
        aria-labelledby="solutions-toggle-label"
        className="bg-card relative grid grid-cols-3 gap-1 rounded-xl border p-1 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.05)] sm:inline-grid"
      >
        <span
          aria-hidden="true"
          className="bg-foreground absolute top-1 bottom-1 left-1 rounded-lg"
          style={{
            width: "calc((100% - 1rem) / 3)",
            transform: `translateX(calc(${selected} * (100% + 0.25rem)))`,
            transition: reduceMotion
              ? "none"
              : "transform 500ms cubic-bezier(0.65, 0, 0.35, 1)",
          }}
        />
        {segments.map((s, i) => {
          const active = i === selected;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(i)}
              className={cn(
                "focus-visible:ring-ring/50 relative rounded-lg px-2 py-2 text-[13px] whitespace-nowrap sm:px-4 sm:text-sm transition-colors duration-300 outline-none focus-visible:ring-[3px]",
                active ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="relative">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
