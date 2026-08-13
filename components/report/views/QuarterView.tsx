import { Callout, Card, DataTable, SectionTitle, StatTile } from "@/components/report/Primitives";
import { BarList, CompareFacets, DivergingBarList, Waterfall } from "@/components/report/Bars";
import { SEGMENT_COLOR, pctChange, periods, report, segmentsFor } from "@/lib/report/model";
import { money, moneyShort, pct } from "@/lib/report/format";

export function QuarterView() {
  const q2 = periods.q2_2026;
  const q2ly = periods.q2_2025;
  const segs = segmentsFor("Q2 2026");

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="Section 1 — the quarter">
          Q2 2026 at a glance · 1 April – 30 June 2026
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatTile
            label="Revenue"
            value={moneyShort(q2.revenue)}
            delta={pctChange(q2.revenue, q2ly.revenue)}
            deltaLabel="vs Q2 2025"
          />
          <StatTile
            label="Gross profit"
            value={moneyShort(q2.grossProfit)}
            sub={`${pct(q2.grossMargin)} margin`}
            delta={pctChange(q2.grossProfit, q2ly.grossProfit)}
            deltaTone="good"
            deltaLabel="vs Q2 2025 loss"
          />
          <StatTile
            label="Overheads"
            value={moneyShort(q2.opex)}
            sub={`${pct(q2.opex / q2.revenue)} of revenue`}
            delta={pctChange(q2.opex, q2ly.opex)}
            deltaTone="bad"
            deltaLabel="vs Q2 2025"
          />
          <StatTile
            label="Operating result"
            value={moneyShort(q2.operatingProfit)}
            sub={`${pct(q2.operatingMargin)} margin`}
            delta={pctChange(q2.operatingProfit, q2ly.operatingProfit)}
            deltaTone="good"
            deltaLabel="smaller loss than Q2 2025"
          />
          <StatTile
            label="Loss before tax"
            value={moneyShort(q2.pbt)}
            sub={`after ${moneyShort(q2.financeIncome)} finance income`}
            delta={pctChange(q2.pbt, q2ly.pbt)}
            deltaTone="good"
            deltaLabel="vs Q2 2025"
          />
          <StatTile
            label="Loss after tax"
            value={moneyShort(q2.pat)}
            sub={`net tax credit of ${moneyShort(-q2.tax)}`}
            delta={pctChange(q2.pat, q2ly.pat)}
            deltaTone="good"
            deltaLabel="vs Q2 2025"
          />
        </div>
      </div>

      <Card
        title="From revenue to the bottom line"
        hint="Every cedi billed in Q2 2026, and what it was consumed by. Subtotals in black."
      >
        <Waterfall
          format={money}
          steps={[
            { name: "Revenue", value: q2.revenue, type: "total" },
            { name: "Direct cost", value: -q2.directCost },
            { name: "Gross profit", value: q2.grossProfit, type: "total" },
            { name: "Overheads", value: -q2.opex },
            { name: "Operating result", value: q2.operatingProfit, type: "total" },
            { name: "Finance income", value: q2.financeIncome },
            { name: "Loss before tax", value: q2.pbt, type: "total" },
            { name: "Tax credit", value: -q2.tax },
            { name: "Loss after tax", value: q2.pat, type: "total" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Where Q2 revenue came from" hint="Billings by service line.">
          <BarList
            format={money}
            items={segs.map((s) => ({
              name: s.name,
              value: s.revenue,
              color: SEGMENT_COLOR[s.name],
              note: pct(s.revenueShare, 0),
            }))}
          />
        </Card>

        <Card
          title="What each service line earned"
          hint="Gross profit after direct cost. Manpower ran at a loss in the quarter."
        >
          <DivergingBarList
            format={money}
            items={segs
              .slice()
              .sort((a, b) => b.grossProfit - a.grossProfit)
              .map((s) => ({
                name: s.name,
                value: s.grossProfit,
                color: SEGMENT_COLOR[s.name],
                note: pct(s.grossMargin, 1),
              }))}
          />
        </Card>
      </div>

      <Card title="Service lines in full — Q2 2026">
        <DataTable
          caption="Q2 2026 revenue, direct cost and gross profit by service line"
          columns={[
            { key: "name", label: "Service line" },
            { key: "rev", label: "Revenue", align: "right" },
            { key: "cost", label: "Direct cost", align: "right" },
            { key: "gp", label: "Gross profit", align: "right" },
            { key: "gm", label: "Margin", align: "right" },
          ]}
          rows={[
            ...segs.map((s) => ({
              key: s.name,
              cells: [s.name, money(s.revenue), money(s.directCost), money(s.grossProfit), pct(s.grossMargin)],
            })),
            {
              key: "total",
              emphasis: true,
              cells: [
                "Total",
                money(q2.revenue),
                money(q2.directCost),
                money(q2.grossProfit),
                pct(q2.grossMargin),
              ],
            },
          ]}
        />
      </Card>

      <Card
        title="Q2 2026 against Q2 2025"
        hint="The same quarter one year earlier. Each metric is scaled to itself."
      >
        <CompareFacets
          priorLabel="Q2 2025"
          currentLabel="Q2 2026"
          facets={[
            { metric: "Revenue", prior: q2ly.revenue, current: q2.revenue, format: moneyShort },
            { metric: "Direct cost", prior: q2ly.directCost, current: q2.directCost, format: moneyShort },
            { metric: "Gross profit", prior: q2ly.grossProfit, current: q2.grossProfit, format: moneyShort },
            { metric: "Overheads", prior: q2ly.opex, current: q2.opex, format: moneyShort },
            {
              metric: "Operating result",
              prior: q2ly.operatingProfit,
              current: q2.operatingProfit,
              format: moneyShort,
            },
            { metric: "Result before tax", prior: q2ly.pbt, current: q2.pbt, format: moneyShort },
          ]}
        />
      </Card>

      <Callout title="What the board should take from Q2" items={report.notes.q2} />
    </div>
  );
}
