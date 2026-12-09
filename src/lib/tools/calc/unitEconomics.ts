import { safeDiv } from "./util";

export const UNIT_ECONOMICS_CONFIG = {
  targetLtvCac: 3,
  riskyLtvCac: 1,
};

export interface UnitInput {
  marketingSpend: number;
  newCustomers: number;
  aov: number;
  grossMarginPct: number;
  purchasesPerCustomer: number;
  lifetimeMonths?: number | null;
  targetLtvCac: number;
}

export function calcUnitEconomics(i: UnitInput) {
  const margin = i.grossMarginPct / 100;
  const cac = safeDiv(i.marketingSpend, i.newCustomers);
  const profitPerPurchase = i.aov * margin;
  const ltv = profitPerPurchase * i.purchasesPerCustomer;
  const ltvCac = cac === null ? null : safeDiv(ltv, cac);
  const monthlyProfit =
    i.lifetimeMonths ? safeDiv(ltv, i.lifetimeMonths) : null;
  return {
    cac,
    ltv,
    ltvCac,
    profitPerCustomer: cac === null ? null : ltv - cac,
    firstPurchaseProfit: cac === null ? null : profitPerPurchase - cac,
    paybackMonths:
      cac === null || monthlyProfit === null ? null : safeDiv(cac, monthlyProfit),
    maxCac: safeDiv(ltv, i.targetLtvCac),
    breakEvenRoas: safeDiv(1, margin),
  };
}
