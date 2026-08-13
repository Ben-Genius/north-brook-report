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

/* ── Depreciation by period, used for EBITDA ── */

const depreciation = () => {
  const line = report.opexDetail.find((l) => l.name === "Depreciation")!;
  const h1_2025 = line["H1 2025"];
  return {
    "Q1 2026": line["Q1 2026"],
    "Q2 2026": line["Q2 2026"],
    // The 2025 pack states depreciation for the half only; split evenly across the two quarters.
    "Q1 2025": h1_2025 / 2,
    "Q2 2025": h1_2025 / 2,
    "H1 2026": line["Q1 2026"] + line["Q2 2026"],
    "H1 2025": h1_2025,
  } as Record<string, number>;
};

export const DEPRECIATION = depreciation();

export const ebitdaOf = (p: PeriodPnl) => p.operatingProfit + (DEPRECIATION[p.key] ?? 0);
export const ebitdaMarginOf = (p: PeriodPnl) => safeDiv(ebitdaOf(p), p.revenue);

/** The four reported quarters, oldest first — the trend spine of the report. */
export const quarterTrend = [periods.q1_2025, periods.q2_2025, periods.q1_2026, periods.q2_2026];

/* ── Budget variance ── */

export type VarianceLine = {
  key: string;
  label: string;
  actual: number;
  budget: number;
  variance: number;
  variancePct: number | null;
  /** True when the variance helps the result (more revenue, less cost). */
  favourable: boolean;
};

const budgetFor = (share: number) => {
  const fy = report.budget.fy;
  return {
    revenue: fy.revenue * share,
    directCost: fy.directCost * share,
    opex: fy.opex * share,
    financeIncome: fy.financeIncome * share,
    tax: fy.tax * share,
    grossProfit: (fy.revenue - fy.directCost) * share,
    operatingProfit: (fy.revenue - fy.directCost - fy.opex) * share,
    pbt: (fy.revenue - fy.directCost - fy.opex + fy.financeIncome) * share,
    pat: (fy.revenue - fy.directCost - fy.opex + fy.financeIncome - fy.tax) * share,
    grossMargin: safeDiv(fy.revenue - fy.directCost, fy.revenue),
  };
};

export const budgetH1 = budgetFor(0.5);
export const budgetQuarter = budgetFor(0.25);
export const budgetFY = budgetFor(1);

export const varianceAgainst = (actual: PeriodPnl, budget: ReturnType<typeof budgetFor>): VarianceLine[] => {
  const rows: { key: string; label: string; a: number; b: number; costLine: boolean }[] = [
    { key: "revenue", label: "Revenue", a: actual.revenue, b: budget.revenue, costLine: false },
    { key: "directCost", label: "Direct cost", a: actual.directCost, b: budget.directCost, costLine: true },
    { key: "grossProfit", label: "Gross profit", a: actual.grossProfit, b: budget.grossProfit, costLine: false },
    { key: "opex", label: "Overheads", a: actual.opex, b: budget.opex, costLine: true },
    {
      key: "operatingProfit",
      label: "Operating profit",
      a: actual.operatingProfit,
      b: budget.operatingProfit,
      costLine: false,
    },
    { key: "pbt", label: "Profit before tax", a: actual.pbt, b: budget.pbt, costLine: false },
    { key: "pat", label: "Profit after tax", a: actual.pat, b: budget.pat, costLine: false },
  ];

  return rows.map((r) => {
    const variance = r.a - r.b;
    return {
      key: r.key,
      label: r.label,
      actual: r.a,
      budget: r.b,
      variance,
      variancePct: pctChange(r.a, r.b),
      favourable: r.costLine ? variance < 0 : variance > 0,
    };
  });
};

/* ── Re-forecast scenarios for FY 2026 ── */

export type Scenario = "downside" | "base" | "upside";

export const SCENARIO_LABEL: Record<Scenario, string> = {
  downside: "Q2 run-rate",
  base: "Base case",
  upside: "H1 run-rate",
};

export const SCENARIO_COLOR: Record<Scenario, string> = {
  downside: "var(--series-2)",
  base: "var(--series-1)",
  upside: "var(--series-3)",
};

/** FY 2026 outturn = H1 actual + H2 at the scenario's monthly billing rate. */
export const reforecastFY = (scenario: Scenario) => {
  const h1 = periods.h1_2026;
  const a = report.forecast.assumptions;
  const monthly = a.monthlyRevenue[scenario];
  const h2Revenue = monthly * 6;
  const h2DirectCost = h2Revenue * a.directCostRatio;
  const h2Opex = a.monthlyOverheads * 6;
  const revenue = h1.revenue + h2Revenue;
  const directCost = h1.directCost + h2DirectCost;
  const opex = h1.opex + h2Opex;
  const grossProfit = revenue - directCost;
  const operatingProfit = grossProfit - opex;
  const pbt = operatingProfit + h1.financeIncome;
  // H2 tax at the FY budget's effective rate on positive profit only.
  const effectiveRate = report.budget.fy.tax / (report.budget.fy.revenue - report.budget.fy.directCost - report.budget.fy.opex);
  const h2Pbt = pbt - h1.pbt;
  const tax = h1.tax + Math.max(h2Pbt, 0) * effectiveRate;
  return {
    scenario,
    label: SCENARIO_LABEL[scenario],
    monthly,
    revenue,
    directCost,
    opex,
    grossProfit,
    operatingProfit,
    pbt,
    pat: pbt - tax,
    grossMargin: safeDiv(grossProfit, revenue),
    netMargin: safeDiv(pbt - tax, revenue),
    vsBudget: safeDiv(revenue, report.budget.fy.revenue),
  };
};

/* ── Rolling 12-month cash forecast ── */

export interface CashMonth {
  period: string;
  opening: number;
  receipts: number;
  directCost: number;
  overheads: number;
  tax: number;
  statutory: number;
  net: number;
  closing: number;
}

export const cashForecast = (scenario: Scenario): CashMonth[] => {
  const a = report.forecast.assumptions;
  const monthly = a.monthlyRevenue[scenario];
  const release = a.openingTradeReceivables / a.receivableReleaseMonths;
  let opening = a.openingCash;
  let priorRevenue = a.priorMonthRevenue;

  return report.forecast.months.map((period, i) => {
    const receipts =
      monthly * a.collectedInMonth +
      priorRevenue * (1 - a.collectedInMonth) +
      (i < a.receivableReleaseMonths ? release : 0);
    const directCost = monthly * a.directCostRatio;
    const overheads = a.monthlyOverheads;
    const tax = a.taxPaymentMonths.includes(i + 1) ? a.quarterlyTaxPayment : 0;
    const statutory = a.monthlyStatutorySettlement;
    const net = receipts - directCost - overheads - tax - statutory;
    const closing = opening + net;
    const row: CashMonth = {
      period,
      opening,
      receipts,
      directCost,
      overheads,
      tax,
      statutory,
      net,
      closing,
    };
    opening = closing;
    priorRevenue = monthly;
    return row;
  });
};

/** Monthly billings at which receipts cover direct cost, overheads and the statutory plan. */
export const cashBreakevenRevenue = () => {
  const a = report.forecast.assumptions;
  return (a.monthlyOverheads + a.monthlyStatutorySettlement) / (1 - a.directCostRatio);
};
