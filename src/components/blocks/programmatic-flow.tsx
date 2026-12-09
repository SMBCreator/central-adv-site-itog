"use client";

import { useEffect, useState } from "react";

import { Check, Gem, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const PARTICLE_COUNT = 2;
const PARTICLE_SPEED = 2.2;
const PARTICLE_SIZE = 2.5;
const STAGE_MS = 2800;

type NodeId = "advertiser" | "dsp" | "dmp" | "ssp" | "site" | "audience";
type FlowId =
  | "advDsp"
  | "audSite"
  | "siteSsp"
  | "sspDspRequest"
  | "dmpDsp"
  | "advDmp"
  | "audDmp"
  | "dspSspBid"
  | "sspSite"
  | "siteAud";

const W = 1000;
const H = 400;
const ROW_Y = 300;

const flows: Record<FlowId, { d: string; line: FlowId; duration?: number }> = {
  advDsp: { d: "M 114 300 L 198 300", line: "advDsp" },
  audSite: { d: "M 886 300 L 802 300", line: "audSite" },
  siteSsp: { d: "M 658 300 L 572 300", line: "siteSsp" },
  sspDspRequest: { d: "M 428 288 L 342 288", line: "sspDspRequest" },
  dmpDsp: { d: "M 270 160 L 270 260", line: "dmpDsp" },
  advDmp: { d: "M 62 248 L 62 140 Q 62 120 82 120 L 198 120", line: "advDmp", duration: 3 },
  audDmp: { d: "M 938 248 L 938 60 Q 938 40 918 40 L 290 40 Q 270 40 270 60 L 270 80", line: "audDmp", duration: 4.5 },
  dspSspBid: { d: "M 342 312 L 428 312", line: "dspSspBid" },
  // Winning response travels back along the same lines as the request.
  sspSite: { d: "M 572 300 L 658 300", line: "siteSsp" },
  siteAud: { d: "M 802 300 L 886 300", line: "audSite" },
};

const staticLines: FlowId[] = [
  "advDsp",
  "audSite",
  "siteSsp",
  "sspDspRequest",
  "dspSspBid",
  "dmpDsp",
  "advDmp",
  "audDmp",
];

const edgeLabels = [
  { text: "ЦА · ставка", x: 156, y: 284 },
  { text: "bid request", x: 385, y: 272 },
  { text: "ставка", x: 385, y: 330 },
  { text: "запрос", x: 615, y: 284 },
  { text: "визит", x: 844, y: 284 },
  { text: "данные бренда", x: 132, y: 106 },
  { text: "данные аудитории", x: 604, y: 26 },
];

const stages: { label: string; nodes: NodeId[]; flows: FlowId[]; info: string }[] = [
  {
    label: "01 / БРИФ",
    nodes: ["advertiser", "dsp"],
    flows: ["advDsp"],
    info: "Рекламодатель задаёт в Central DSP параметры ЦА, бюджет и ставку.",
  },
  {
    label: "02 / ВИЗИТ",
    nodes: ["audience", "site"],
    flows: ["audSite"],
    info: "Пользователь открывает страницу — появляется возможность показа.",
  },
  {
    label: "03 / ЗАПРОС",
    nodes: ["site", "ssp"],
    flows: ["siteSsp"],
    info: "Площадка передаёт в SSP запрос на показ с данными о пользователе.",
  },
  {
    label: "04 / BID REQUEST",
    nodes: ["ssp", "dsp"],
    flows: ["sspDspRequest"],
    info: "SSP отправляет запрос в Central DSP по протоколу OpenRTB.",
  },
  {
    label: "05 / ДАННЫЕ",
    nodes: ["dmp", "dsp"],
    flows: ["advDmp", "audDmp", "dmpDsp"],
    info: "DMP уточняет таргетинг сегментами аудитории и данными бренда.",
  },
  {
    label: "06 / СТАВКА",
    nodes: ["dsp", "ssp"],
    flows: ["dspSspBid"],
    info: "Central DSP оценивает показ под цель кампании и отвечает ставкой.",
  },
  {
    label: "07 / ПОКАЗ",
    nodes: ["ssp", "site", "audience"],
    flows: ["sspSite", "siteAud"],
    info: "Ставка выиграла — баннер показан нужному пользователю.",
  },
];

const benefits = [
  "Охват только нужной ЦА",
  "Прозрачная аналитика",
  "Видимость рекламы",
  "Вовлечённость пользователей",
];

type CardNode = {
  id: Exclude<NodeId, "advertiser" | "audience">;
  eyebrow: string;
  title: string;
  caption: string;
  x: number;
  y: number;
};

const cardNodes: CardNode[] = [
  { id: "dmp", eyebrow: "Платформа данных", title: "DMP", caption: "сегменты · профили", x: 270, y: 120 },
  { id: "dsp", eyebrow: "Покупка рекламы", title: "Central DSP", caption: "оценка · решение · ставка", x: 270, y: ROW_Y },
  { id: "ssp", eyebrow: "Продажа рекламы", title: "SSP", caption: "аукцион OpenRTB", x: 500, y: ROW_Y },
  { id: "site", eyebrow: "Площадка", title: "Сайт / приложение", caption: "контент · рекламный слот", x: 730, y: ROW_Y },
];

const roundNodes = [
  { id: "advertiser" as const, title: "Рекламодатель", caption: "бриф · бюджет", Icon: Gem, x: 62 },
  { id: "audience" as const, title: "Аудитория", caption: "нужная ЦА", Icon: Users, x: 938 },
];

const pos = (x: number, y: number) => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
});

