import { Callout, Card, DataTable, MoneyDelta, SectionTitle, StatTile } from "@/components/report/Primitives";
import { MixChart, SignedBars, WaterfallChart } from "@/components/report/Charts";
import {
  SEGMENT_COLOR,
  pctChange,
  periods,
  report,
  segmentsFor,
  segmentsH1_2026,
} from "@/lib/report/model";
import { money, moneyShort, pct, pctSigned } from "@/lib/report/format";

export function HalfYearView() {
  const now = periods.h1_2026;
  const ly = periods.h1_2025;
  const segNow = segmentsH1_2026();
  const segLy = segmentsFor("H1 2025");

  const pnlRows = [
    { key: "rev", label: "Revenue", a: ly.revenue, b: now.revenue },
    { key: "dc", label: "Direct cost", a: ly.directCost, b: now.directCost },
    { key: "gp", label: "Gross profit", a: ly.grossProfit, b: now.grossProfit, emphasis: true },
    { key: "opex", label: "Overheads", a: ly.opex, b: now.opex },
    { key: "op", label: "Operating result", a: ly.operatingProfit, b: now.operatingProfit, emphasis: true },
    { key: "fin", label: "Finance income", a: ly.financeIncome, b: now.financeIncome },
    { key: "pbt", label: "Profit before tax", a: ly.pbt, b: now.pbt, emphasis: true },
    { key: "tax", label: "Tax and levy", a: ly.tax, b: now.tax },
    { key: "pat", label: "Profit after tax", a: ly.pat, b: now.pat, emphasis: true },
  ];

  const opexMovers = report.opexDetail
    .map((r) => ({ name: r.name, value: r["Q1 2026"] + r["Q2 2026"] - r["H1 2025"] }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 6);

  return (
    <div className="space-y-7">
      <SectionTitle kicker="03 · Year on year">H1 2026 against H1 2025</SectionTitle>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Revenue"
          value={moneyShort(now.revenue)}
          sub={`H1 2025: ${moneyShort(ly.revenue)}`}
          delta={pctChange(now.revenue, ly.revenue)}
        />
        <StatTile
          label="Gross margin"
          value={pct(now.grossMargin)}
          sub={`H1 2025: ${pct(ly.grossMargin)}`}
          delta={now.grossMargin - ly.grossMargin}
          deltaLabel="pts"
        />
        <StatTile
          label="Operating profit"
          value={moneyShort(now.operatingProfit)}
          sub={`H1 2025: ${moneyShort(ly.operatingProfit)} loss`}
          delta={pctChange(now.operatingProfit, ly.operatingProfit)}
          deltaTone="good"
        />
        <StatTile
          label="Profit after tax"
          value={moneyShort(now.pat)}
          sub={`H1 2025: ${moneyShort(ly.pat)}`}
          delta={pctChange(now.pat, ly.pat)}
          deltaTone="good"
        />
      </div>

      <Card
        title="What moved the result"
        hint="Profit before tax bridge from H1 2025 to H1 2026. Each bar is the year-on-year change in that line."
      >
        <WaterfallChart
          height={320}
          steps={[
            { name: "H1 2025 PBT", value: ly.pbt, type: "total" },
            { name: "Revenue", value: now.revenue - ly.revenue },
            { name: "Direct cost", value: -(now.directCost - ly.directCost) },
            { name: "Overheads", value: -(now.opex - ly.opex) },
            { name: "Finance income", value: now.financeIncome - ly.financeIncome },
            { name: "H1 2026 PBT", value: now.pbt, type: "total" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="The revenue mix inverted"
          hint="Technical works led last year at 53% of billings; logistics leads now at 91%."
        >
          <MixChart
            height={180}
            data={[
              { period: "H1 2025", ...Object.fromEntries(segLy.map((s) => [s.name, s.revenue])) },
              { period: "H1 2026", ...Object.fromEntries(segNow.map((s) => [s.name, s.revenue])) },
            ]}
            series={segNow.map((s) => ({ key: s.name, name: s.name, color: SEGMENT_COLOR[s.name] }))}
          />
        </Card>

        <Card title="Biggest overhead movements" hint="H1 2026 against H1 2025, six largest movements.">
          <SignedBars
            height={230}
            labelWidth={150}
            positiveLabel="Higher this year"
            negativeLabel="Lower this year"
            positiveColor="var(--critical)"
            negativeColor="var(--series-1)"
            data={opexMovers}
            footnote={`Total overheads ${moneyShort(now.opex)} against ${moneyShort(ly.opex)} — ${pctSigned(
              pctChange(now.opex, ly.opex)
            )}.`}
          />
        </Card>
      </div>

      <Card title="Service lines — H1 2026 against H1 2025">
        <DataTable
          caption="Revenue and gross profit by service line, half year comparison"
          columns={[
            { key: "name", label: "Service line" },
            { key: "r25", label: "Revenue H1 2025", align: "right" },
            { key: "r26", label: "Revenue H1 2026", align: "right" },
            { key: "gp26", label: "Gross profit H1 2026", align: "right" },
            { key: "gm", label: "Margin", align: "right" },
          ]}
          rows={[
            ...segNow.map((s) => {
              const prior = segLy.find((x) => x.name === s.name);
              return {
                key: s.name,
                cells: [
                  s.name,
                  money(prior?.revenue ?? 0),
                  money(s.revenue),
                  money(s.grossProfit),
                  pct(s.grossMargin),
                ],
              };
            }),
            {
              key: "total",
              emphasis: true,
              cells: [
                "Total",
                money(ly.revenue),
                money(now.revenue),
                money(now.grossProfit),
                pct(now.grossMargin),
              ],
            },
          ]}
        />
      </Card>

      <Card title="Half-year income statement">
        <DataTable
          caption="Income statement, H1 2025 compared with H1 2026"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "a", label: "H1 2025", align: "right" },
            { key: "b", label: "H1 2026", align: "right" },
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

      <Callout title="Reading the half year" items={report.notes.h1} />
    </div>
  );
}
