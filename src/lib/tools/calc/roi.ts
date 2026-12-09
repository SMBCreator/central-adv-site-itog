import { safeDiv } from "./util";

export interface RoiInput {
  revenue: number;
  adSpend: number;
  cogs: number;
  otherCosts: number;
  impressions?: number | null;
  clicks?: number | null;
  orders?: number | null;
}

export interface RoiResult {
  totalCost: number;
  grossProfit: number;
  profit: number;
  roi: number | null;
  romi: number | null;
  roas: number | null;
  roasPercent: number | null;
  drr: number | null;
  margin: number | null;
  breakEvenRoas: number | null;
  breakEvenImpossible: boolean;
  ctr: number | null;
  cpc: number | null;
  cpm: number | null;
  cr: number | null;
  cpo: number | null;
  pays: boolean;
}

export function calcRoi(input: RoiInput): RoiResult {
  const { revenue, adSpend, cogs, otherCosts } = input;
  const totalCost = adSpend + otherCosts;
  const grossProfit = revenue - cogs;
  const profit = revenue - cogs - totalCost;
  const roi = safeDiv(profit, cogs + totalCost);
  const romi = safeDiv(grossProfit - totalCost, totalCost);
  const roas = safeDiv(revenue, adSpend);
  const drr = safeDiv(adSpend, revenue);
  const margin = safeDiv(revenue - cogs, revenue);
  const breakEvenImpossible = margin !== null && margin <= 0;
  const breakEvenRoas = margin !== null && margin > 0 ? 1 / margin : null;
  const pct = (v: number | null) => (v === null ? null : v * 100);
  const { impressions, clicks, orders } = input;

  return {
    totalCost,
    grossProfit,
    profit,
    roi: pct(roi),
    romi: pct(romi),
    roas,
    roasPercent: pct(roas),
    drr: pct(drr),
    margin: pct(margin),
    breakEvenRoas,
    breakEvenImpossible,
    ctr: impressions && clicks != null ? pct(safeDiv(clicks, impressions)) : null,
    cpc: clicks ? safeDiv(adSpend, clicks) : null,
    cpm: impressions ? (safeDiv(adSpend, impressions) ?? 0) * 1000 : null,
    cr: clicks && orders != null ? pct(safeDiv(orders, clicks)) : null,
    cpo: orders ? safeDiv(adSpend, orders) : null,
    pays: profit > 0,
  };
}
