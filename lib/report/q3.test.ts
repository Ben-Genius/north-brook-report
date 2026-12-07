import { describe, expect, it } from "vitest";
import { q3, sumParties, type Col } from "@/lib/report/q3";

const cols: Col[] = ["sep26", "jun26", "sep25"];
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(2); // pack rounding

describe("Q3 2026 data ties to the management accounts", () => {
  it.each(cols)("P&L subtotals add up (%s)", (c) => {
    const p = q3.pnl[c];
    near(p.revenue - p.directCost, p.grossProfit);
    near(p.grossProfit - p.opex, p.operatingProfit);
    near(p.operatingProfit + p.financeIncome, p.pbt);
    near(p.pbt - p.tax, p.pat);
  });

  it.each(cols)("balance sheet balances and matches stated totals (%s)", (c) => {
    const sum = (g: string) => q3.balanceSheet.filter((l) => l.group === g).reduce((a, l) => a + l[c], 0);
    const t = q3.balanceTotals[c];
    near(sum("assets"), t.totalAssets);
    near(sum("equity"), t.equity);
    near(sum("liabilities") + sum("equity"), t.totalAssets);
  });

  it.each(["sep26", "sep25"] as Col[])("service lines add to the P&L (%s)", (c) => {
    near(q3.segments.reduce((a, s) => a + s.revenue[c], 0), q3.pnl[c].revenue);
    near(q3.segments.reduce((a, s) => a + s.directCost[c], 0), q3.pnl[c].directCost);
  });

  it("overheads detail adds to the P&L", () => {
    near(q3.opex.reduce((a, o) => a + o.sep26, 0), q3.pnl.sep26.opex);
    near(q3.opex.reduce((a, o) => a + o.sep25, 0), q3.pnl.sep25.opex);
  });

  it("related-party detail matches the balance sheet at 30 Sep", () => {
    const bs = (n: string, c: Col) => q3.balanceSheet.find((l) => l.name === n)![c];
    for (const c of ["sep26", "sep25"] as Col[]) {
      near(sumParties(q3.relatedParties.dueFrom, c), bs("Due from related parties", c));
      near(sumParties(q3.relatedParties.dueTo, c), bs("Due to related parties", c));
    }
  });

  it("cash flow reconciles opening to closing cash and to the balance sheet", () => {
    const cf = q3.cashFlow;
    near(cf.opening + cf.items.reduce((a, i) => a + i.value, 0), cf.closing);
    near(cf.closing, q3.balanceSheet.find((l) => l.name === "Cash & bank")!.sep26);
  });

  it("profit bridge from 9M 2025 to 9M 2026 closes on the reported result", () => {
    const { sep25: a, sep26: b } = q3.pnl;
    const bridge =
      a.pat + (b.grossProfit - a.grossProfit) - (b.opex - a.opex) + (b.financeIncome - a.financeIncome) - (b.tax - a.tax);
    near(bridge, b.pat);
  });
});