export const ProgrammaticFlow = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setTick((t) => t + 1), STAGE_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const stageIndex = tick % stages.length;
  const stage = stages[stageIndex];
  const activeNodes: NodeId[] = reduceMotion ? [] : stage.nodes;
  const activeFlows: FlowId[] = reduceMotion ? [] : stage.flows;

  return (
    <section className="pb-28 lg:pb-32">
      <div className="container">
        <div role="figure" aria-label="Как работает программатик-закупка через Central DSP">
          <ol className="sr-only">
            {stages.map((s) => (
              <li key={s.label}>{s.info}</li>
            ))}
          </ol>

          <div className="mx-auto w-full max-w-[1000px]" aria-hidden="true">
            <DesktopDiagram activeNodes={activeNodes} activeFlows={activeFlows} reduceMotion={reduceMotion} />
            <MobileDiagram activeNodes={activeNodes} activeFlows={activeFlows} reduceMotion={reduceMotion} />
          </div>

          <div className="mx-auto mt-6 w-full max-w-2xl">
            <div
              className="bg-card flex min-h-[4.5rem] items-baseline gap-2.5 md:min-h-11 rounded-lg border px-4 py-2.5 shadow-sm md:items-center"
              aria-live="polite"
            >
              <StepDots active={reduceMotion ? -1 : stageIndex} />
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
                    ? "Бриф → визит → запрос в SSP → bid request → данные DMP → ставка → показ победителя."
                    : stage.info}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <ul className="mx-auto mt-8 flex max-w-[1000px] flex-wrap justify-center gap-x-8 gap-y-3">
          {benefits.map((benefit) => (
            <li key={benefit} className="text-muted-foreground flex items-center gap-2 text-sm">
              <Check className="text-foreground size-4 shrink-0" aria-hidden="true" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

type DiagramProps = {
  activeNodes: NodeId[];
  activeFlows: FlowId[];
  reduceMotion: boolean;
};

const DesktopDiagram = ({ activeNodes, activeFlows, reduceMotion }: DiagramProps) => {
  const activeLines = new Set(activeFlows.map((f) => flows[f].line));

  return (
    <div className="relative hidden w-full lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} fill="none" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <filter id="programmatic-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <g strokeWidth="1.5" strokeDasharray="4 4">
          {staticLines.map((id) => (
            <path
              key={id}
              d={flows[id].d}
              className={cn(
                "transition-colors duration-300",
                activeLines.has(id) || reduceMotion ? "stroke-foreground/45" : "stroke-foreground/15",
              )}
            />
          ))}
        </g>
        {activeFlows.map((id) =>
          Array.from({ length: PARTICLE_COUNT }, (_, i) => {
            const duration = flows[id].duration ?? PARTICLE_SPEED;
            return (
              <Particle
                key={`${id}-${i}`}
                path={flows[id].d}
                duration={duration}
                delay={(i * duration) / PARTICLE_COUNT}
              />
            );
          }),
        )}
      </svg>

      {edgeLabels.map((label) => (
        <span
          key={label.text}
          className="text-muted-foreground/80 bg-muted absolute -translate-x-1/2 -translate-y-1/2 px-1.5 font-mono text-[10px] tracking-wide whitespace-nowrap"
          style={pos(label.x, label.y)}
        >
          {label.text}
        </span>
      ))}

      {cardNodes.map((node) => (
        <div key={node.id}>
          <div className="absolute z-10 w-36 -translate-x-1/2 -translate-y-1/2" style={pos(node.x, node.y)}>
            <FlowCard node={node} active={activeNodes.includes(node.id)} reduceMotion={reduceMotion} />
          </div>
          <span
            className={cn(
              "text-muted-foreground absolute font-mono text-[11px] tracking-wide whitespace-nowrap",
              node.id === "dmp" ? "-translate-y-1/2" : "-translate-x-1/2",
            )}
            style={node.id === "dmp" ? pos(node.x + 84, node.y) : pos(node.x, node.y + 56)}
          >
            {node.caption}
          </span>
        </div>
      ))}

      {roundNodes.map((node) => (
        <div key={node.id}>
          <div className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={pos(node.x, ROW_Y)}>
            <RoundNode title={node.title} Icon={node.Icon} active={activeNodes.includes(node.id)} />
          </div>
          <span
            className="text-muted-foreground absolute -translate-x-1/2 font-mono text-[11px] tracking-wide whitespace-nowrap"
            style={pos(node.x, ROW_Y + 64)}
          >
            {node.caption}
          </span>
        </div>
      ))}
    </div>
  );
};

const node = (id: CardNode["id"]) => cardNodes.find((n) => n.id === id)!;

const MobileDiagram = ({ activeNodes, activeFlows, reduceMotion }: DiagramProps) => {
  const has = (f: FlowId) => activeFlows.includes(f);
  const direction = (down: boolean, up: boolean) => (down ? "down" : up ? "up" : null);

  return (
    <div className="flex flex-col items-center lg:hidden">
      <MobileRow>
        <MobileRoundCard title="Рекламодатель" caption="бриф · бюджет" Icon={Gem} active={activeNodes.includes("advertiser")} />
      </MobileRow>
      <VerticalConnector label="ЦА · ставка" direction={direction(has("advDsp"), false)} reduceMotion={reduceMotion} />

      <div className="flex w-full max-w-sm items-center gap-2">
        <div className="min-w-0 flex-[3]">
          <FlowCard node={node("dsp")} active={activeNodes.includes("dsp")} reduceMotion={reduceMotion} />
        </div>
        <HorizontalConnector active={has("dmpDsp")} reduceMotion={reduceMotion} />
        <div className="min-w-0 flex-[2]">
          <FlowCard node={node("dmp")} active={activeNodes.includes("dmp")} reduceMotion={reduceMotion} compact />
        </div>
      </div>
      <span className="text-muted-foreground mt-2 font-mono text-[11px] tracking-wide">
        {node("dsp").caption}
      </span>

      <VerticalConnector
        label={has("dspSspBid") ? "ставка" : "bid request"}
        direction={direction(has("dspSspBid"), has("sspDspRequest"))}
        reduceMotion={reduceMotion}
      />
      <MobileRow caption={node("ssp").caption}>
        <FlowCard node={node("ssp")} active={activeNodes.includes("ssp")} reduceMotion={reduceMotion} />
      </MobileRow>

      <VerticalConnector label="запрос" direction={direction(has("sspSite"), has("siteSsp"))} reduceMotion={reduceMotion} />
      <MobileRow caption={node("site").caption}>
        <FlowCard node={node("site")} active={activeNodes.includes("site")} reduceMotion={reduceMotion} />
      </MobileRow>

      <VerticalConnector label="визит" direction={direction(has("siteAud"), has("audSite"))} reduceMotion={reduceMotion} />
      <MobileRow>
        <MobileRoundCard title="Аудитория" caption="нужная ЦА" Icon={Users} active={activeNodes.includes("audience")} />
      </MobileRow>
    </div>
  );
};

const MobileRow = ({ children, caption }: { children: React.ReactNode; caption?: string }) => (
  <div className="flex w-full max-w-xs flex-col items-center">
    {children}
    {caption && (
      <span className="text-muted-foreground mt-2 font-mono text-[11px] tracking-wide">{caption}</span>
    )}
  </div>
);

const VerticalConnector = ({
  label,
  direction,
  reduceMotion,
}: {
  label: string;
  direction: "down" | "up" | null;
  reduceMotion: boolean;
}) => (
  <div className="relative my-3 flex h-12 w-full max-w-xs justify-center">
    <div
      className={cn(
        "absolute inset-y-0 left-1/2 border-l-[1.5px] border-dashed transition-colors duration-300",
        direction ? "border-foreground/45" : "border-foreground/15",
      )}
    />
    <span className="text-muted-foreground/80 absolute top-1/2 left-1/2 ml-3 -translate-y-1/2 font-mono text-[10px] tracking-wide whitespace-nowrap">
      {label}
    </span>
    {direction &&
      !reduceMotion &&
      Array.from({ length: PARTICLE_COUNT }, (_, i) => (
        <motion.span
          key={`${direction}-${i}`}
          className="bg-foreground/70 shadow-foreground/20 absolute left-1/2 -translate-x-1/2 rounded-full shadow-[0_0_8px_2px]"
          style={{ width: PARTICLE_SIZE * 2, height: PARTICLE_SIZE * 2 }}
          initial={{ top: direction === "down" ? "0%" : "100%", opacity: 0 }}
          animate={{
            top: direction === "down" ? ["0%", "100%"] : ["100%", "0%"],
            opacity: [0, 1, 1, 0],
          }}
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

const HorizontalConnector = ({ active, reduceMotion }: { active: boolean; reduceMotion: boolean }) => (
  <div className="relative h-px w-6 shrink-0">
    <div
      className={cn(
        "absolute inset-0 border-t-[1.5px] border-dashed transition-colors duration-300",
        active ? "border-foreground/45" : "border-foreground/15",
      )}
    />
    {active && !reduceMotion && (
      <motion.span
        className="bg-foreground/70 absolute top-1/2 -translate-y-1/2 rounded-full"
        style={{ width: PARTICLE_SIZE * 2, height: PARTICLE_SIZE * 2 }}
        animate={{ left: ["100%", "0%"], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      />
    )}
  </div>
);

const FlowCard = ({
  node,
  active,
  reduceMotion,
  compact,
}: {
  node: CardNode;
  active: boolean;
  reduceMotion: boolean;
  compact?: boolean;
}) => {
  const isCore = node.id === "dsp";
  return (
    <div
      className={cn(
        "flex h-20 w-full flex-col justify-center rounded-2xl border transition-all duration-300 max-lg:items-center max-lg:text-center",
        compact ? "p-3" : "p-4",
        isCore ? "bg-foreground text-background border-foreground shadow-xl" : "bg-card shadow-sm",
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
      <span className={cn("text-sm font-medium", !isCore && "text-foreground")}>{node.title}</span>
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

type IconType = typeof Gem;

const RoundNode = ({ title, Icon, active }: { title: string; Icon: IconType; active: boolean }) => (
  <div
    className={cn(
      "bg-card flex size-[104px] flex-col items-center justify-center gap-1.5 rounded-full border shadow-sm transition-all duration-300",
      active && "border-foreground/60 shadow-md",
    )}
  >
    <Icon className={cn("size-5 transition-colors duration-300", active ? "text-foreground" : "text-muted-foreground")} />
    <span className="text-foreground text-[11px] font-medium">{title}</span>
  </div>
);

const MobileRoundCard = ({
  title,
  caption,
  Icon,
  active,
}: {
  title: string;
  caption: string;
  Icon: IconType;
  active: boolean;
}) => (
  <div
    className={cn(
      "bg-card flex h-14 w-full items-center justify-center gap-2.5 rounded-full border px-5 shadow-sm transition-all duration-300",
      active && "border-foreground/60 shadow-md",
    )}
  >
    <Icon className={cn("size-4", active ? "text-foreground" : "text-muted-foreground")} />
    <span className="text-foreground text-sm font-medium">{title}</span>
    <span className="text-muted-foreground font-mono text-[11px]">· {caption}</span>
  </div>
);

const StepDots = ({ active }: { active: number }) => (
  <span className="flex shrink-0 gap-1 self-center" aria-hidden="true">
    {stages.map((s, i) => (
      <span
        key={s.label}
        className={cn(
          "h-1 rounded-full transition-all duration-300",
          i === active ? "bg-foreground w-3" : "bg-foreground/20 w-1",
        )}
      />
    ))}
  </span>
);

const Particle = ({ path, duration, delay }: { path: string; duration: number; delay: number }) => (
  <g>
    <circle r={PARTICLE_SIZE * 2.4} className="fill-foreground/40" opacity="0.4" filter="url(#programmatic-glow)">
      <animateMotion dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} />
    </circle>
    <circle r={PARTICLE_SIZE} className="fill-foreground/70">
      <animateMotion dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} />
    </circle>
  </g>
);
