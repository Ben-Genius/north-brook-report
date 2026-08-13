export type PeriodKey = "Q1 2026" | "Q2 2026" | "Q1 2025" | "Q2 2025" | "H1 2026" | "H1 2025";
export type PnlPeriodKey = Extract<PeriodKey, "Q1 2026" | "Q2 2026" | "Q1 2025" | "Q2 2025">;
export type SegmentPeriodKey = "Q1 2026" | "Q2 2026" | "H1 2025";

export interface PeriodMeta {
  label: string;
  short: string;
  ending: string;
}

/** The five inputs every period is stated with — everything else is derived. */
export interface PnlInput {
  revenue: number;
  directCost: number;
  opex: number;
  financeIncome: number;
  tax: number;
}

export interface SegmentInput {
  name: string;
  revenue: Record<SegmentPeriodKey, number>;
  directCost: Record<SegmentPeriodKey, number>;
}

export interface OpexLine {
  name: string;
  "Q1 2026": number;
  "Q2 2026": number;
  "H1 2025": number;
}

export interface BalanceSheetLine {
  name: string;
  group: string;
  jun2026: number;
  dec2025: number;
}

export interface EquityMovementItem {
  name: string;
  value: number;
  type: "total" | "delta";
}

export interface CashFlowItem {
  name: string;
  value: number;
  group: string;
}

export interface NamedValue {
  name: string;
  value: number;
}

export interface TaxRow {
  opening: number;
  paid: number;
  charged: number;
  closing: number;
}

export interface ReportData {
  meta: {
    company: string;
    reportTitle: string;
    periodEnding: string;
    currency: string;
    sources: string[];
    basis: string;
  };
  periods: Record<PeriodKey, PeriodMeta>;
  pnl: Record<PnlPeriodKey, PnlInput>;
  segments: SegmentInput[];
  opexDetail: OpexLine[];
  balanceSheet: {
    asOf: string;
    comparative: string;
    lines: BalanceSheetLine[];
    receivablesSplit: Record<string, { jun2026: number; dec2025: number }>;
    payablesSplit: Record<string, { jun2026: number; dec2025: number }>;
    liquidityYoY: Record<string, { note?: string } & Partial<{ jun2026: number; jun2025: number }>> & {
      note: string;
    };
  };
  equityMovement: EquityMovementItem[];
  cashFlow: {
    period: string;
    opening: number;
    closing: number;
    items: CashFlowItem[];
    investing: number;
    financing: number;
  };
  relatedParties: { dueFrom: NamedValue[]; dueTo: NamedValue[] };
  quarterEndCash: { period: string; value: number }[];
  tax: { currentTax: TaxRow; deferredTax: TaxRow; levy: TaxRow };
  notes: Record<"q2" | "q1q2" | "h1" | "position", string[]>;
}

/** A period with every P&L subtotal and margin computed. */
export interface PeriodPnl extends PnlInput {
  key: string;
  label: string;
  short: string;
  grossProfit: number;
  operatingProfit: number;
  pbt: number;
  pat: number;
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
}

export interface SegmentPnl {
  name: string;
  revenue: number;
  directCost: number;
  grossProfit: number;
  grossMargin: number;
  revenueShare: number;
}
