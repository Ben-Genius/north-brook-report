import { Callout, Card, DataTable, MoneyDelta, SectionTitle, StatTile } from "@/components/report/Primitives";
import { CompareFacets, MixBars, Waterfall } from "@/components/report/Bars";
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

  const opexRows = report.opexDetail
    .map((r) => ({ name: r.name, ly: r["H1 2025"], now: r["Q1 2026"] + r["Q2 2026"] }))
    .sort((x, y) => Math.abs(y.now - y.ly) - Math.abs(x.now - x.ly));

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="Section 3 — year on year">
          H1 2026 vs H1 2025 · the first six months against last year
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatTile
            label="Revenue"
            value={moneyShort(now.revenue)}
            sub={`H1 2025: ${moneyShort(ly.revenue)}`}
            delta={pctChange(now.revenue, ly.revenue)}
          />
          <StatTile
            label="Gross profit"
            value={moneyShort(now.grossProfit)}
            sub={`margin ${pct(now.grossMargin)} vs ${pct(ly.grossMargin)}`}
            delta={pctChange(now.grossProfit, ly.grossProfit)}
          />
          <StatTile
            label="Overheads"
            value={moneyShort(now.opex)}
            sub={`H1 2025: ${moneyShort(ly.opex)}`}
            delta={pctChange(now.opex, ly.opex)}
            deltaTone="bad"
          />
          <StatTile
            label="Operating profit"
            value={moneyShort(now.operatingProfit)}
            sub={`H1 2025: ${moneyShort(ly.operatingProfit)} loss`}
            delta={pctChange(now.operatingProfit, ly.operatingProfit)}
            deltaTone="good"
          />
          <StatTile
            label="Profit before tax"
            value={moneyShort(now.pbt)}
            sub={`H1 2025: ${moneyShort(ly.pbt)}`}
            delta={pctChange(now.pbt, ly.pbt)}
          />
          <StatTile
            label="Profit after tax"
            value={moneyShort(now.pat)}
            sub={`H1 2025: ${moneyShort(ly.pat)} loss`}
            delta={pctChange(now.pat, ly.pat)}
            deltaTone="good"
          />
        </div>
      </div>

      <Card
        title="What moved the result — H1 2025 to H1 2026"
        hint="The profit before tax bridge. Each bar is the year-on-year change in that line."
      >
        <Waterfall
          format={money}
          steps={[
            { name: "H1 2025 profit before tax", value: ly.pbt, type: "total" },
            { name: "Higher revenue", value: now.revenue - ly.revenue },
            { name: "Higher direct cost", value: -(now.directCost - ly.directCost) },
            { name: "Higher overheads", value: -(now.opex - ly.opex) },
            { name: "Higher finance income", value: now.financeIncome - ly.financeIncome },
            { name: "H1 2026 profit before tax", value: now.pbt, type: "total" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="The revenue mix inverted"
          hint="Share of half-year revenue by service line. Technical works led last year; logistics leads now."
        >
          <MixBars
            format={moneyShort}
            rows={[
              {
                label: "H1 2025",
                parts: segNow.map((s) => ({
                  name: s.name,
                  value: segLy.find((x) => x.name === s.name)?.revenue ?? 0,
                  color: SEGMENT_COLOR[s.name],
                })),
              },
              {
                label: "H1 2026",
                parts: segNow.map((s) => ({
                  name: s.name,
                  value: s.revenue,
                  color: SEGMENT_COLOR[s.name],
                })),
              },
            ]}
          />
        </Card>

        <Card title="Margins" hint="Measured on each period's own revenue.">
          <CompareFacets
            priorLabel="H1 2025"
            currentLabel="H1 2026"
            facets={[
              { metric: "Gross margin", prior: ly.grossMargin, current: now.grossMargin, format: (v) => pct(v) },
              {
                metric: "Operating margin",
                prior: ly.operatingMargin,
                current: now.operatingMargin,
                format: (v) => pct(v),
              },
              { metric: "Net margin", prior: ly.netMargin, current: now.netMargin, format: (v) => pct(v) },
            ]}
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

      <Card title="Overheads — H1 2026 against H1 2025" hint="Ordered by size of movement.">
        <DataTable
          caption="General and administrative expenses, half year comparison"
          columns={[
            { key: "line", label: "Expense" },
            { key: "a", label: "H1 2025", align: "right" },
            { key: "b", label: "H1 2026", align: "right" },
            { key: "chg", label: "Change", align: "right" },
          ]}
          rows={[
            ...opexRows.map((r) => ({
              key: r.name,
              cells: [r.name, money(r.ly), money(r.now), <MoneyDelta key="d" value={r.now - r.ly} />],
            })),
            {
              key: "total",
              emphasis: true,
              cells: [
                "Total overheads",
                money(ly.opex),
                money(now.opex),
                <MoneyDelta key="d" value={now.opex - ly.opex} />,
              ],
            },
          ]}
        />
      </Card>

      <Callout title="Reading the half year" items={report.notes.h1} />
    </div>
  );
}
