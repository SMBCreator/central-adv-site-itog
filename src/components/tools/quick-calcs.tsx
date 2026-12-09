"use client";

import { useState } from "react";

import {
  CopyButton,
  NumberField,
  ResetButton,
  ResultCard,
  SegmentedTabs,
  checkField,
} from "@/components/tools/fields";
import { formatMoney, formatPercent, formatRatio } from "@/lib/tools/format";

type FieldDef = { key: string; label: string; suffix?: string; placeholder?: string };

type QuickCalc = {
  id: string;
  tab: string;
  title: string;
  formula: string;
  fields: FieldDef[];
  compute: (v: Record<string, number>) => { value: string; note?: string } | null;
};

const div = (a: number, b: number) => (b > 0 ? a / b : null);

const CALCS: Record<string, QuickCalc> = {
  ctr: {
    id: "ctr",
    tab: "CTR",
    title: "CTR — кликабельность",
    formula: "Клики ÷ Показы × 100%",
    fields: [
      { key: "clicks", label: "Клики", placeholder: "5 000" },
      { key: "impressions", label: "Показы", placeholder: "500 000" },
    ],
    compute: ({ clicks, impressions }) => {
      const r = div(clicks, impressions);
      return r === null ? null : { value: formatPercent(r * 100), note: "Доля показов, закончившихся кликом" };
    },
  },
  cpc: {
    id: "cpc",
    tab: "CPC",
    title: "CPC — цена клика",
    formula: "Расход ÷ Клики",
    fields: [
      { key: "spend", label: "Расход", suffix: "₽", placeholder: "10 000" },
      { key: "clicks", label: "Клики", placeholder: "5 000" },
    ],
    compute: ({ spend, clicks }) => {
      const r = div(spend, clicks);
      return r === null ? null : { value: formatMoney(r, "RUB"), note: "Средняя цена одного клика" };
    },
  },
  cpm: {
    id: "cpm",
    tab: "CPM",
    title: "CPM — цена 1000 показов",
    formula: "Расход ÷ Показы × 1000",
    fields: [
      { key: "spend", label: "Расход", suffix: "₽", placeholder: "10 000" },
      { key: "impressions", label: "Показы", placeholder: "500 000" },
    ],
    compute: ({ spend, impressions }) => {
      const r = div(spend, impressions);
      return r === null ? null : { value: formatMoney(r * 1000, "RUB"), note: "Стоимость тысячи показов" };
    },
  },
  cr: {
    id: "cr",
    tab: "CR",
    title: "CR — конверсия",
    formula: "Конверсии ÷ Посетители (клики) × 100%",
    fields: [
      { key: "conversions", label: "Конверсии", placeholder: "250" },
      { key: "visitors", label: "Клики или визиты", placeholder: "5 000" },
    ],
    compute: ({ conversions, visitors }) => {
      const r = div(conversions, visitors);
      return r === null ? null : { value: formatPercent(r * 100), note: "Доля посетителей, совершивших действие" };
    },
  },
  cpa: {
    id: "cpa",
    tab: "CPA / CPL",
    title: "CPA / CPL — цена действия или заявки",
    formula: "Расход ÷ Конверсии",
    fields: [
      { key: "spend", label: "Расход", suffix: "₽", placeholder: "10 000" },
      { key: "conversions", label: "Конверсии или заявки", placeholder: "250" },
    ],
    compute: ({ spend, conversions }) => {
      const r = div(spend, conversions);
      return r === null ? null : { value: formatMoney(r, "RUB"), note: "Цена одного целевого действия" };
    },
  },
  roas: {
    id: "roas",
    tab: "ROAS",
    title: "ROAS — отдача от рекламы",
    formula: "Выручка ÷ Расход",
    fields: [
      { key: "revenue", label: "Выручка", suffix: "₽", placeholder: "500 000" },
      { key: "spend", label: "Расход", suffix: "₽", placeholder: "100 000" },
    ],
    compute: ({ revenue, spend }) => {
      const r = div(revenue, spend);
      return r === null ? null : { value: formatRatio(r), note: `${formatPercent(r * 100, 0)} от вложенного вернулось выручкой` };
    },
  },
  roi: {
    id: "roi",
    tab: "ROI",
    title: "ROI — рентабельность вложений",
    formula: "(Прибыль − Расход) ÷ Расход × 100%",
    fields: [
      { key: "profit", label: "Прибыль или выручка", suffix: "₽", placeholder: "500 000" },
      { key: "spend", label: "Затраты", suffix: "₽", placeholder: "100 000" },
    ],
    compute: ({ profit, spend }) => {
      const r = div(profit - spend, spend);
      return r === null ? null : { value: formatPercent(r * 100), note: "Ниже нуля — вложения не окупились" };
    },
  },
  drr: {
    id: "drr",
    tab: "ДРР",
    title: "ДРР — доля рекламных расходов",
    formula: "Расход ÷ Выручка × 100%",
    fields: [
      { key: "spend", label: "Расход", suffix: "₽", placeholder: "100 000" },
      { key: "revenue", label: "Выручка", suffix: "₽", placeholder: "500 000" },
    ],
    compute: ({ spend, revenue }) => {
      const r = div(spend, revenue);
      return r === null ? null : { value: formatPercent(r * 100), note: "Какую часть выручки съедает реклама" };
    },
  },
  cac: {
    id: "cac",
    tab: "CAC",
    title: "CAC — цена привлечения клиента",
    formula: "Расходы на привлечение ÷ Новые клиенты",
    fields: [
      { key: "spend", label: "Расходы на привлечение", suffix: "₽", placeholder: "100 000" },
      { key: "customers", label: "Новые клиенты", placeholder: "80" },
    ],
    compute: ({ spend, customers }) => {
      const r = div(spend, customers);
      return r === null ? null : { value: formatMoney(r, "RUB"), note: "Во сколько обходится один новый клиент" };
    },
  },
  aov: {
    id: "aov",
    tab: "Средний чек",
    title: "AOV — средний чек",
    formula: "Выручка ÷ Количество заказов",
    fields: [
      { key: "revenue", label: "Выручка", suffix: "₽", placeholder: "500 000" },
      { key: "orders", label: "Заказы", placeholder: "250" },
    ],
    compute: ({ revenue, orders }) => {
      const r = div(revenue, orders);
      return r === null ? null : { value: formatMoney(r, "RUB"), note: "Средняя сумма одного заказа" };
    },
  },
  ltv: {
    id: "ltv",
    tab: "LTV",
    title: "LTV — ценность клиента",
    formula: "Средний чек × Покупок за период × Маржа",
    fields: [
      { key: "aov", label: "Средний чек", suffix: "₽", placeholder: "2 000" },
      { key: "purchases", label: "Покупок на клиента", placeholder: "3" },
      { key: "margin", label: "Маржинальность", suffix: "%", placeholder: "40" },
    ],
    compute: ({ aov, purchases, margin }) => {
      if (margin > 100) return null;
      return { value: formatMoney(aov * purchases * (margin / 100), "RUB"), note: "Валовая прибыль с одного клиента" };
    },
  },
  breakeven: {
    id: "breakeven",
    tab: "Break-even ROAS",
    title: "Break-even ROAS — порог окупаемости",
    formula: "100% ÷ Маржинальность",
    fields: [{ key: "margin", label: "Маржинальность", suffix: "%", placeholder: "40" }],
    compute: ({ margin }) => {
      if (margin <= 0 || margin > 100) return null;
      return { value: formatRatio(100 / margin), note: "Ниже этого ROAS реклама работает в минус" };
    },
  },
  uplift: {
    id: "uplift",
    tab: "Прирост",
    title: "Прирост конверсии (uplift)",
    formula: "(CR B − CR A) ÷ CR A × 100%",
    fields: [
      { key: "a", label: "CR варианта A", suffix: "%", placeholder: "3" },
      { key: "b", label: "CR варианта B", suffix: "%", placeholder: "3,6" },
    ],
    compute: ({ a, b }) => {
      const r = div(b - a, a);
      return r === null ? null : { value: formatPercent(r * 100), note: "Относительное изменение варианта B к A" };
    },
  },
};

