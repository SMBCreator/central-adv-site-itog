"use client";

import { useMemo } from "react";

import { Eye, MousePointerClick, Repeat, Target } from "lucide-react";

import { type CardItem, RollingCardStack } from "@/components/rolling-card-stack";

import { openBrief } from "@/lib/chat-events";

import { type Goal, GOALS } from "./data";
import { RevealHeading } from "@/components/home-2/reveal-heading";

const ICONS: Record<string, typeof Eye> = {
  reach: Eye,
  demand: MousePointerClick,
  sales: Target,
  retention: Repeat,
};

const GLOW_POSITIONS = [
  [85, 10],
  [12, 12],
  [82, 88],
  [18, 82],
];

function GoalVisual({ goal, index }: { goal: Goal; index: number }) {
  const [x, y] = GLOW_POSITIONS[index % GLOW_POSITIONS.length];

  return (
    <div
      className="absolute inset-0 flex flex-col justify-between gap-3 p-2.5 text-white md:p-5"
      style={{
        background: `radial-gradient(120% 95% at ${x}% ${y}%, #a9c4ff 0%, #2a5bff 36%, #050505 80%)`,
      }}
    >
      <span className="font-ui self-start rounded-md border border-white/25 bg-white/10 px-2.5 py-1 text-[12px] backdrop-blur-md">
        {goal.stage}
      </span>
      <div className="flex flex-col gap-1.5 rounded-xl bg-black/35 p-2.5 backdrop-blur-sm md:gap-3 md:p-4">
        <div className="hidden flex-col gap-3 border-b border-white/15 pb-3 lg:flex">
          <div>
            <p className="font-ui text-[12px] text-white/70">Что смотрим в отчёте:</p>
            <p className="text-sm leading-snug">{goal.metrics}</p>
          </div>
          <div>
            <p className="font-ui text-[12px] text-white/70">Что нужно для старта:</p>
            <p className="text-sm leading-snug">{goal.need}</p>
          </div>
        </div>
        <div>
          <p className="font-ui text-[12px] text-white/70">Вы задаёте цель:</p>
          <p className="text-sm leading-snug">{goal.set}</p>
        </div>
        <div>
          <p className="font-ui text-[12px] text-white/70">Оптимизируем под:</p>
          <p className="text-sm leading-snug">{goal.optimize}</p>
        </div>
        <div>
          <p className="font-ui text-[12px] text-white/70">Вы подтверждаете:</p>
          <p className="text-sm leading-snug">{goal.approve}</p>
        </div>
      </div>
    </div>
  );
}

function GoalDetails({ goal }: { goal: Goal }) {
  return (
    <div className="border-foreground/10 flex flex-col gap-4 text-sm lg:mt-2 lg:border-t lg:pt-5">
      <div>
        <p className="font-ui text-muted-foreground mb-2 text-[12px]">Как ведём кампанию</p>
        <ul className="flex flex-col gap-2">
          {goal.how.map((step) => (
            <li key={step} className="flex gap-2.5 leading-relaxed">
              <span aria-hidden className="bg-foreground mt-2 size-1 shrink-0 rounded-full" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>
      <dl className="flex flex-col gap-3 lg:hidden">
        <div>
          <dt className="font-ui text-muted-foreground text-[12px]">Что смотрим в отчёте</dt>
          <dd className="leading-snug">{goal.metrics}</dd>
        </div>
        <div>
          <dt className="font-ui text-muted-foreground text-[12px]">Что нужно для старта</dt>
          <dd className="leading-snug">{goal.need}</dd>
        </div>
      </dl>
    </div>
  );
}

function discussGoal(goal: Goal) {
  openBrief(goal.title);
}

export function WhoWeAre() {
  const cards = useMemo<CardItem[]>(
    () =>
      GOALS.map((goal, index) => {
        const Icon = ICONS[goal.id];
        return {
          id: goal.id,
          caption: goal.title,
          title: goal.you,
          description: goal.we,
          icon: <Icon aria-hidden />,
          details: <GoalDetails goal={goal} />,
          visual: <GoalVisual goal={goal} index={index} />,
          actionLabel: "Обсудить задачу",
          onAction: () => discussGoal(goal),
        };
      }),
    [],
  );

  return (
    <section
      id="who-we-are"
      aria-labelledby="who-we-are-title"
      className="relative scroll-mt-24 pt-6 pb-12 lg:pt-10 lg:pb-12"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-ui text-muted-foreground text-[13px]">Как мы работаем</p>
          <RevealHeading
            id="who-we-are-title"
            text="Закупаем показы для аудитории, которой нужен ваш продукт"
            wrapperClassName="mt-4"
            className="text-3xl leading-[1.05] text-balance sm:text-5xl"
          />
          <p className="text-muted-foreground mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty">
            Central ADV запускает и ведёт рекламу на собственной платформе
            Central DSP: подбираем аудиторию и площадки, следим за результатом,
            присылаем понятный отчёт. Вы выбираете задачу и формат, остальное
            берём на себя.
          </p>
        </div>

        <div className="mt-2">
          <RollingCardStack cards={cards} />
        </div>
      </div>
    </section>
  );
}
