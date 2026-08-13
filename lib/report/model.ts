import raw from "@/data/northbrook-2026.json";
import type {
  PeriodPnl,
  PnlInput,
  PnlPeriodKey,
  ReportData,
  SegmentPeriodKey,
  SegmentPnl,
} from "@/types/report";

export const report = raw as unknown as ReportData;

const safeDiv = (a: number, b: number) => (b === 0 ? 0 : a / b);

const derive = (key: string, label: string, short: string, p: PnlInput): PeriodPnl => {
  const grossProfit = p.revenue - p.directCost;
  const operatingProfit = grossProfit - p.opex;
  const pbt = operatingProfit + p.financeIncome;
  const pat = pbt - p.tax;
  return {
    ...p,
    key,
    label,
    short,
    grossProfit,
    operatingProfit,
    pbt,
    pat,
    grossMargin: safeDiv(grossProfit, p.revenue),
    operatingMargin: safeDiv(operatingProfit, p.revenue),
    netMargin: safeDiv(pat, p.revenue),
  };
};

const sumInputs = (a: PnlInput, b: PnlInput): PnlInput => ({
  revenue: a.revenue + b.revenue,
  directCost: a.directCost + b.directCost,
  opex: a.opex + b.opex,
  financeIncome: a.financeIncome + b.financeIncome,
  tax: a.tax + b.tax,
});

const quarter = (key: PnlPeriodKey) =>
  derive(key, report.periods[key].label, report.periods[key].short, report.pnl[key]);

const half = (key: "H1 2026" | "H1 2025", a: PnlPeriodKey, b: PnlPeriodKey) =>
  derive(key, report.periods[key].label, report.periods[key].short, sumInputs(report.pnl[a], report.pnl[b]));

/** Every period the report speaks about, with subtotals derived once. */
export const periods = {
  q1_2026: quarter("Q1 2026"),
  q2_2026: quarter("Q2 2026"),
  q1_2025: quarter("Q1 2025"),
  q2_2025: quarter("Q2 2025"),
  h1_2026: half("H1 2026", "Q1 2026", "Q2 2026"),
  h1_2025: half("H1 2025", "Q1 2025", "Q2 2025"),
};

export const segmentsFor = (period: SegmentPeriodKey): SegmentPnl[] => {
  const total = report.segments.reduce((sum, s) => sum + s.revenue[period], 0);
  return report.segments
    .map((s) => {
      const revenue = s.revenue[period];
      const directCost = s.directCost[period];
      const grossProfit = revenue - directCost;
      return {
        name: s.name,
        revenue,
        directCost,
        grossProfit,
        grossMargin: safeDiv(grossProfit, revenue),
        revenueShare: safeDiv(revenue, total),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
};

/** H1 2026 segment position = Q1 + Q2. */
export const segmentsH1_2026 = (): SegmentPnl[] => {
  const q1 = segmentsFor("Q1 2026");
  const q2 = segmentsFor("Q2 2026");
  const total = q1.reduce((s, x) => s + x.revenue, 0) + q2.reduce((s, x) => s + x.revenue, 0);
  return report.segments
    .map((s) => {
      const revenue = s.revenue["Q1 2026"] + s.revenue["Q2 2026"];
      const directCost = s.directCost["Q1 2026"] + s.directCost["Q2 2026"];
      const grossProfit = revenue - directCost;
      return {
        name: s.name,
        revenue,
        directCost,
        grossProfit,
        grossMargin: safeDiv(grossProfit, revenue),
        revenueShare: safeDiv(revenue, total),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
};

/** Fixed colour per service line — identity never follows rank. */
export const SEGMENT_COLOR: Record<string, string> = {
  Logistics: "var(--series-1)",
  "Manpower Services": "var(--series-2)",
  "Technical Works": "var(--series-3)",
};

export const balanceSheetTotals = () => {
  const l = report.balanceSheet.lines;
  const by = (group: string, field: "jun2026" | "dec2025") =>
    l.filter((x) => x.group === group).reduce((s, x) => s + x[field], 0);

  const build = (field: "jun2026" | "dec2025") => {
    const currentAssets = by("Current assets", field);
    const nonCurrentAssets = by("Non-current assets", field);
    const currentLiabilities = by("Current liabilities", field);
    const nonCurrentLiabilities = by("Non-current liabilities", field);
    return {
      currentAssets,
      nonCurrentAssets,
      totalAssets: currentAssets + nonCurrentAssets,
      currentLiabilities,
      nonCurrentLiabilities,
      totalLiabilities: currentLiabilities + nonCurrentLiabilities,
      equity: by("Equity", field),
      currentRatio: safeDiv(currentAssets, currentLiabilities),
      workingCapital: currentAssets - currentLiabilities,
    };
  };

  return { jun2026: build("jun2026"), dec2025: build("dec2025") };
};

export const relatedPartyNet = () => {
  const dueFrom = report.relatedParties.dueFrom.reduce((s, x) => s + x.value, 0);
  const dueTo = report.relatedParties.dueTo.reduce((s, x) => s + x.value, 0);
  return { dueFrom, dueTo, net: dueFrom - dueTo };
};

/** Days sales outstanding on trade receivables over the stated number of days. */
export const dso = (tradeReceivables: number, revenue: number, days: number) =>
  safeDiv(tradeReceivables, revenue) * days;

export const pctChange = (current: number, prior: number) => {
  if (prior === 0) return null;
  return (current - prior) / Math.abs(prior);
};
