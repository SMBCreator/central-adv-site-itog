"use client";

import { useState } from "react";

import {
  CalculatorShell,
  CopyButton,
  NumberField,
  Notice,
  ResetButton,
  ResultCard,
  SegmentedTabs,
  SelectField,
  checkField,
} from "@/components/tools/fields";
import { calcAbTest, calcSampleSize } from "@/lib/tools/calc/abtest";
import { formatNumber, formatPercent } from "@/lib/tools/format";

type Tab = "check" | "sample";

const CONF = [
  { value: "90", label: "90%" },
  { value: "95", label: "95%" },
  { value: "99", label: "99%" },
];

const C0 = { vA: "", cA: "", vB: "", cB: "" };
const S0 = { base: "", mde: "", traffic: "" };

export function AbTestCalculator() {
  const [tab, setTab] = useState<Tab>("check");
  const [conf, setConf] = useState("95");
  const [power, setPower] = useState("80");
  const [c, setC] = useState(C0);
  const [s, setS] = useState(S0);

  const cc = {
    vA: checkField(c.vA, { required: true, min: 1 }),
    cA: checkField(c.cA, { required: true }),
    vB: checkField(c.vB, { required: true, min: 1 }),
    cB: checkField(c.cB, { required: true }),
  };
  const convError = (conv: number | null, vis: number | null) =>
    conv !== null && vis !== null && conv > vis ? "Конверсий не может быть больше визитов" : null;
  const errA = cc.cA.error ?? convError(cc.cA.value, cc.vA.value);
  const errB = cc.cB.error ?? convError(cc.cB.value, cc.vB.value);
  const checkOk =
    Object.values(cc).every((x) => x.value !== null) && !errA && !errB && !cc.vA.error && !cc.vB.error;
  const res = checkOk
    ? calcAbTest({
        visitorsA: cc.vA.value ?? 1,
        conversionsA: cc.cA.value ?? 0,
        visitorsB: cc.vB.value ?? 1,
        conversionsB: cc.cB.value ?? 0,
        confidence: Number(conf),
      })
    : null;

  const sc = {
    base: checkField(s.base, { required: true, min: 0.01, max: 99 }),
    mde: checkField(s.mde, { required: true, min: 0.1 }),
    traffic: checkField(s.traffic),
  };
  const sampleOk = sc.base.value !== null && sc.mde.value !== null && !sc.traffic.error;
  const sample = sampleOk
    ? calcSampleSize({
        baselinePct: sc.base.value ?? 0,
        mdePct: sc.mde.value ?? 0,
        confidence: Number(conf),
        power: Number(power),
        dailyTraffic: sc.traffic.value,
      })
    : null;

  const copyText =
    tab === "check" && res
      ? `A: ${formatPercent(res.pA)}, B: ${formatPercent(res.pB)}, прирост ${formatPercent(res.uplift)}, p-value ${formatNumber(res.pValue, 4)}, ${res.significant ? "значимо" : "недостаточно данных"}`
      : tab === "sample" && sample
        ? `Нужно ${formatNumber(sample.perGroup, 0)} визитов на группу (${formatNumber(sample.total, 0)} всего)`
        : "";

  return (
    <CalculatorShell
      actions={
        <>
          <CopyButton text={copyText} label="Копировать результат" disabled={!copyText} />
          <ResetButton onClick={() => { setC(C0); setS(S0); }} />
        </>
      }
    >
      <SegmentedTabs
        label="Режим расчёта"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "check", label: "Проверить результат" },
          { value: "sample", label: "Размер выборки" },
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Уровень доверия" value={conf} onValueChange={setConf} options={CONF} />
        {tab === "sample" ? (
          <SelectField label="Мощность теста" value={power} onValueChange={setPower} options={[{ value: "80", label: "80%" }, { value: "90", label: "90%" }]} />
        ) : null}
      </div>

      {tab === "check" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Группа A: визиты" value={c.vA} onChange={(v) => setC({ ...c, vA: v })} error={cc.vA.error} placeholder="1 000" />
            <NumberField label="Группа A: конверсии" value={c.cA} onChange={(v) => setC({ ...c, cA: v })} error={errA} placeholder="50" />
            <NumberField label="Группа B: визиты" value={c.vB} onChange={(v) => setC({ ...c, vB: v })} error={cc.vB.error} placeholder="1 000" />
            <NumberField label="Группа B: конверсии" value={c.cB} onChange={(v) => setC({ ...c, cB: v })} error={errB} placeholder="70" />
          </div>
          {res ? (
            <div className="flex flex-col gap-4">
              {res.smallSample ? <Notice tone="warn">Выборка маленькая (меньше ~100 визитов или ~10 конверсий в группе): вывод ненадёжен.</Notice> : null}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <ResultCard label="Вердикт" value={res.significant ? "Значимо" : "Недостаточно данных"} tone={res.significant ? "good" : "default"} className="col-span-2 lg:col-span-1" />
                <ResultCard label="Конверсия A" value={formatPercent(res.pA)} />
                <ResultCard label="Конверсия B" value={formatPercent(res.pB)} />
                <ResultCard label="Прирост B к A" value={formatPercent(res.uplift)} />
                <ResultCard label="z-статистика" value={formatNumber(res.z, 2)} />
                <ResultCard label="p-value" value={formatNumber(res.pValue, 4)} />
              </div>
              <p className="text-muted-foreground text-[13px] leading-relaxed">
                Доверительный интервал разницы конверсий: от {formatPercent(res.ciLow)} до {formatPercent(res.ciHigh)}. Значимость не равна практической пользе, а останавливать тест раньше срока нельзя.
              </p>
            </div>
          ) : <Notice>Введите визиты и конверсии для обеих групп.</Notice>}
        </>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <NumberField label="Текущая конверсия" value={s.base} onChange={(v) => setS({ ...s, base: v })} error={sc.base.error} suffix="%" placeholder="5" />
            <NumberField label="Минимальный эффект (MDE)" value={s.mde} onChange={(v) => setS({ ...s, mde: v })} error={sc.mde.error} suffix="%" hint="Относительный прирост" placeholder="20" />
            <NumberField label="Трафик в день" optional value={s.traffic} onChange={(v) => setS({ ...s, traffic: v })} error={sc.traffic.error} />
          </div>
          {sample ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <ResultCard label="На группу" value={formatNumber(sample.perGroup, 0)} tone="good" />
              <ResultCard label="Всего визитов" value={formatNumber(sample.total, 0)} />
              <ResultCard label="Целевая конверсия B" value={formatPercent(sample.p2)} />
              {sample.days !== null ? <ResultCard label="Дней теста" value={formatNumber(sample.days, 0)} /> : null}
            </div>
          ) : sampleOk ? <Notice tone="warn">При таких значениях целевая конверсия выходит за 0–100%. Уменьшите MDE.</Notice> : <Notice>Введите текущую конверсию и желаемый прирост.</Notice>}
        </>
      )}
    </CalculatorShell>
  );
}