const SETS: Record<string, string[]> = {
  "ad-metrics-calculator": ["ctr", "cpc", "cpm", "cr", "cpa", "roas"],
  "roi-calculator": ["roas", "roi", "drr", "breakeven", "cpa"],
  "unit-economics-calculator": ["cac", "aov", "ltv", "breakeven", "drr"],
  "ab-test-calculator": ["cr", "uplift", "ctr"],
  "utm-generator": ["ctr", "cpc", "cr"],
};

export function QuickCalcs({ slug }: { slug: string }) {
  const ids = SETS[slug];
  const [active, setActive] = useState(ids?.[0] ?? "ctr");
  const [values, setValues] = useState<Record<string, Record<string, string>>>({});

  if (!ids) return null;
  const calc = CALCS[active];
  const raw = values[active] ?? {};

  const checks = calc.fields.map((f) => checkField(raw[f.key] ?? "", { required: true }));
  const ready = checks.every((c) => c.value !== null && !c.error);
  const result = ready
    ? calc.compute(Object.fromEntries(calc.fields.map((f, i) => [f.key, checks[i].value ?? 0])))
    : null;

  const set = (key: string) => (v: string) =>
    setValues((p) => ({ ...p, [active]: { ...p[active], [key]: v } }));

  return (
    <section
      aria-labelledby="quick-calcs-title"
      className="border-border bg-card mt-6 flex flex-col gap-6 rounded-3xl border p-5 sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 id="quick-calcs-title" className="font-display text-2xl leading-tight sm:text-3xl">
          Быстрые расчёты
        </h2>
        <p className="font-medeo text-muted-foreground max-w-2xl text-[15px] leading-relaxed text-pretty">
          Простые метрики без отдельной страницы: выберите показатель и введите два-три числа.
        </p>
      </div>

      <SegmentedTabs
        label="Выбор показателя"
        value={active}
        onChange={setActive}
        tabs={ids.map((id) => ({ value: id, label: CALCS[id].tab }))}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,18rem)] lg:items-start">
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="font-display text-lg leading-snug">{calc.title}</h3>
            <p className="font-ui text-muted-foreground mt-1 text-[13px]">{calc.formula}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {calc.fields.map((f, i) => (
              <NumberField
                key={`${active}-${f.key}`}
                label={f.label}
                suffix={f.suffix}
                placeholder={f.placeholder}
                value={raw[f.key] ?? ""}
                onChange={set(f.key)}
                error={checks[i].error && (raw[f.key] ?? "") !== "" ? checks[i].error : null}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <ResultCard
            label={calc.tab}
            value={result ? result.value : "—"}
            note={result?.note ?? "Заполните поля, чтобы получить результат"}
          />
          <div className="grid grid-cols-1 gap-3 min-[480px]:flex min-[480px]:flex-wrap [&>*]:w-full min-[480px]:[&>*]:w-auto">
            <CopyButton text={result ? `${calc.tab}: ${result.value}` : ""} label="Копировать" disabled={!result} />
            <ResetButton onClick={() => setValues((p) => ({ ...p, [active]: {} }))} />
          </div>
        </div>
      </div>
    </section>
  );
}

export const QUICK_CALC_SLUGS = Object.keys(SETS);
