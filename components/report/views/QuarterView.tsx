import { Callout, Card, DataTable, SectionTitle, StatTile } from "@/components/report/Primitives";
import { GroupedBars, MixPie, SignedBars, WaterfallChart } from "@/components/report/Charts";
import { SEGMENT_COLOR, pctChange, periods, report, segmentsFor } from "@/lib/report/model";
import { money, moneyShort, pct } from "@/lib/report/format";

export function QuarterView() {
  const q2 = periods.q2_2026;
  const ly = periods.q2_2025;
  const segs = segmentsFor("Q2 2026");

  return (
    <div className="space-y-7">
      <SectionTitle kicker="01 · The quarter">Q2 2026 · 1 April to 30 June 2026</SectionTitle>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Revenue"
          value={moneyShort(q2.revenue)}
          sub={`Q2 2025: ${moneyShort(ly.revenue)}`}
          delta={pctChange(q2.revenue, ly.revenue)}
        />
        <StatTile
          label="Gross profit"
          value={moneyShort(q2.grossProfit)}
          sub={`${pct(q2.grossMargin)} margin`}
          delta={pctChange(q2.grossProfit, ly.grossProfit)}
          deltaTone="good"
        />
        <StatTile
          label="Operating result"
          value={moneyShort(q2.operatingProfit)}
          sub={`overheads ${moneyShort(q2.opex)}`}
          delta={pctChange(q2.operatingProfit, ly.operatingProfit)}
          deltaTone="good"
        />
        <StatTile
          label="Result after tax"
          value={moneyShort(q2.pat)}
          sub={`tax credit ${moneyShort(-q2.tax)}`}
          delta={pctChange(q2.pat, ly.pat)}
          deltaTone="good"
        />
      </div>

      <Card
        title="From revenue to the bottom line"
        hint="Waterfall of the quarter. Black bars are subtotals; red bars are what consumed the revenue."
      >
        <WaterfallChart
          height={330}
          steps={[
            { name: "Revenue", value: q2.revenue, type: "total" },
            { name: "Direct cost", value: -q2.directCost },
            { name: "Gross profit", value: q2.grossProfit, type: "total" },
            { name: "Overheads", value: -q2.opex },
            { name: "Operating", value: q2.operatingProfit, type: "total" },
            { name: "Finance income", value: q2.financeIncome },
            { name: "Before tax", value: q2.pbt, type: "total" },
            { name: "Tax credit", value: -q2.tax },
            { name: "After tax", value: q2.pat, type: "total" },
          ]}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Where the revenue came from" hint="Share of Q2 billings by service line.">
          <MixPie
            height={250}
            centreValue={moneyShort(q2.revenue)}
            centreLabel="Q2 billings"
            data={segs.map((s) => ({ name: s.name, value: s.revenue, color: SEGMENT_COLOR[s.name] }))}
          />
        </Card>

        <Card title="What each line earned" hint="Gross profit after direct cost. Manpower ran at a loss.">
          <SignedBars
            height={210}
            labelWidth={132}
            positiveLabel="Gross profit"
            negativeLabel="Gross loss"
            data={segs
              .slice()
              .sort((a, b) => b.grossProfit - a.grossProfit)
              .map((s) => ({ name: s.name, value: s.grossProfit }))}
            footnote={segs
              .map((s) => `${s.name} ${pct(s.grossMargin)}`)
              .join("  ·  ")}
          />
        </Card>
      </div>

      <Card title="Service lines and the quarter a year ago">
        <DataTable
          caption="Q2 2026 by service line, and Q2 2026 against Q2 2025"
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
                "Total Q2 2026",
                money(q2.revenue),
                money(q2.directCost),
                money(q2.grossProfit),
                pct(q2.grossMargin),
              ],
            },
          ]}
        />
        <div className="mt-6">
          <GroupedBars
            height={280}
            data={[
              { period: "Revenue", "Q2 2025": ly.revenue, "Q2 2026": q2.revenue },
              { period: "Gross profit", "Q2 2025": ly.grossProfit, "Q2 2026": q2.grossProfit },
              { period: "Overheads", "Q2 2025": ly.opex, "Q2 2026": q2.opex },
              { period: "Before tax", "Q2 2025": ly.pbt, "Q2 2026": q2.pbt },
            ]}
            series={[
              { key: "Q2 2025", name: "Q2 2025", color: "#c7c6c0" },
              { key: "Q2 2026", name: "Q2 2026", color: "var(--series-1)" },
            ]}
            footnote="Bars below the zero line are losses."
          />
        </div>
      </Card>

      <Callout title="What the board should take from Q2" items={report.notes.q2} />
    </div>
  );
}
