import { safeDiv } from "./util";

export const Z_CONFIDENCE: Record<number, number> = { 90: 1.645, 95: 1.96, 99: 2.576 };
export const Z_POWER: Record<number, number> = { 80: 0.842, 90: 1.282 };

/** erf по аппроксимации Abramowitz–Stegun 7.1.26 */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export interface AbInput {
  visitorsA: number;
  conversionsA: number;
  visitorsB: number;
  conversionsB: number;
  confidence: number;
}

export function calcAbTest(i: AbInput) {
  const pA = i.conversionsA / i.visitorsA;
  const pB = i.conversionsB / i.visitorsB;
  const pPool = (i.conversionsA + i.conversionsB) / (i.visitorsA + i.visitorsB);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / i.visitorsA + 1 / i.visitorsB));
  const z = se === 0 ? null : (pB - pA) / se;
  const pValue = z === null ? null : 2 * (1 - normalCdf(Math.abs(z)));
  const zCrit = Z_CONFIDENCE[i.confidence] ?? 1.96;
  const seDiff = Math.sqrt((pA * (1 - pA)) / i.visitorsA + (pB * (1 - pB)) / i.visitorsB);
  const diff = pB - pA;
  const uplift = safeDiv(diff, pA);
  return {
    pA: pA * 100,
    pB: pB * 100,
    z,
    pValue,
    uplift: uplift === null ? null : uplift * 100,
    ciLow: (diff - zCrit * seDiff) * 100,
    ciHigh: (diff + zCrit * seDiff) * 100,
    significant: pValue !== null && pValue < 1 - i.confidence / 100,
    smallSample:
      i.visitorsA < 100 || i.visitorsB < 100 || i.conversionsA < 10 || i.conversionsB < 10,
  };
}

export interface SampleInput {
  baselinePct: number;
  mdePct: number;
  confidence: number;
  power: number;
  dailyTraffic?: number | null;
}

export function calcSampleSize(i: SampleInput) {
  const p1 = i.baselinePct / 100;
  const p2 = p1 * (1 + i.mdePct / 100);
  if (p2 <= 0 || p2 >= 1 || p2 === p1) return null;
  const pBar = (p1 + p2) / 2;
  const za = Z_CONFIDENCE[i.confidence] ?? 1.96;
  const zb = Z_POWER[i.power] ?? 0.842;
  const n =
    Math.pow(
      za * Math.sqrt(2 * pBar * (1 - pBar)) +
        zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)),
      2,
    ) / Math.pow(p2 - p1, 2);
  const perGroup = Math.ceil(n);
  return {
    perGroup,
    total: perGroup * 2,
    p2: p2 * 100,
    days: i.dailyTraffic ? Math.ceil((perGroup * 2) / i.dailyTraffic) : null,
  };
}
