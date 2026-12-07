import { Callout, Card, DataTable, MoneyDelta, SectionTitle, StatTile } from "@/components/report/Primitives";
import { GroupedBars, MarginTrend, MixChart, SignedBars } from "@/components/report/Charts";
import { SEGMENT_COLOR, pctChange, periods, report, segmentsFor } from "@/lib/report/model";
import { money, moneyShort, pct, pctSigned } from "@/lib/report/format";

export function QoQView() {
  const q1 = periods.q1_2026;
  const q2 = periods.q2_2026;
  const q1Segs = segmentsFor("Q1 2026");
  const q2Segs = segmentsFor("Q2 2026");

  const pnlRows = [
    { key: "rev", label: "Revenue", a: q1.revenue, b: q2.revenue },
    { key: "dc", label: "Direct cost", a: q1.directCost, b: q2.directCost },
    { key: "gp", label: "Gross profit", a: q1.grossProfit, b: q2.grossProfit, emphasis: true },
    { key: "opex", label: "Overheads", a: q1.opex, b: q2.opex },
    { key: "op", label: "Operating result", a: q1.operatingProfit, b: q2.operatingProfit, emphasis: true },
    { key: "fin", label: "Finance income", a: q1.financeIncome, b: q2.financeIncome },
    { key: "pbt", label: "Result before tax", a: q1.pbt, b: q2.pbt, emphasis: true },
    { key: "pat", label: "Result after tax", a: q1.pat, b: q2.pat, emphasis: true },
  ];

  const opexMovers = report.opexDetail
    .map((r) => ({ name: r.name, value: r["Q2 2026"] - r["Q1 2026"] }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 6);

  return (
    <div className="space-y-7">
      <SectionTitle kicker="02 · Quarter on quarter">Q1 2026 against Q2 2026</SectionTitle>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Revenue"
          value={moneyShort(q2.revenue)}
          sub={`Q1: ${moneyShort(q1.revenue)}`}
          delta={pctChange(q2.revenue, q1.revenue)}
          deltaTone="bad"
        />
        <StatTile
          label="Gross margin"
          value={pct(q2.grossMargin)}
          sub={`Q1: ${pct(q1.grossMargin)}`}
          delta={q2.grossMargin - q1.grossMargin}
          deltaTone="bad"
          deltaLabel="pts"
        />
        <StatTile
          label="Overheads"
          value={moneyShort(q2.opex)}
          sub={`Q1: ${moneyShort(q1.opex)}`}
          delta={pctChange(q2.opex, q1.opex)}
          deltaTone="good"
        />
        <StatTile
          label="Share of H1 billed in Q1"
          value={pct(q1.revenue / (q1.revenue + q2.revenue), 0)}
          sub="the year is heavily front-loaded"
        />
      </div>

      <Card title="The two quarters side by side" hint="GH¢. Bars below zero are losses.">
        <GroupedBars
          height={300}
          data={[
            { period: "Revenue", "Q1 2026": q1.revenue, "Q2 2026": q2.revenue },
            { period: "Direct cost", "Q1 2026": q1.directCost, "Q2 2026": q2.directCost },
            { period: "Gross profit", "Q1 2026": q1.grossProfit, "Q2 2026": q2.grossProfit },
            { period: "Overheads", "Q1 2026": q1.opex, "Q2 2026": q2.opex },
            { period: "Before tax", "Q1 2026": q1.pbt, "Q2 2026": q2.pbt },
          ]}
          series={[
            { key: "Q1 2026", name: "Q1 2026", color: "#c7c6c0" },
            { key: "Q2 2026", name: "Q2 2026", color: "var(--series-1)" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Margins" hint="Measured on each quarter's own revenue.">
          <MarginTrend
            height={250}
            data={[
              { period: "Q1 2026", gross: q1.grossMargin, operating: q1.operatingMargin, net: q1.netMargin },
              { period: "Q2 2026", gross: q2.grossMargin, operating: q2.operatingMargin, net: q2.netMargin },
            ]}
            series={[
              { key: "gross", name: "Gross margin", color: "var(--series-1)" },
              { key: "operating", name: "Operating margin", color: "var(--series-2)" },
              { key: "net", name: "Net margin", color: "var(--series-3)" },
            ]}
          />
        </Card>

        <Card title="Cash at each quarter end" hint="Bank and cash at the last three reporting dates.">
          <GroupedBars
            height={250}
            data={report.quarterEndCash.map((c) => ({ period: c.period, cash: c.value }))}
            series={[{ key: "cash", name: "Cash and bank", color: "var(--series-3)" }]}
            footnote="Cash peaked in March and closed the half lower after related-party settlements."
          />
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="The revenue mix inverted" hint="Share of each quarter's billings by service line.">
          <MixChart
            height={180}
            data={[
              { period: "Q1 2026", ...Object.fromEntries(q1Segs.map((s) => [s.name, s.revenue])) },
              { period: "Q2 2026", ...Object.fromEntries(q2Segs.map((s) => [s.name, s.revenue])) },
            ]}
            series={q1Segs.map((s) => ({ key: s.name, name: s.name, color: SEGMENT_COLOR[s.name] }))}
          />
        </Card>

        <Card
          title="Biggest overhead movements"
          hint="Q2 against Q1, six largest movements. Bars to the left are reductions."
        >
          <SignedBars
            height={230}
            labelWidth={150}
            positiveLabel="Higher in Q2"
            negativeLabel="Lower in Q2"
            positiveColor="var(--critical)"
            negativeColor="var(--series-1)"
            data={opexMovers}
            footnote="The fall in other general expenses is a reclassification of Q1 postings, not a cash saving."
          />
        </Card>
      </div>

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

      <Callout title="Reading the two quarters" items={report.notes.q1q2} tone="warn" />
    </div>
  );
}
