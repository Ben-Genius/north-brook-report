import { Callout, Card, DataTable, SectionTitle, StatTile } from "@/components/report/Primitives";
import { GroupedBars, VarianceBars } from "@/components/report/Charts";
import {
  budgetFY,
  budgetH1,
  budgetQuarter,
  pctChange,
  periods,
  reforecastFY,
  report,
  varianceAgainst,
} from "@/lib/report/model";
import { money, moneyShort, pct, pctSigned } from "@/lib/report/format";

export function VarianceView() {
  const h1 = periods.h1_2026;
  const q2 = periods.q2_2026;
  const h1Var = varianceAgainst(h1, budgetH1);
  const q2Var = varianceAgainst(q2, budgetQuarter);
  const base = reforecastFY("base");

  const budgetCompare = [
    { period: "Revenue", Budget: budgetH1.revenue, Actual: h1.revenue },
    { period: "Direct cost", Budget: budgetH1.directCost, Actual: h1.directCost },
    { period: "Gross profit", Budget: budgetH1.grossProfit, Actual: h1.grossProfit },
    { period: "Overheads", Budget: budgetH1.opex, Actual: h1.opex },
    { period: "Operating", Budget: budgetH1.operatingProfit, Actual: h1.operatingProfit },
    { period: "After tax", Budget: budgetH1.pat, Actual: h1.pat },
  ];

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="05 · Variance analysis" anchor="Budget vs actual">
          Budget versus actual, and forecast versus actual
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            label="H1 revenue vs budget"
            value={pct(h1.revenue / budgetH1.revenue, 0)}
            sub={`${moneyShort(h1.revenue)} against ${moneyShort(budgetH1.revenue)}`}
            delta={pctChange(h1.revenue, budgetH1.revenue)}
            deltaTone="bad"
          />
          <StatTile
            label="Gross margin vs budget"
            value={pct(h1.grossMargin)}
            sub={`budget ${pct(budgetH1.grossMargin)} — ahead of plan`}
            delta={h1.grossMargin - budgetH1.grossMargin}
            deltaTone="good"
            deltaLabel="pts"
          />
          <StatTile
            label="Overheads vs budget"
            value={moneyShort(h1.opex)}
            sub={`budget ${moneyShort(budgetH1.opex)}`}
            delta={pctChange(h1.opex, budgetH1.opex)}
            deltaTone="bad"
          />
          <StatTile
            label="FY 2026 budget achievability"
            value={pct(base.revenue / budgetFY.revenue, 0)}
            sub={`base-case outturn ${moneyShort(base.revenue)} of ${moneyShort(budgetFY.revenue)}`}
            delta={pctChange(base.revenue, budgetFY.revenue)}
            deltaTone="bad"
          />
        </div>
      </div>

      <Card
        title="Budget versus actual — half year"
        hint="The FY 2026 board-approved budget phased evenly, against what the business actually delivered."
      >
        <GroupedBars
          height={300}
          data={budgetCompare}
          series={[
            { key: "Budget", name: "H1 budget", color: "#c7c6c0" },
            { key: "Actual", name: "H1 actual", color: "var(--series-1)" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Half-year variance by line"
          hint="Positive bars help the result: more revenue, or less cost than planned."
        >
          <VarianceBars
            height={280}
            data={h1Var.map((v) => ({
              name: v.label,
              value: v.variance,
              favourable: v.favourable,
            }))}
          />
        </Card>

        <Card
          title="Q2 variance by line"
          hint="The same comparison against a quarter of the annual budget."
        >
          <VarianceBars
            height={280}
            data={q2Var.map((v) => ({
              name: v.label,
              value: v.variance,
              favourable: v.favourable,
            }))}
          />
        </Card>
      </div>

      <Card title="Budget versus actual in full" hint={report.budget.basis}>
        <DataTable
          caption="Budget versus actual, half year to 30 June 2026"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "budget", label: "H1 budget", align: "right" },
            { key: "actual", label: "H1 actual", align: "right" },
            { key: "var", label: "Variance", align: "right" },
            { key: "pct", label: "%", align: "right" },
          ]}
          rows={h1Var.map((v) => ({
            key: v.key,
            emphasis: ["grossProfit", "operatingProfit", "pat"].includes(v.key),
            cells: [
              v.label,
              money(v.budget),
              money(v.actual),
              <span key="v" style={{ color: v.favourable ? "var(--good-text)" : "var(--critical)" }}>
                {v.variance > 0 ? "+" : ""}
                {money(v.variance)}
              </span>,
              pctSigned(v.variancePct),
            ],
          }))}
        />
      </Card>

      <Card
        title="Forecast versus actual"
        hint="The FY 2026 budget was the only forecast on record at the start of the year. The rolling re-forecast below replaces it for the second half."
      >
        <DataTable
          caption="Forecast versus actual and re-forecast"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "orig", label: "Original FY budget", align: "right" },
            { key: "h1", label: "H1 2026 actual", align: "right" },
            { key: "ref", label: "Re-forecast FY 2026", align: "right" },
            { key: "gap", label: "Re-forecast vs budget", align: "right" },
          ]}
          rows={[
            { key: "rev", label: "Revenue", b: budgetFY.revenue, a: h1.revenue, f: base.revenue },
            { key: "gp", label: "Gross profit", b: budgetFY.grossProfit, a: h1.grossProfit, f: base.grossProfit },
            { key: "opex", label: "Overheads", b: budgetFY.opex, a: h1.opex, f: base.opex },
            { key: "pbt", label: "Profit before tax", b: budgetFY.pbt, a: h1.pbt, f: base.pbt },
            { key: "pat", label: "Profit after tax", b: budgetFY.pat, a: h1.pat, f: base.pat },
          ].map((r) => ({
            key: r.key,
            emphasis: r.key === "pat",
            cells: [r.label, money(r.b), money(r.a), money(r.f), pctSigned(pctChange(r.f, r.b))],
          }))}
        />
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">
          Re-forecast is the base case from Section 7: H1 actuals plus six months at GH¢
          {(base.monthly / 1_000_000).toFixed(2)}m of billings a month.
        </p>
      </Card>

      <Callout title="Variance explanations" items={report.budget.varianceNotes} tone="warn" />
    </div>
  );
}
