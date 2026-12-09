"use client";

import { useEffect, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const PARTICLE_COUNT = 2;
const PARTICLE_SPEED = 3;
const PARTICLE_SIZE = 2.5;
const STAGE_MS = 3000;

type NodeId = "user" | "ssp" | "dsp" | "media";

const flowNodes = [
  { id: "user", eyebrow: "Возможность", title: "Пользователь", caption: "открывает страницу", x: 150 },
  { id: "ssp", eyebrow: "Площадка", title: "SSP", caption: "запрос · доступный показ", x: 400 },
  { id: "dsp", eyebrow: "Оценка и закупка", title: "Central DSP", caption: "scoring · решение · ставка", x: 650 },
] as const;

const mediaNodes = [
  { title: "Display", description: "Реклама появляется в подходящем контексте.", y: 75 },
  { title: "Video", description: "Реклама появляется в видеосреде.", y: 175 },
  { title: "CTV", description: "Реклама появляется на большом экране.", y: 275 },
];

const stages: { label: string; node: NodeId; info: (media: string) => string }[] = [
  { label: "01 / СИГНАЛ", node: "user", info: () => "Пользователь открывает страницу. Площадка формирует возможность показа." },
  { label: "02 / ЗАПРОС", node: "ssp", info: () => "SSP передаёт запрос на показ по OpenRTB вместе с доступными сигналами." },
  { label: "03 / ОЦЕНКА", node: "dsp", info: () => "Central DSP оценивает показ относительно цели кампании и назначает ставку." },
  { label: "04 / РЕЗУЛЬТАТ", node: "media", info: (media) => `Ставка выиграла — реклама показана в среде ${media}. Целевое действие фиксируется в аналитике.` },
];

// Geometry kept from the original React Vibe Pipeline (1000 × 350 canvas).
const W = 1000;
const H = 350;
const paths = [
  "M 230 175 L 320 175",
  "M 480 175 L 570 175",
  "M 730 175 C 760 175, 765 75, 800 75",
  "M 730 175 L 800 175",
  "M 730 175 C 760 175, 765 275, 800 275",
];

const pos = (x: number, y: number) => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
});

export const Pipeline = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setTick((t) => t + 1), STAGE_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const stageIndex = tick % stages.length;
  // Each cycle is a new placement: the winning environment rotates when the result step begins.
  const mediaIndex = (1 + Math.floor((tick + 1) / stages.length)) % mediaNodes.length;
  const stage = stages[stageIndex];
  const activeNode: NodeId | null = reduceMotion ? null : stage.node;
  const activeMedia = mediaNodes[mediaIndex];

  return (
    <div id="how-it-works" className="font-ui" role="figure" aria-label="Как работает Central DSP">
        <p className="sr-only">
          Пользователь открывает страницу. SSP передаёт доступную рекламную
          возможность. Central DSP оценивает её относительно цели кампании и
          может участвовать в аукционе. При выигрыше показ размещается в
          доступной среде: Display, Video или CTV. Целевое действие
          учитывается, если произошло и поддерживается выбранной методикой
          измерения.
        </p>

        <div className="mx-auto w-full max-w-[1000px]" aria-hidden="true">
          <DesktopDiagram activeNode={activeNode} mediaIndex={mediaIndex} reduceMotion={reduceMotion} />
          <MobileDiagram activeNode={activeNode} mediaIndex={mediaIndex} reduceMotion={reduceMotion} />
        </div>

        <div className="mx-auto mt-6 w-full max-w-2xl">
          <div
            className="bg-card flex min-h-11 items-baseline rounded-lg border px-4 py-2.5 shadow-sm md:items-center"
            aria-live="polite"
          >
            <span className="text-muted-foreground mr-2.5 font-mono text-xs" aria-hidden="true">
              ›
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={reduceMotion ? "static" : stageIndex}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-muted-foreground font-mono text-[11px] leading-relaxed md:text-xs"
              >
                <span className="text-foreground">
                  {reduceMotion ? "КАК ЭТО РАБОТАЕТ" : stage.label}
                </span>
                {" · "}
                {reduceMotion
                  ? "SSP передаёт возможность показа → Central DSP оценивает её → участвует в закупке → результат измеряется."
                  : stage.info(activeMedia.title)}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
    </div>
  );
};

type DiagramProps = {
  activeNode: NodeId | null;
  mediaIndex: number;
  reduceMotion: boolean;
};

const DesktopDiagram = ({ activeNode, mediaIndex, reduceMotion }: DiagramProps) => {
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => i);
  const delayStep = PARTICLE_SPEED / PARTICLE_COUNT;

  return (
    <div className="relative hidden w-full lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} fill="none" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <filter id="pipeline-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <g strokeWidth="1.5" strokeDasharray="4 4" className="stroke-foreground/20">
          {paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {!reduceMotion &&
          paths.map((d) =>
            particles.map((i) => (
              <Particle key={`${d}-${i}`} path={d} delay={`${i * delayStep}s`} />
            )),
          )}
      </svg>

      {flowNodes.map((node) => (
        <div key={node.id}>
          <div className="absolute z-10 w-40 -translate-x-1/2 -translate-y-1/2" style={pos(node.x, 175)}>
            <FlowCard node={node} active={activeNode === node.id} reduceMotion={reduceMotion} />
          </div>
          <span
            className="text-muted-foreground absolute -translate-x-1/2 font-mono text-[11px] tracking-wide whitespace-nowrap"
            style={pos(node.x, 230)}
          >
            {node.caption}
          </span>
        </div>
      ))}

      {mediaNodes.map((media, i) => (
        <div key={media.title} className="absolute z-10 w-40 -translate-x-1/2 -translate-y-1/2" style={pos(880, media.y)}>
          <MediaCard
            title={media.title}
            description={media.description}
            active={mediaIndex === i}
            highlighted={activeNode === "media" && mediaIndex === i}
            reduceMotion={reduceMotion}
          />
        </div>
      ))}
    </div>
  );
};

