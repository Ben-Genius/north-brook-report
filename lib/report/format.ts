const int = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** GH¢ 3,795,037 — full precision, for tables and tooltips. */
export const money = (v: number): string =>
  `${v < 0 ? "−" : ""}GH¢\u00a0${int.format(Math.abs(Math.round(v)))}`;

/** GH¢ 3.80m — for stat tiles and labels. */
export const moneyShort = (v: number): string => {
  const abs = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  if (abs >= 1_000_000) return `${sign}GH¢\u00a0${(abs / 1_000_000).toFixed(2)}m`;
  if (abs >= 1_000) return `${sign}GH¢\u00a0${(abs / 1_000).toFixed(0)}k`;
  return `${sign}GH¢\u00a0${int.format(Math.round(abs))}`;
};

/** 3.80m — axis ticks, no currency prefix (the axis title carries the unit). */
export const axisMoney = (v: number): string => {
  const abs = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}m`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${int.format(abs)}`;
};

export const pct = (v: number, digits = 1): string => `${(v * 100).toFixed(digits)}%`;

export const pctSigned = (v: number | null, digits = 0): string => {
  if (v === null || !Number.isFinite(v)) return "n/a";
  const s = (v * 100).toFixed(digits);
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${s.replace("-", "")}%`;
};

export const days = (v: number): string => `${Math.round(v)} days`;

export const times = (v: number): string => `${v.toFixed(2)}×`;
