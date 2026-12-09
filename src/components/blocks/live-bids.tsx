"use client";

import { useEffect, useRef, useState } from "react";

import { Check, Circle, Minus } from "lucide-react";

import { DashedLine } from "@/components/dashed-line";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ENVIRONMENTS = ["Display", "Video", "CTV", "In-App", "Native"];
const GEO = ["Москва", "СПб", "Казань", "Минск", "Екб", "Новосиб.", "Краснодар"];
const KPI = ["CPA", "CPC", "CPV", "CPM"];

const facts = [
  { value: "1", unit: "млрд+", label: "показов в месяц" },
  { value: "30+", label: "SSP напрямую по OpenRTB" },
  { value: "11 000+", label: "кампаний для 200+ рекламодателей" },
];

type Outcome = "win" | "lose" | "filtered";

type BidRow = {
  key: number;
  time: string;
  ssp: string;
  env: string;
  geo: string;
  score: string;
  bid: string;
  kpi: string;
  outcome: Outcome;
};

const OUTCOME_LABEL: Record<Outcome, string> = {
  win: "win",
  lose: "outbid",
  filtered: "filtered",
};

const pad = (n: number) => String(n).padStart(2, "0");

const clock = (d: Date) =>
  `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function randomRow(key: number): BidRow {
  const roll = Math.random();
  const outcome: Outcome =
    roll < 0.58 ? "win" : roll < 0.92 ? "lose" : "filtered";
  const filtered = outcome === "filtered";
  return {
    key,
    time: clock(new Date()),
    ssp: `SSP ${pad(1 + Math.floor(Math.random() * 32))}`,
    env: pick(ENVIRONMENTS),
    geo: pick(GEO),
    score: filtered ? "—" : (0.42 + Math.random() * 0.5).toFixed(2),
    bid: filtered ? "—" : String(Math.round(38 + Math.random() * 240)),
    kpi: pick(KPI),
    outcome,
  };
}

// Stable rows for SSR; replaced by the ticking feed after mount.
const SEED: BidRow[] = [
  { key: 0, time: "10:42:01", ssp: "SSP 07", env: "Video", geo: "Москва", score: "0.81", bid: "112", kpi: "CPV", outcome: "win" },
  { key: 1, time: "10:42:01", ssp: "SSP 19", env: "Display", geo: "СПб", score: "0.64", bid: "48", kpi: "CPC", outcome: "lose" },
  { key: 2, time: "10:42:02", ssp: "SSP 03", env: "In-App", geo: "Казань", score: "0.77", bid: "71", kpi: "CPA", outcome: "win" },
  { key: 3, time: "10:42:02", ssp: "SSP 24", env: "Native", geo: "Минск", score: "—", bid: "—", kpi: "CPM", outcome: "filtered" },
  { key: 4, time: "10:42:03", ssp: "SSP 11", env: "CTV", geo: "Екб", score: "0.86", bid: "230", kpi: "CPM", outcome: "win" },
  { key: 5, time: "10:42:03", ssp: "SSP 28", env: "Display", geo: "Краснодар", score: "0.58", bid: "42", kpi: "CPC", outcome: "lose" },
  { key: 6, time: "10:42:04", ssp: "SSP 15", env: "Video", geo: "Новосиб.", score: "0.73", bid: "96", kpi: "CPV", outcome: "win" },
];

const GRID =
  "grid grid-cols-[minmax(0,1fr)_44px_80px_84px] gap-3 sm:grid-cols-[64px_minmax(0,1fr)_48px_88px_92px]";

export const LiveBids = () => {
  return (
    <section id="live-bids" className="pb-28 lg:pb-32">
      <div className="container">
        <div className="relative flex items-center justify-center">
          <DashedLine className="text-muted-foreground" />
          <span className="bg-muted text-muted-foreground absolute px-3 font-mono text-sm font-medium tracking-wide max-md:hidden">
            ОДНА СТАВКА. ОДНО РЕШЕНИЕ.
          </span>
        </div>

        <div className="mt-10 flex flex-col gap-10 lg:mt-24 lg:flex-row lg:items-center lg:gap-16">
          <div className="flex flex-col gap-8 lg:max-w-sm">
            <div>
              <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                Решение по каждому показу
              </h2>
              <p className="text-muted-foreground mt-4 leading-snug">
                Модель оценивает вероятность результата до ставки и отсекает
                показы без шанса на конверсию.
              </p>
            </div>

            <dl className="flex flex-col">
              {facts.map((fact) => (
                <div key={fact.label} className="relative py-4">
                  <DashedLine className="absolute inset-x-0 top-0" />
                  <dt className="text-muted-foreground text-sm">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 flex items-baseline gap-2">
                    <span className="font-pixel text-3xl">{fact.value}</span>
                    {"unit" in fact && (
                      <span className="font-display text-2xl font-bold tracking-tight">
                        {fact.unit}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <BidFeed className="flex-1" />
        </div>
      </div>
    </section>
  );
};

const BidFeed = ({ className }: { className?: string }) => {
  const [rows, setRows] = useState<BidRow[]>(SEED);
  const keyRef = useRef(100);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRows(Array.from({ length: SEED.length }, (_, i) => randomRow(i)));
    const timer = setInterval(() => {
      keyRef.current += 1;
      const row = randomRow(keyRef.current);
      setRows((prev) =>
        prev.some((r) => r.key === row.key) ? prev : [...prev.slice(1), row],
      );
    }, 1900);
    return () => clearInterval(timer);
  }, []);

  return (
    <Card
      className={cn("overflow-hidden rounded-3xl font-mono text-xs", className)}
      aria-label="Иллюстративный поток решений платформы"
    >
      <div className="flex items-center justify-between gap-4 border-b px-5 py-3.5">
        <span className="flex items-center gap-2 font-medium">
          <span className="relative flex size-2" aria-hidden>
            <span className="bg-foreground/40 absolute inline-flex size-full animate-ping rounded-full motion-reduce:animate-none" />
            <span className="bg-foreground relative inline-flex size-2 rounded-full" />
          </span>
          <span className="font-pixel text-sm">central bid-log --follow</span>
        </span>
        <span className="text-muted-foreground text-[11px] tracking-wide uppercase">
          иллюстрация
        </span>
      </div>

      <div
        className={cn(
          GRID,
          "bg-muted/50 text-muted-foreground border-b px-5 py-2.5 text-[10px] tracking-wider uppercase",
        )}
      >
        <span className="hidden sm:block">time</span>
        <span>ssp · env</span>
        <span>score</span>
        <span>bid</span>
        <span>result</span>
      </div>

      <ul aria-live="off">
        {rows.map((row, i) => (
          <li
            key={row.key}
            className={cn(
              GRID,
              "relative items-center px-5 py-3",
              i === rows.length - 1 &&
                "animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none",
            )}
          >
            {i > 0 && <DashedLine className="absolute inset-x-5 top-0 w-auto" />}
            <span className="text-muted-foreground hidden tabular-nums sm:block">
              {row.time}
            </span>
            <span className="min-w-0 truncate">
              {row.ssp}{" "}
              <span className="text-muted-foreground">· {row.env}</span>
            </span>
            <span className="tabular-nums">{row.score}</span>
            <span className="tabular-nums">
              {row.bid}
              {row.bid !== "—" && (
                <>
                  {" ₽ "}
                  <span className="text-muted-foreground">{row.kpi}</span>
                </>
              )}
            </span>
            <span
              className={cn(
                "flex items-center gap-1.5 truncate",
                row.outcome === "win"
                  ? "text-foreground font-semibold"
                  : "text-muted-foreground",
              )}
            >
              {row.outcome === "win" ? (
                <Check className="size-3.5 stroke-3" aria-hidden />
              ) : row.outcome === "filtered" ? (
                <Circle className="size-3" aria-hidden />
              ) : (
                <Minus className="size-3.5" aria-hidden />
              )}
              {OUTCOME_LABEL[row.outcome]}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