const MobileDiagram = ({ activeNode, mediaIndex, reduceMotion }: DiagramProps) => (
  <div className="flex flex-col items-center lg:hidden">
    {flowNodes.map((node) => (
      <div key={node.id} className="flex w-full max-w-xs flex-col items-center">
        <FlowCard node={node} active={activeNode === node.id} reduceMotion={reduceMotion} />
        <span className="text-muted-foreground mt-2 font-mono text-[11px] tracking-wide">
          {node.caption}
        </span>
        <VerticalConnector reduceMotion={reduceMotion} />
      </div>
    ))}

    <div className="grid w-full max-w-md grid-cols-3 gap-2">
      {mediaNodes.map((media, i) => (
        <MediaCard
          key={media.title}
          title={media.title}
          description={media.description}
          active={mediaIndex === i}
          highlighted={activeNode === "media" && mediaIndex === i}
          reduceMotion={reduceMotion}
          compact
        />
      ))}
    </div>
  </div>
);

const VerticalConnector = ({ reduceMotion }: { reduceMotion: boolean }) => (
  <div className="relative my-3 h-12 w-px">
    <div className="border-foreground/20 absolute inset-0 border-l-[1.5px] border-dashed" />
    {!reduceMotion &&
      Array.from({ length: PARTICLE_COUNT }, (_, i) => (
        <motion.span
          key={i}
          className="bg-foreground/60 absolute left-1/2 -translate-x-1/2 rounded-full shadow-[0_0_8px_2px] shadow-foreground/20"
          style={{ width: PARTICLE_SIZE * 2, height: PARTICLE_SIZE * 2 }}
          initial={{ top: "0%", opacity: 0 }}
          animate={{ top: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
          transition={{
            duration: PARTICLE_SPEED / 2,
            repeat: Infinity,
            ease: "linear",
            delay: (i * PARTICLE_SPEED) / 2 / PARTICLE_COUNT,
          }}
        />
      ))}
  </div>
);

type FlowCardProps = {
  node: (typeof flowNodes)[number];
  active: boolean;
  reduceMotion: boolean;
};

const FlowCard = ({ node, active, reduceMotion }: FlowCardProps) => {
  const isCore = node.id === "dsp";
  return (
    <div
      className={cn(
        "flex h-20 w-full flex-col justify-center rounded-2xl border p-4 transition-all duration-300 max-lg:items-center max-lg:text-center",
        isCore
          ? "bg-foreground text-background border-foreground shadow-xl"
          : "bg-card shadow-sm",
        active && !isCore && "border-foreground/60 shadow-md",
        active && isCore && "ring-foreground/15 ring-4",
      )}
    >
      <span
        className={cn(
          "mb-1 block text-[9px] font-bold tracking-widest uppercase",
          isCore ? "text-background/60" : "text-muted-foreground",
        )}
      >
        {node.eyebrow}
      </span>
      <span className={cn("text-sm font-medium", !isCore && "text-foreground")}>
        {node.title}
      </span>
      {isCore && (
        <div className="mt-2 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="bg-background/60 h-1 w-1 rounded-full"
              animate={reduceMotion ? { opacity: 1 } : { opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: reduceMotion ? 0 : Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

type MediaCardProps = {
  title: string;
  description: string;
  active: boolean;
  highlighted: boolean;
  reduceMotion: boolean;
  compact?: boolean;
};

const MediaCard = ({ title, description, active, highlighted, reduceMotion, compact }: MediaCardProps) => (
  <div
    title={description}
    className={cn(
      "bg-card flex h-12 w-full items-center rounded-xl border shadow-sm transition-all duration-300",
      compact ? "justify-center gap-2 px-3" : "justify-between px-4",
      active ? "border-foreground/70" : "border-border",
      highlighted && "shadow-md",
    )}
  >
    <span
      className={cn(
        "text-[13px] transition-colors duration-300",
        active ? "text-foreground font-semibold" : "text-muted-foreground font-medium",
      )}
    >
      {title}
    </span>
    <motion.div
      animate={{ scale: reduceMotion ? 1 : active ? 1.25 : 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "h-2 w-2 shrink-0 rounded-full transition-colors duration-300",
        active ? "bg-foreground" : "bg-foreground/20",
      )}
    />
  </div>
);

const Particle = ({ path, delay }: { path: string; delay: string }) => {
  const dur = `${PARTICLE_SPEED}s`;
  return (
    <g>
      <circle r={PARTICLE_SIZE * 2.4} className="fill-foreground/40" opacity="0.4" filter="url(#pipeline-glow)">
        <animateMotion dur={dur} begin={delay} repeatCount="indefinite" path={path} />
      </circle>
      <circle r={PARTICLE_SIZE} className="fill-foreground/70">
        <animateMotion dur={dur} begin={delay} repeatCount="indefinite" path={path} />
      </circle>
    </g>
  );
};
