/** 2870 -> "2,870" (Indian grouping, no Intl needed so it works the same on every phone) */
export function fmtMl(n: number): string {
  const s = String(Math.round(Math.abs(n)));
  const sign = n < 0 ? '-' : '';
  if (s.length <= 3) return sign + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${last3}`;
}

/** 1680 -> "1.68 L" */
export const fmtL = (ml: number): string => `${+(Math.round(ml / 10) / 100).toFixed(2)} L`;
