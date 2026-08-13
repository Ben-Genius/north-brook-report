import { Callout, Card, DataTable, MoneyDelta, SectionTitle, StatTile } from "@/components/report/Primitives";
import { HorizontalBars, StackedBars, WaterfallChart } from "@/components/report/Charts";
import { balanceSheetTotals, dso, pctChange, periods, relatedPartyNet, report } from "@/lib/report/model";
import { days, money, moneyShort, pct, times } from "@/lib/report/format";

const DAYS_IN_H1 = 181;

export function StatementsView() {
  const bs = report.balanceSheet;
  const t = balanceSheetTotals();
  const rp = relatedPartyNet();
  const q2 = periods.q2_2026;
  const h1 = periods.h1_2026;
  const cf = report.cashFlow;

  const line = (name: string) => bs.lines.find((l) => l.name === name)!;
  const receivables = line("Trade & Other Receivables");
  const dueFrom = line("Due from Related Parties");
  const cash = line("Cash & Bank");
  const ppe = line("Property, Plant & Equipment");
  const payables = line("Trade & Other Payables");
  const taxation = line("Taxation");
  const dueTo = line("Due to Related Parties");
  const deferred = line("Deferred Tax");
  const tradeReceivables = bs.receivablesSplit["Trade Receivables"];

  const plRows = [
    { key: "rev", label: "Revenue", q: q2.revenue, h: h1.revenue },
    { key: "dc", label: "Direct cost (cost of sales)", q: -q2.directCost, h: -h1.directCost },
    { key: "gp", label: "Gross profit", q: q2.grossProfit, h: h1.grossProfit, emphasis: true },
    { key: "opex", label: "General and administrative expenses", q: -q2.opex, h: -h1.opex },
    { key: "op", label: "Operating result", q: q2.operatingProfit, h: h1.operatingProfit, emphasis: true },
    { key: "fin", label: "Finance income", q: q2.financeIncome, h: h1.financeIncome },
    { key: "fic", label: "Finance charge", q: 0, h: 0 },
    { key: "pbt", label: "Result before tax", q: q2.pbt, h: h1.pbt, emphasis: true },
    { key: "tax", label: "Tax expense and levy", q: -q2.tax, h: -h1.tax },
    { key: "pat", label: "Result after tax", q: q2.pat, h: h1.pat, emphasis: true },
  ];

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="Section 5 — the core statements">
          Income statement, balance sheet and cash flow
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Total assets"
            value={moneyShort(t.jun2026.totalAssets)}
            sub={`31 Dec 2025: ${moneyShort(t.dec2025.totalAssets)}`}
            delta={pctChange(t.jun2026.totalAssets, t.dec2025.totalAssets)}
            deltaTone="neutral"
          />
          <StatTile
            label="Total equity"
            value={moneyShort(t.jun2026.equity)}
            sub={`${pct(t.jun2026.equity / t.jun2026.totalAssets)} of total assets`}
            delta={pctChange(t.jun2026.equity, t.dec2025.equity)}
            deltaTone="bad"
          />
          <StatTile
            label="Current ratio"
            value={times(t.jun2026.currentRatio)}
            sub={`working capital ${moneyShort(t.jun2026.workingCapital)}`}
            delta={pctChange(t.jun2026.currentRatio, t.dec2025.currentRatio)}
            deltaTone="good"
          />
          <StatTile
            label="Debtor days"
            value={days(dso(tradeReceivables.jun2026, h1.revenue, DAYS_IN_H1))}
            sub={`trade receivables ${moneyShort(tradeReceivables.jun2026)}`}
          />
        </div>
      </div>

      <Card
        title="1 · Income statement"
        hint="Q2 2026 standalone and the six months to 30 June 2026. Brackets are outflows."
      >
        <DataTable
          caption="Statement of comprehensive income"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "q", label: "Q2 2026", align: "right" },
            { key: "h", label: "H1 2026", align: "right" },
          ]}
          rows={plRows.map((r) => ({
            key: r.key,
            emphasis: r.emphasis,
            cells: [r.label, money(r.q), money(r.h)],
          }))}
        />
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">
          Gross margin {pct(h1.grossMargin)} for the half. The Growth &amp; Sustainability Levy is
          included in tax expense, not in administrative expenses.
        </p>
      </Card>

      <Card title="2 · Balance sheet" hint="30 June 2026 against 31 December 2025.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-[13px] font-semibold text-[var(--ink)]">What the company owns</p>
            <StackedBars
              height={200}
              data={[
                {
                  period: "31 Dec 2025",
                  Receivables: receivables.dec2025,
                  "Due from related parties": dueFrom.dec2025,
                  "Cash and bank": cash.dec2025,
                  "Property, plant and equipment": ppe.dec2025,
                },
                {
                  period: "30 Jun 2026",
                  Receivables: receivables.jun2026,
                  "Due from related parties": dueFrom.jun2026,
                  "Cash and bank": cash.jun2026,
                  "Property, plant and equipment": ppe.jun2026,
                },
              ]}
              series={[
                { key: "Receivables", name: "Trade and other receivables", color: "var(--series-1)" },
                { key: "Due from related parties", name: "Due from related parties", color: "var(--series-2)" },
                { key: "Cash and bank", name: "Cash and bank", color: "var(--series-3)" },
                { key: "Property, plant and equipment", name: "Property, plant and equipment", color: "var(--series-4)" },
              ]}
            />
          </div>
          <div>
            <p className="mb-3 text-[13px] font-semibold text-[var(--ink)]">How it is funded</p>
            <StackedBars
              height={200}
              data={[
                {
                  period: "31 Dec 2025",
                  Payables: payables.dec2025,
                  "Due to related parties": dueTo.dec2025,
                  Taxation: taxation.dec2025,
                  "Deferred tax": deferred.dec2025,
                  Equity: t.dec2025.equity,
                },
                {
                  period: "30 Jun 2026",
                  Payables: payables.jun2026,
                  "Due to related parties": dueTo.jun2026,
                  Taxation: taxation.jun2026,
                  "Deferred tax": deferred.jun2026,
                  Equity: t.jun2026.equity,
                },
              ]}
              series={[
                { key: "Payables", name: "Trade and other payables", color: "var(--series-1)" },
                { key: "Due to related parties", name: "Due to related parties", color: "var(--series-2)" },
                { key: "Taxation", name: "Taxation", color: "var(--series-3)" },
                { key: "Deferred tax", name: "Deferred tax", color: "var(--series-4)" },
                { key: "Equity", name: "Equity", color: "var(--series-5)" },
              ]}
            />
          </div>
        </div>

        <div className="mt-7">
          <DataTable
            caption="Statement of financial position"
            columns={[
              { key: "line", label: "GH¢" },
              { key: "a", label: "31 Dec 2025", align: "right" },
              { key: "b", label: "30 Jun 2026", align: "right" },
              { key: "chg", label: "Movement", align: "right" },
            ]}
            rows={[
              ...bs.lines.map((l) => ({
                key: l.name,
                cells: [
                  l.name,
                  money(l.dec2025),
                  money(l.jun2026),
                  <MoneyDelta key="d" value={l.jun2026 - l.dec2025} />,
                ],
              })),
              {
                key: "ta",
                emphasis: true,
                cells: [
                  "Total assets",
                  money(t.dec2025.totalAssets),
                  money(t.jun2026.totalAssets),
                  <MoneyDelta key="d" value={t.jun2026.totalAssets - t.dec2025.totalAssets} />,
                ],
              },
              {
                key: "tl",
                emphasis: true,
                cells: [
                  "Total liabilities",
                  money(t.dec2025.totalLiabilities),
                  money(t.jun2026.totalLiabilities),
                  <MoneyDelta key="d" value={t.jun2026.totalLiabilities - t.dec2025.totalLiabilities} />,
                ],
              },
              {
                key: "eq",
                emphasis: true,
                cells: [
                  "Total equity",
                  money(t.dec2025.equity),
                  money(t.jun2026.equity),
                  <MoneyDelta key="d" value={t.jun2026.equity - t.dec2025.equity} />,
                ],
              },
            ]}
          />
        </div>
      </Card>

      <Card
        title="3 · Cash flow"
        hint="Cash rose from GH¢ 202k to GH¢ 3.06m in the half. All of it came from operations — there was no investing or financing activity."
      >
        <WaterfallChart
          height={330}
          steps={[
            { name: "Opening cash", value: cf.opening, type: "total" },
            {
              name: "Trading and non-cash",
              value: cf.items
                .filter((i) => i.group === "Trading" && !["Tax paid", "Prior-year adjustment"].includes(i.name))
                .reduce((s, i) => s + i.value, 0),
            },
            { name: "Tax paid", value: -56530 },
            { name: "Prior-year adj.", value: -3673123 },
            { name: "Receivables collected", value: 12127965 },
            {
              name: "Payables settled",
              value: cf.items.filter((i) => i.group === "Working capital" && i.value < 0).reduce((s, i) => s + i.value, 0),
            },
            { name: "Closing cash", value: cf.closing, type: "total" },
          ]}
        />
        <div className="mt-6">
          <DataTable
            caption="Statement of cash flows for the six months ended 30 June 2026"
            columns={[
              { key: "line", label: "Line" },
              { key: "grp", label: "Group" },
              { key: "val", label: "GH¢", align: "right" },
            ]}
            rows={[
              ...cf.items.map((i) => ({
                key: i.name,
                cells: [i.name, i.group, <MoneyDelta key="v" value={i.value} />],
              })),
              {
                key: "net",
                emphasis: true,
                cells: ["Net cash from operating activities", "", money(cf.closing - cf.opening)],
              },
              {
                key: "inv",
                muted: true,
                cells: ["Investing and financing activities", "", money(cf.investing + cf.financing)],
              },
              {
                key: "close",
                emphasis: true,
                cells: ["Cash and cash equivalents at 30 June 2026", "", money(cf.closing)],
              },
            ]}
          />
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Why equity fell while the company made a profit"
          hint="A prior-year adjustment charged directly to retained earnings outweighed the half-year profit."
        >
          <WaterfallChart
            height={290}
            steps={report.equityMovement.map((m) => ({
              name: m.name.replace(" 2026", "").replace("Balance at ", ""),
              value: m.value,
              type: m.type === "total" ? "total" : "step",
            }))}
          />
        </Card>

        <Card title="Related-party balances" hint={`Net position: ${moneyShort(rp.net)} receivable.`}>
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            Due from ({moneyShort(rp.dueFrom)})
          </p>
          <HorizontalBars
            height={150}
            labelWidth={92}
            data={report.relatedParties.dueFrom.map((r) => ({
              name: r.name,
              value: r.value,
              color: "var(--series-1)",
            }))}
          />
          <p className="mb-2 mt-5 text-[12px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            Due to ({moneyShort(rp.dueTo)})
          </p>
          <HorizontalBars
            height={150}
            labelWidth={92}
            data={report.relatedParties.dueTo
              .filter((r) => r.value > 0)
              .map((r) => ({ name: r.name, value: r.value, color: "var(--series-2)" }))}
          />
        </Card>
      </div>

      <Card title="Liquidity against 30 June 2025" hint={bs.liquidityYoY.note}>
        <DataTable
          caption="Selected asset balances, 30 June 2026 against 30 June 2025"
          columns={[
            { key: "line", label: "GH¢" },
            { key: "a", label: "30 Jun 2025", align: "right" },
            { key: "b", label: "30 Jun 2026", align: "right" },
            { key: "chg", label: "Movement", align: "right" },
          ]}
          rows={["Cash & Bank", "Trade & Other Receivables", "Due from Related Parties"].map((k) => {
            const row = bs.liquidityYoY[k] as { jun2026: number; jun2025: number };
            return {
              key: k,
              cells: [
                k,
                money(row.jun2025),
                money(row.jun2026),
                <MoneyDelta key="d" value={row.jun2026 - row.jun2025} />,
              ],
            };
          })}
        />
      </Card>

      <Callout title="Position and liquidity — what to watch" items={report.notes.position} tone="warn" />
    </div>
  );
}
