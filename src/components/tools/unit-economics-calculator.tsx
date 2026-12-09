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
  checkField,
  useCurrency,
} from "@/components/tools/fields";
import { calcUnitEconomics, UNIT_ECONOMICS_CONFIG } from "@/lib/tools/calc/unitEconomics";
import { formatMoney, formatNumber, formatRatio } from "@/lib/tools/format";

const INITIAL = {
  spend: "",
  customers: "",
  aov: "",
  margin: "",
  purchases: "",
  lifetime: "",
  target: String(UNIT_ECONOMICS_CONFIG.targetLtvCac),
};

export function UnitEconomicsCalculator() {
  const [currency, setCurrency] = useCurrency();
  const [f, setF] = useState(INITIAL);
  const set = (k: keyof typeof INITIAL) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const cur = currency === "RUB" ? "₽" : currency;

  const c = {
    spend: checkField(f.spend, { required: true }),
    customers: checkField(f.customers, { required: true }),
    aov: checkField(f.aov, { required: true }),
    margin: checkField(f.margin, { required: true, max: 100 }),
    purchases: checkField(f.purchases, { required: true }),
    lifetime: checkField(f.lifetime),
    target: checkField(f.target, { required: true }),
  };
  const ok =
    c.spend.value !== null && c.customers.value !== null && c.aov.value !== null &&
    c.margin.value !== null && c.purchases.value !== null && c.target.value !== null &&
    !Object.values(c).some((x) => x.error);

  const r = ok
    ? calcUnitEconomics({
        marketingSpend: c.spend.value ?? 0,
        newCustomers: c.customers.value ?? 0,
        aov: c.aov.value ?? 0,
        grossMarginPct: c.margin.value ?? 0,
        purchasesPerCustomer: c.purchases.value ?? 0,
        lifetimeMonths: c.lifetime.value,
        targetLtvCac: c.target.value ?? UNIT_ECONOMICS_CONFIG.targetLtvCac,
      })
    : null;

  const status =
    r?.ltvCac == null
      ? null
      : r.ltvCac < UNIT_ECONOMICS_CONFIG.riskyLtvCac
        ? { text: "Убыточно: клиент приносит меньше, чем стоит", tone: "bad" as const }
        : r.ltvCac < (c.target.value ?? UNIT_ECONOMICS_CONFIG.targetLtvCac)
          ? { text: "На грани: запас прочности невелик", tone: "default" as const }
          : { text: "Ориентир здоровой модели достигнут", tone: "good" as const };

  const copyText = r
    ? `CAC ${formatMoney(r.cac, currency)}, LTV ${formatMoney(r.ltv, currency)}, LTV/CAC ${formatRatio(r.ltvCac)}, макс. CAC ${formatMoney(r.maxCac, currency)}`
    : "";

  return (
    <CalculatorShell
      actions={
        <>
          <CopyButton text={copyText} label="Копировать результат" disabled={!r} />
          <ResetButton onClick={() => setF(INITIAL)} />
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <CurrencySelect value={currency} onChange={setCurrency} />
        <div className="hidden sm:block" />
        <NumberField label="Маркетинговые расходы" value={f.spend} onChange={set("spend")} error={c.spend.error} suffix={cur} placeholder="300 000" />
        <NumberField label="Новых клиентов" value={f.customers} onChange={set("customers")} error={c.customers.error} placeholder="150" />
        <NumberField label="Средний чек" value={f.aov} onChange={set("aov")} error={c.aov.error} suffix={cur} placeholder="4 000" />
        <NumberField label="Валовая маржа" value={f.margin} onChange={set("margin")} error={c.margin.error} suffix="%" placeholder="40" />
        <NumberField label="Покупок на клиента" value={f.purchases} onChange={set("purchases")} error={c.purchases.error} placeholder="3" />
        <NumberField label="Срок жизни клиента" optional value={f.lifetime} onChange={set("lifetime")} error={c.lifetime.error} suffix="мес." hint="Нужен для расчёта окупаемости" />
        <NumberField label="Целевой LTV/CAC" value={f.target} onChange={set("target")} error={c.target.error} hint="Ориентир, зависит от отрасли" />
      </div>

      {r ? (
        <div className="flex flex-col gap-4">
          {status ? <Notice tone={status.tone === "bad" ? "warn" : "info"}>{status.text}</Notice> : null}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <ResultCard label="CAC" value={formatMoney(r.cac, currency)} note="Стоимость привлечения клиента" />
            <ResultCard label="LTV" value={formatMoney(r.ltv, currency)} note="По валовой прибыли, не по выручке" />
            <ResultCard label="LTV/CAC" value={formatRatio(r.ltvCac)} tone={status?.tone} />
            <ResultCard label="Прибыль с клиента" value={formatMoney(r.profitPerCustomer, currency)} tone={(r.profitPerCustomer ?? 0) >= 0 ? "good" : "bad"} />
            <ResultCard label="Прибыль с первой покупки" value={formatMoney(r.firstPurchaseProfit, currency)} tone={(r.firstPurchaseProfit ?? 0) >= 0 ? "good" : "bad"} />
            <ResultCard label="Макс. допустимый CAC" value={formatMoney(r.maxCac, currency)} note={`При LTV/CAC = ${formatNumber(c.target.value, 1)}`} />
            <ResultCard label="Break-even ROAS" value={formatRatio(r.breakEvenRoas)} note="Для первой покупки" />
            {r.paybackMonths !== null ? <ResultCard label="Окупаемость" value={`${formatNumber(r.paybackMonths, 1)} мес.`} /> : null}
          </div>
        </div>
      ) : (
        <Notice>Заполните обязательные поля, расчёт появится автоматически.</Notice>
      )}
    </CalculatorShell>
  );
}
