/** Деление без NaN и Infinity: возвращает null при нулевом или некорректном делителе. */
export function safeDiv(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  const r = a / b;
  return Number.isFinite(r) ? r : null;
}

export function mul(a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null;
  const r = a * b;
  return Number.isFinite(r) ? r : null;
}
