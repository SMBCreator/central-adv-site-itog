"use client";

import { useMemo, useState } from "react";

import {
  CalculatorShell,
  CopyButton,
  CurrencySelect,
  NumberField,
  Notice,
  ResetButton,
  ResultCard,
  checkField,
  useCurrency,
} from "@/components/tools/fields";
import { calcRoi } from "@/lib/tools/calc/roi";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatRatio,
} from "@/lib/tools/format";

const INITIAL = {
  revenue: "",
  adSpend: "",
  cogs: "",
  otherCosts: "",
  impressions: "",
  clicks: "",
  orders: "",
};

export function RoiCalculator() {
  const [currency, setCurrency] = useCurrency();
  const [f, setF] = useState(INITIAL);
  const set = (k: keyof typeof INITIAL) => (v: string) =>
    setF((p) => ({ ...p, [k]: v }));

  const checks = {
    revenue: checkField(f.revenue, { required: true }),
    adSpend: checkField(f.adSpend, { required: true }),
    cogs: checkField(f.cogs),
    otherCosts: checkField(f.otherCosts),
    impressions: checkField(f.impressions),
    clicks: checkField(f.clicks),
    orders: checkField(f.orders),
  };

  const ready = checks.revenue.value !== null && checks.adSpend.value !== null;
  const hasError = Object.values(checks).some((c) => c.error);

  const result = useMemo(() => {
    if (!ready || hasError) return null;
    return calcRoi({
      revenue: checks.revenue.value ?? 0,
      adSpend: checks.adSpend.value ?? 0,
      cogs: checks.cogs.value ?? 0,
      otherCosts: checks.otherCosts.value ?? 0,
      impressions: checks.impressions.value,
      clicks: checks.clicks.value,
      orders: checks.orders.value,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, ready, hasError]);

  const copyText = result
    ? [
        `Чистая прибыль: ${formatMoney(result.profit, currency)}`,
        `ROI: ${formatPercent(result.roi)}`,
        `ROMI: ${formatPercent(result.romi)}`,
        `ROAS: ${formatRatio(result.roas)} (${formatPercent(result.roasPercent, 0)})`,
        `ДРР: ${formatPercent(result.drr)}`,
        result.breakEvenRoas !== null
          ? `Break-even ROAS: ${formatRatio(result.breakEvenRoas)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <CalculatorShell
      actions={
        <>
          <CopyButton text={copyText} label="Копировать результат" disabled={!result} />
          <ResetButton onClick={() => setF(INITIAL)} />
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <CurrencySelect value={currency} onChange={setCurrency} />
        <div className="hidden sm:block" />
        <NumberField label="Выручка" value={f.revenue} onChange={set("revenue")} error={checks.revenue.error} suffix={currency === "RUB" ? "₽" : currency} placeholder="500 000" />
        <NumberField label="Рекламный бюджет" value={f.adSpend} onChange={set("adSpend")} error={checks.adSpend.error} suffix={currency === "RUB" ? "₽" : currency} placeholder="100 000" />
        <NumberField label="Себестоимость" optional value={f.cogs} onChange={set("cogs")} error={checks.cogs.error} suffix={currency === "RUB" ? "₽" : currency} placeholder="250 000" />
        <NumberField label="Прочие расходы" optional value={f.otherCosts} onChange={set("otherCosts")} error={checks.otherCosts.error} hint="Агентство, креативы, сервисы" suffix={currency === "RUB" ? "₽" : currency} />
      </div>

      <details className="group">
        <summary className="font-medeo text-foreground focus-visible:ring-ring cursor-pointer rounded-lg py-2 text-sm outline-none focus-visible:ring-2">
          Статистика кампании (необязательно)
        </summary>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <NumberField label="Показы" value={f.impressions} onChange={set("impressions")} error={checks.impressions.error} />
          <NumberField label="Клики" value={f.clicks} onChange={set("clicks")} error={checks.clicks.error} />
          <NumberField label="Заказы" value={f.orders} onChange={set("orders")} error={checks.orders.error} />
        </div>
      </details>

      {result ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <ResultCard label="Чистая прибыль" value={formatMoney(result.profit, currency)} tone={result.pays ? "good" : "bad"} note={result.pays ? "Окупается" : "Не окупается"} className="col-span-2 lg:col-span-1" />
            <ResultCard label="ROI" value={formatPercent(result.roi)} note="Прибыль к полным затратам" />
            <ResultCard label="ROMI" value={formatPercent(result.romi)} note="Маржа к маркетинговым затратам" />
            <ResultCard label="ROAS" value={formatRatio(result.roas)} note={result.roasPercent !== null ? `${formatPercent(result.roasPercent, 0)} от бюджета` : undefined} />
            <ResultCard label="ДРР" value={formatPercent(result.drr)} note="Доля бюджета в выручке" />
            <ResultCard
              label="Break-even ROAS"
              value={result.breakEvenImpossible ? "—" : formatRatio(result.breakEvenRoas)}
              note={result.breakEvenImpossible ? "Невозможно: товар убыточен до рекламы" : "Минимум для нулевой прибыли"}
            />
          </div>
          {result.ctr !== null || result.cpc !== null || result.cpm !== null || result.cr !== null || result.cpo !== null ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {result.ctr !== null ? <ResultCard label="CTR" value={formatPercent(result.ctr)} /> : null}
              {result.cpc !== null ? <ResultCard label="CPC" value={formatMoney(result.cpc, currency)} /> : null}
              {result.cpm !== null ? <ResultCard label="CPM" value={formatMoney(result.cpm, currency)} /> : null}
              {result.cr !== null ? <ResultCard label="CR" value={formatPercent(result.cr)} /> : null}
              {result.cpo !== null ? <ResultCard label="CPO" value={formatMoney(result.cpo, currency)} /> : null}
            </div>
          ) : null}
          <p className="text-muted-foreground text-[13px]">
            Маржа товара: {formatNumber(result.margin, 1)}&nbsp;%. Деление на ноль показывается как «—».
          </p>
        </div>
      ) : (
        <Notice>Введите выручку и рекламный бюджет, результат посчитается автоматически.</Notice>
      )}
    </CalculatorShell>
  );
}
