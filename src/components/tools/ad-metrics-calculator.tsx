"use client";

import { useState } from "react";

import {
  CalculatorShell,
  CopyButton,
  CurrencySelect,
  NumberField,
  Notice,
  ResetButton,
  ResultCard,
  SegmentedTabs,
  SelectField,
  checkField,
  useCurrency,
} from "@/components/tools/fields";
import {
  calcBudgetForTarget,
  calcForecast,
  calcStats,
  cpcFromCpm,
  cpmFromCpc,
} from "@/lib/tools/calc/mediaMetrics";
import { formatMoney, formatNumber, formatPercent, formatRatio } from "@/lib/tools/format";

type Tab = "stats" | "forecast" | "budget";

const GOAL_LABELS = {
  cpa: { short: "CPA", name: "Конверсии" },
  cpl: { short: "CPL", name: "Заявки" },
  cpo: { short: "CPO", name: "Заказы" },
} as const;

type Goal = keyof typeof GOAL_LABELS;

const S0 = { spend: "", impressions: "", clicks: "", conversions: "", revenue: "" };
const F0 = { budget: "", price: "", ctr: "", cr: "" };
const B0 = { target: "", cpc: "", cr: "" };

export function AdMetricsCalculator() {
  const [currency, setCurrency] = useCurrency();
  const [tab, setTab] = useState<Tab>("stats");
  const [goal, setGoal] = useState<Goal>("cpa");
  const [s, setS] = useState(S0);
  const [f, setF] = useState(F0);
  const [model, setModel] = useState<"cpm" | "cpc">("cpm");
  const [b, setB] = useState(B0);

  const g = GOAL_LABELS[goal];
  const cur = currency === "RUB" ? "₽" : currency;

  const sc = {
    spend: checkField(s.spend, { required: true }),
    impressions: checkField(s.impressions),
    clicks: checkField(s.clicks),
    conversions: checkField(s.conversions),
    revenue: checkField(s.revenue),
  };
  const statsOk = sc.spend.value !== null && !Object.values(sc).some((c) => c.error);
  const stats = statsOk
    ? calcStats({
        spend: sc.spend.value ?? 0,
        impressions: sc.impressions.value ?? 0,
        clicks: sc.clicks.value ?? 0,
        conversions: sc.conversions.value ?? 0,
        revenue: sc.revenue.value,
      })
    : null;
  const statWarn: string[] = [];
  if ((sc.clicks.value ?? 0) > (sc.impressions.value ?? Infinity)) statWarn.push("Кликов больше, чем показов: проверьте данные.");
  if ((sc.conversions.value ?? 0) > (sc.clicks.value ?? Infinity)) statWarn.push("Конверсий больше, чем кликов: проверьте данные.");

  const fc = {
    budget: checkField(f.budget, { required: true }),
    price: checkField(f.price, { required: true }),
    ctr: checkField(f.ctr, { required: model === "cpm", max: 100 }),
    cr: checkField(f.cr, { required: true, max: 100 }),
  };
  const fcOk =
    fc.budget.value !== null && fc.price.value !== null && fc.cr.value !== null &&
    (model === "cpc" || fc.ctr.value !== null) &&
    !Object.values(fc).some((c) => c.error);
  const forecast = fcOk
    ? calcForecast({
        budget: fc.budget.value ?? 0,
        model,
        price: fc.price.value ?? 0,
        ctr: fc.ctr.value ?? 0,
        cr: fc.cr.value ?? 0,
      })
    : null;
  const converted =
    fc.price.value !== null && fc.ctr.value !== null && fc.ctr.value > 0
      ? model === "cpm"
        ? { label: "Эквивалент CPC", value: cpcFromCpm(fc.price.value, fc.ctr.value) }
        : { label: "Эквивалент CPM", value: cpmFromCpc(fc.price.value, fc.ctr.value) }
      : null;

  const bc = {
    target: checkField(b.target, { required: true }),
    cpc: checkField(b.cpc, { required: true }),
    cr: checkField(b.cr, { required: true, max: 100 }),
  };
  const bOk = Object.values(bc).every((c) => c.value !== null && !c.error);
  const budget = bOk ? calcBudgetForTarget(bc.target.value ?? 0, bc.cpc.value ?? 0, bc.cr.value ?? 0) : null;

  const reset = () => {
    setS(S0);
    setF(F0);
    setB(B0);
  };

  const copyText =
    tab === "stats" && stats
      ? `CTR ${formatPercent(stats.ctr)}, CPC ${formatMoney(stats.cpc, currency)}, CPM ${formatMoney(stats.cpm, currency)}, CR ${formatPercent(stats.cr)}, ${g.short} ${formatMoney(stats.cpa, currency)}`
      : tab === "forecast" && forecast
        ? `Показы ${formatNumber(forecast.impressions, 0)}, клики ${formatNumber(forecast.clicks, 0)}, ${g.name.toLowerCase()} ${formatNumber(forecast.conversions, 1)}, ${g.short} ${formatMoney(forecast.cpa, currency)}`
        : tab === "budget" && budget
          ? `Нужный бюджет: ${formatMoney(budget.budget, currency)} (${formatNumber(budget.clicks, 0)} кликов)`
          : "";

  return (
    <CalculatorShell
      actions={
        <>
          <CopyButton text={copyText} label="Копировать результат" disabled={!copyText} />
          <ResetButton onClick={reset} />
        </>
      }
    >
      <SegmentedTabs
        label="Режим расчёта"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "stats", label: "По статистике" },
          { value: "forecast", label: "Прогноз по бюджету" },
          { value: "budget", label: "Сколько нужно бюджета" },
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <CurrencySelect value={currency} onChange={setCurrency} />
        <SelectField
          label="Тип конверсии"
          value={goal}
          onValueChange={(v) => setGoal(v as Goal)}
          options={[
            { value: "cpa", label: "Действие (CPA)" },
            { value: "cpl", label: "Заявка (CPL)" },
            { value: "cpo", label: "Заказ (CPO)" },
          ]}
        />
      </div>

      {tab === "stats" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Расход" value={s.spend} onChange={(v) => setS({ ...s, spend: v })} error={sc.spend.error} suffix={cur} placeholder="10 000" />
            <NumberField label="Показы" value={s.impressions} onChange={(v) => setS({ ...s, impressions: v })} error={sc.impressions.error} placeholder="500 000" />
            <NumberField label="Клики" value={s.clicks} onChange={(v) => setS({ ...s, clicks: v })} error={sc.clicks.error} placeholder="5 000" />
            <NumberField label={g.name} value={s.conversions} onChange={(v) => setS({ ...s, conversions: v })} error={sc.conversions.error} placeholder="250" />
            <NumberField label="Выручка" optional value={s.revenue} onChange={(v) => setS({ ...s, revenue: v })} error={sc.revenue.error} suffix={cur} />
          </div>
          {statWarn.map((w) => <Notice key={w} tone="warn">{w}</Notice>)}
          {stats ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <ResultCard label="CTR" value={formatPercent(stats.ctr)} note="Клики к показам" />
              <ResultCard label="CPC" value={formatMoney(stats.cpc, currency)} note="Цена клика" />
              <ResultCard label="CPM" value={formatMoney(stats.cpm, currency)} note="Цена 1000 показов" />
              <ResultCard label="CR" value={formatPercent(stats.cr)} note="Конверсии к кликам" />
              <ResultCard label={g.short} value={formatMoney(stats.cpa, currency)} note={`Цена: ${g.name.toLowerCase()}`} />
              {stats.roas !== null ? <ResultCard label="ROAS" value={formatRatio(stats.roas)} /> : null}
            </div>
          ) : <Notice>Введите расход, остальное можно заполнять по мере наличия данных.</Notice>}
        </>
      ) : null}

      {tab === "forecast" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Бюджет" value={f.budget} onChange={(v) => setF({ ...f, budget: v })} error={fc.budget.error} suffix={cur} placeholder="100 000" />
            <SelectField label="Модель закупки" value={model} onValueChange={(v) => setModel(v as "cpm" | "cpc")} options={[{ value: "cpm", label: "Оплата за показы (CPM)" }, { value: "cpc", label: "Оплата за клики (CPC)" }]} />
            <NumberField label={model === "cpm" ? "Цена CPM" : "Цена клика CPC"} value={f.price} onChange={(v) => setF({ ...f, price: v })} error={fc.price.error} suffix={cur} />
            <NumberField label="CTR" optional={model === "cpc"} value={f.ctr} onChange={(v) => setF({ ...f, ctr: v })} error={fc.ctr.error} suffix="%" placeholder="1" />
            <NumberField label="CR (клик в конверсию)" value={f.cr} onChange={(v) => setF({ ...f, cr: v })} error={fc.cr.error} suffix="%" placeholder="5" />
          </div>
          {forecast ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {forecast.impressions !== null ? <ResultCard label="Показы" value={formatNumber(forecast.impressions, 0)} /> : null}
              <ResultCard label="Клики" value={formatNumber(forecast.clicks, 0)} />
              <ResultCard label={g.name} value={formatNumber(forecast.conversions, 1)} />
              <ResultCard label={g.short} value={formatMoney(forecast.cpa, currency)} />
              {model === "cpm" ? <ResultCard label="CPC" value={formatMoney(forecast.cpc, currency)} /> : null}
              {converted ? <ResultCard label={converted.label} value={formatMoney(converted.value, currency)} /> : null}
            </div>
          ) : <Notice>Заполните бюджет, цену, CTR (для CPM) и CR.</Notice>}
        </>
      ) : null}

      {tab === "budget" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <NumberField label={`Цель: ${g.name.toLowerCase()}`} value={b.target} onChange={(v) => setB({ ...b, target: v })} error={bc.target.error} placeholder="100" />
            <NumberField label="Цена клика CPC" value={b.cpc} onChange={(v) => setB({ ...b, cpc: v })} error={bc.cpc.error} suffix={cur} />
            <NumberField label="CR" value={b.cr} onChange={(v) => setB({ ...b, cr: v })} error={bc.cr.error} suffix="%" placeholder="5" />
          </div>
          {budget ? (
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Нужный бюджет" value={formatMoney(budget.budget, currency)} tone="good" />
              <ResultCard label="Нужно кликов" value={formatNumber(budget.clicks, 0)} />
            </div>
          ) : <Notice>Укажите цель, цену клика и конверсию.</Notice>}
        </>
      ) : null}
    </CalculatorShell>
  );
}
