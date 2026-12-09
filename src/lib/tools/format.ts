import { getCurrency, type CurrencyCode } from "./currencies";

const DASH = "—";

function clean(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return Object.is(value, -0) ? 0 : value;
}

function noNegativeZero(text: string): string {
  return /^[-−]0([.,]0+)?(\s|$)/.test(text) ? text.replace(/^[-−]/, "") : text;
}

export function formatMoney(
  value: number | null | undefined,
  currency: CurrencyCode,
): string {
  const v = clean(value);
  if (v === null) return DASH;
  const { locale, symbol } = getCurrency(currency);
  const fractionDigits = Math.abs(v) >= 1000 ? 0 : 2;
  const num = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(v);
  return noNegativeZero(`${num}\u00a0${symbol}`);
}

export function formatNumber(value: number | null | undefined, digits = 2): string {
  const v = clean(value);
  if (v === null) return DASH;
  const num = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(v);
  return noNegativeZero(num);
}

export function formatPercent(value: number | null | undefined, digits = 2): string {
  const v = clean(value);
  if (v === null) return DASH;
  return noNegativeZero(`${formatNumber(v, digits)}\u00a0%`);
}

export function formatRatio(value: number | null | undefined): string {
  return formatNumber(value, 2);
}
