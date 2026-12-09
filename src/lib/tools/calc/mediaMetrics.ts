import { safeDiv } from "./util";

export interface StatsInput {
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue?: number | null;
}

export interface StatsResult {
  ctr: number | null;
  cpc: number | null;
  cpm: number | null;
  cr: number | null;
  cpa: number | null;
  roas: number | null;
}

const pct = (v: number | null) => (v === null ? null : v * 100);

export function calcStats(i: StatsInput): StatsResult {
  const cpm = safeDiv(i.spend, i.impressions);
  return {
    ctr: pct(safeDiv(i.clicks, i.impressions)),
    cpc: safeDiv(i.spend, i.clicks),
    cpm: cpm === null ? null : cpm * 1000,
    cr: pct(safeDiv(i.conversions, i.clicks)),
    cpa: safeDiv(i.spend, i.conversions),
    roas: i.revenue != null ? safeDiv(i.revenue, i.spend) : null,
  };
}

export interface ForecastInput {
  budget: number;
  model: "cpm" | "cpc";
  price: number;
  ctr: number;
  cr: number;
}

export interface ForecastResult {
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
  cpa: number | null;
  cpc: number | null;
}

export function calcForecast(i: ForecastInput): ForecastResult {
  if (i.model === "cpm") {
    const imp = safeDiv(i.budget, i.price);
    const impressions = imp === null ? null : imp * 1000;
    const clicks = impressions === null ? null : (impressions * i.ctr) / 100;
    const conversions = clicks === null ? null : (clicks * i.cr) / 100;
    return {
      impressions,
      clicks,
      conversions,
      cpa: conversions === null ? null : safeDiv(i.budget, conversions),
      cpc: clicks === null ? null : safeDiv(i.budget, clicks),
    };
  }
  const clicks = safeDiv(i.budget, i.price);
  const conversions = clicks === null ? null : (clicks * i.cr) / 100;
  return {
    impressions: null,
    clicks,
    conversions,
    cpa: safeDiv(i.price, i.cr / 100),
    cpc: i.price,
  };
}

export function calcBudgetForTarget(targetConversions: number, cpc: number, cr: number) {
  const clicks = safeDiv(targetConversions, cr / 100);
  return { clicks, budget: clicks === null ? null : clicks * cpc };
}

export function cpcFromCpm(cpm: number, ctr: number): number | null {
  const v = safeDiv(cpm, (ctr / 100) * 1000);
  return v;
}

export function cpmFromCpc(cpc: number, ctr: number): number | null {
  return cpc * (ctr / 100) * 1000;
}
