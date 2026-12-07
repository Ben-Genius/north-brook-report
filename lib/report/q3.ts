import raw from "@/data/northbrook-q3-2026.json";

/** Q3 2026 board report — 9M to 30 Sep 2026, against 9M 2025 and against H1 / 30 Jun 2026. */

export type Col = "sep26" | "sep25" | "jun26";

export interface Pnl {
  revenue: number;
  directCost: number;
  grossProfit: number;
  opex: number;
  operatingProfit: number;
  financeIncome: number;
  pbt: number;
  tax: number;
  pat: number;
}

interface BsLine {
  name: string;
  group: "assets" | "liabilities" | "equity";
  sep26: number;
  jun26: number;
  sep25: number;
}

interface Party {
  name: string;
  sep26: number;
  jun26: number;
  sep25: number;
}

interface Q3Data {
  meta: { company: string; reportTitle: string; periodEnding: string; basis: string; sources: string[] };
  columns: Record<Col, { pnl: string; bs: string; short: string }>;
  pnl: Record<Col, Pnl>;
  segments: { name: string; revenue: Record<Col, number>; directCost: Record<Col, number> }[];
  opex: { name: string; sep26: number; sep25: number }[];
  balanceSheet: BsLine[];
  balanceTotals: Record<Col, { currentAssets: number; totalAssets: number; currentLiabilities: number; equity: number }>;
  splits: Record<"tradeReceivables" | "statutoryPayables" | "tradePayables", Record<Col, number>>;
  relatedParties: { dueFrom: Party[]; dueTo: Party[] };
  cashFlow: { period: string; opening: number; closing: number; items: { name: string; value: number; group: string }[] };
  reconciliation: { openingEquityJunePack: number; openingEquitySepPack: number };
}

export const q3 = raw as Q3Data;

const div = (a: number, b: number) => (b === 0 ? 0 : a / b);

/** Percentage change; null when the base is zero or the sign flips (a % would mislead). */
export const change = (now: number, base: number): number | null =>
  base === 0 || Math.sign(now) !== Math.sign(base) ? null : (now - base) / Math.abs(base);

export const margins = (p: Pnl) => ({
  gross: div(p.grossProfit, p.revenue),
  operating: div(p.operatingProfit, p.revenue),
  net: div(p.pat, p.revenue),
});

/** Q3 2026 implied by the two packs: 9M to 30 Sep less H1 to 30 Jun (as reported in June). */
export const impliedQ3: Pnl = Object.fromEntries(
  Object.keys(q3.pnl.sep26).map((k) => [k, q3.pnl.sep26[k as keyof Pnl] - q3.pnl.jun26[k as keyof Pnl]]),
) as unknown as Pnl;

export const ratios = (c: Col) => {
  const t = q3.balanceTotals[c];
  const cash = q3.balanceSheet.find((l) => l.name === "Cash & bank")![c];
  return {
    current: div(t.currentAssets, t.currentLiabilities),
    quick: div(cash + q3.splits.tradeReceivables[c], t.currentLiabilities),
    equity: div(t.equity, t.totalAssets),
    workingCapital: t.currentAssets - t.currentLiabilities,
    cash,
  };
};

export const segments = (c: Col) =>
  q3.segments.map((s) => {
    const revenue = s.revenue[c];
    const directCost = s.directCost[c];
    return { name: s.name, revenue, directCost, grossProfit: revenue - directCost, margin: div(revenue - directCost, revenue) };
  });

export const sumParties = (list: Party[], c: Col) => list.reduce((a, p) => a + p[c], 0);

/** The P&L lines in statement order, for tables. */
export const PNL_LINES: { key: keyof Pnl; label: string; total?: boolean; sign?: -1 }[] = [
  { key: "revenue", label: "Revenue" },
  { key: "directCost", label: "Direct cost", sign: -1 },
  { key: "grossProfit", label: "Gross profit", total: true },
  { key: "opex", label: "Overheads", sign: -1 },
  { key: "operatingProfit", label: "Operating result", total: true },
  { key: "financeIncome", label: "Finance income (FX gains)" },
  { key: "pbt", label: "Result before tax", total: true },
  { key: "tax", label: "Tax and levy", sign: -1 },
  { key: "pat", label: "Result after tax", total: true },
];

export const isLoss = (v: number) => v < 0;
