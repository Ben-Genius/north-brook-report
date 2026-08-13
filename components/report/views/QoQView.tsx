import { Callout, Card, DataTable, MoneyDelta, SectionTitle } from "@/components/report/Primitives";
import { BarList, CompareFacets, MixBars } from "@/components/report/Bars";
import { SEGMENT_COLOR, pctChange, periods, report, segmentsFor } from "@/lib/report/model";
import { money, moneyShort, pct, pctSigned } from "@/lib/report/format";

const q1Segs = segmentsFor("Q1 2026");
const q2Segs = segmentsFor("Q2 2026");

export function QoQView() {
  const q1 = periods.q1_2026;
  const q2 = periods.q2_2026;

  const pnlRows: { key: string; label: string; a: number; b: number; emphasis?: boolean }[] = [
    { key: "rev", label: "Revenue", a: q1.revenue, b: q2.revenue },
    { key: "dc", label: "Direct cost", a: q1.directCost, b: q2.directCost },
    { key: "gp", label: "Gross profit", a: q1.grossProfit, b: q2.grossProfit, emphasis: true },
    { key: "opex", label: "Overheads", a: q1.opex, b: q2.opex },
    { key: "op", label: "Operating result", a: q1.operatingProfit, b: q2.operatingProfit, emphasis: true },
    { key: "fin", label: "Finance income", a: q1.financeIncome, b: q2.financeIncome },
    { key: "pbt", label: "Result before tax", a: q1.pbt, b: q2.pbt, emphasis: true },
    { key: "tax", label: "Tax and levy", a: q1.tax, b: q2.tax },
    { key: "pat", label: "Result after tax", a: q1.pat, b: q2.pat, emphasis: true },
  ];

  const opexRows = report.opexDetail
    .slice()
    .sort((x, y) => Math.abs(y["Q2 2026"] - y["Q1 2026"]) - Math.abs(x["Q2 2026"] - x["Q1 2026"]));

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="Section 2 — quarter on quarter">
          Q1 2026 vs Q2 2026 · how the year has run so far
        </SectionTitle>
        <p className="max-w-3xl text-[14px] leading-relaxed text-[var(--ink-2)]">
          Q1 carried the year. {pct(q1.revenue / (q1.revenue + q2.revenue), 0)} of first-half revenue
          was billed in the three months to March, and the cost base did not fall as fast as the
          billings did.
        </p>
      </div>

      <Card
        title="The two quarters side by side"
        hint="Each metric is scaled to itself so small lines stay readable."
      >
        <CompareFacets
          priorLabel="Q1 2026"
          currentLabel="Q2 2026"
          facets={[
            { metric: "Revenue", prior: q1.revenue, current: q2.revenue, format: moneyShort },
            { metric: "Direct cost", prior: q1.directCost, current: q2.directCost, format: moneyShort },
            { metric: "Gross profit", prior: q1.grossProfit, current: q2.grossProfit, format: moneyShort },
            { metric: "Overheads", prior: q1.opex, current: q2.opex, format: moneyShort },
            {
              metric: "Operating result",
              prior: q1.operatingProfit,
              current: q2.operatingProfit,
              format: moneyShort,
            },
            { metric: "Result before tax", prior: q1.pbt, current: q2.pbt, format: moneyShort },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Margins" hint="Gross, operating and net margin on each quarter's own revenue.">
          <CompareFacets
            priorLabel="Q1 2026"
            currentLabel="Q2 2026"
            facets={[
              { metric: "Gross margin", prior: q1.grossMargin, current: q2.grossMargin, format: (v) => pct(v) },
              {
                metric: "Operating margin",
                prior: q1.operatingMargin,
                current: q2.operatingMargin,
                format: (v) => pct(v),
              },
              { metric: "Net margin", prior: q1.netMargin, current: q2.netMargin, format: (v) => pct(v) },
            ]}
          />
        </Card>

        <Card
          title="Cash held at each quarter end"
          hint="Bank and cash balances at the close of the last three reporting dates."
        >
          <BarList
            format={money}
            labelWidth="6rem"
            items={report.quarterEndCash.map((c) => ({ name: c.period, value: c.value }))}
          />
          <p className="mt-4 text-[13px] leading-relaxed text-[var(--ink-2)]">
            Cash peaked at {moneyShort(4994696)} in March and closed the half at{" "}
            {moneyShort(3058226)} after related-party settlements.
          </p>
        </Card>
      </div>

      <Card
        title="What the two quarters sold"
        hint="Share of each quarter's revenue by service line. The mix inverted between Q1 and Q2."
      >
        <MixBars
          format={moneyShort}
          rows={[
            {
              label: "Q1 2026",
              parts: q1Segs.map((s) => ({ name: s.name, value: s.revenue, color: SEGMENT_COLOR[s.name] })),
            },
            {
              label: "Q2 2026",
              parts: q1Segs.map((s) => {
                const match = q2Segs.find((x) => x.name === s.name);
                return { name: s.name, value: match?.revenue ?? 0, color: SEGMENT_COLOR[s.name] };
              }),
            },
          ]}
        />
      </Card>

      <Card title="Quarter-on-quarter income statement">
        <DataTable
          caption="Income statement, Q1 2026 compared with Q2 2026"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "q1", label: "Q1 2026", align: "right" },
            { key: "q2", label: "Q2 2026", align: "right" },
            { key: "chg", label: "Change", align: "right" },
            { key: "pct", label: "%", align: "right" },
          ]}
          rows={pnlRows.map((r) => ({
            key: r.key,
            emphasis: r.emphasis,
            cells: [
              r.label,
              money(r.a),
              money(r.b),
              <MoneyDelta key="d" value={r.b - r.a} />,
              pctSigned(pctChange(r.b, r.a)),
            ],
          }))}
        />
      </Card>

      <Card
        title="Overheads line by line"
        hint="Ordered by the size of the movement between quarters."
      >
        <DataTable
          caption="General and administrative expenses, Q1 2026 compared with Q2 2026"
          columns={[
            { key: "line", label: "Expense" },
            { key: "q1", label: "Q1 2026", align: "right" },
            { key: "q2", label: "Q2 2026", align: "right" },
            { key: "chg", label: "Change", align: "right" },
          ]}
          rows={[
            ...opexRows.map((r) => ({
              key: r.name,
              cells: [
                r.name,
                money(r["Q1 2026"]),
                money(r["Q2 2026"]),
                <MoneyDelta key="d" value={r["Q2 2026"] - r["Q1 2026"]} />,
              ],
            })),
            {
              key: "total",
              emphasis: true,
              cells: [
                "Total overheads",
                money(q1.opex),
                money(q2.opex),
                <MoneyDelta key="d" value={q2.opex - q1.opex} />,
              ],
            },
          ]}
        />
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">
          Other general expenses carry a credit in Q2 — a reclassification of Q1 postings, not a cash
          saving. Overheads are shown before the Growth &amp; Sustainability Levy, which is presented
          with tax.
        </p>
      </Card>

      <Callout title="Reading the two quarters" items={report.notes.q1q2} tone="warn" />
    </div>
  );
}
