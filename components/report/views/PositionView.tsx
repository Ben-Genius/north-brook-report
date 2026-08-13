import { Callout, Card, DataTable, MoneyDelta, SectionTitle, StatTile } from "@/components/report/Primitives";
import { BarList, StackedComposition, Waterfall } from "@/components/report/Bars";
import { balanceSheetTotals, dso, pctChange, periods, relatedPartyNet, report } from "@/lib/report/model";
import { days, money, moneyShort, pct, pctSigned, times } from "@/lib/report/format";

const DAYS_IN_H1 = 181;

export function PositionView() {
  const bs = report.balanceSheet;
  const t = balanceSheetTotals();
  const rp = relatedPartyNet();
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

  const trading = cf.items.filter((i) => i.group === "Trading");
  const workingCapital = cf.items.filter((i) => i.group === "Working capital");
  const tradeReceivables = bs.receivablesSplit["Trade Receivables"];

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="Section 4 — position and cash">
          Balance sheet and cash at 30 June 2026
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatTile
            label="Total assets"
            value={moneyShort(t.jun2026.totalAssets)}
            sub={`31 Dec 2025: ${moneyShort(t.dec2025.totalAssets)}`}
            delta={pctChange(t.jun2026.totalAssets, t.dec2025.totalAssets)}
            deltaTone="neutral"
          />
          <StatTile
            label="Cash and bank"
            value={moneyShort(cash.jun2026)}
            sub={`31 Dec 2025: ${moneyShort(cash.dec2025)}`}
            delta={pctChange(cash.jun2026, cash.dec2025)}
          />
          <StatTile
            label="Total equity"
            value={moneyShort(t.jun2026.equity)}
            sub="after a GH¢ 3.28m prior-year adjustment"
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
            label="Net related-party position"
            value={moneyShort(rp.net)}
            sub={`${moneyShort(rp.dueFrom)} due from · ${moneyShort(rp.dueTo)} due to`}
          />
          <StatTile
            label="Debtor days"
            value={days(dso(tradeReceivables.jun2026, h1.revenue, DAYS_IN_H1))}
            sub={`trade receivables ${moneyShort(tradeReceivables.jun2026)} on H1 billings`}
          />
        </div>
      </div>

      <Card
        title="Where the cash came from — H1 2026"
        hint="Cash rose from GH¢ 202k to GH¢ 3.06m. Every cedi of it came from operations; there was no investing or financing activity."
      >
        <Waterfall
          format={money}
          labelWidth="15rem"
          steps={[
            { name: "Cash at 1 January 2026", value: cf.opening, type: "total" },
            {
              name: "Trading result and non-cash items",
              value: trading
                .filter((i) => !["Tax paid", "Prior-year adjustment"].includes(i.name))
                .reduce((s, i) => s + i.value, 0),
            },
            { name: "Tax paid", value: -56530 },
            { name: "Prior-year adjustment", value: -3673123 },
            { name: "Receivables collected", value: 12127965 },
            {
              name: "Related-party and payable settlements",
              value: workingCapital.filter((i) => i.value < 0).reduce((s, i) => s + i.value, 0),
            },
            { name: "Cash at 30 June 2026", value: cf.closing, type: "total" },
          ]}
        />
        <div className="mt-6">
          <DataTable
            caption="Cash flow statement for the six months ended 30 June 2026"
            columns={[
              { key: "line", label: "Cash flow detail" },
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
                cells: [
                  "Net cash from operating activities",
                  "",
                  money(cf.closing - cf.opening),
                ],
              },
              {
                key: "inv",
                muted: true,
                cells: ["Investing and financing activities", "", money(cf.investing + cf.financing)],
              },
            ]}
          />
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="What the company owns"
          hint="Asset composition at each date, drawn to the same scale."
        >
          <StackedComposition
            format={moneyShort}
            rows={[
              {
                label: "31 December 2025",
                parts: [
                  { name: "Trade & other receivables", value: receivables.dec2025, color: "var(--series-1)" },
                  { name: "Due from related parties", value: dueFrom.dec2025, color: "var(--series-2)" },
                  { name: "Cash & bank", value: cash.dec2025, color: "var(--series-3)" },
                  { name: "Property, plant & equipment", value: ppe.dec2025, color: "var(--series-4)" },
                ],
              },
              {
                label: "30 June 2026",
                parts: [
                  { name: "Trade & other receivables", value: receivables.jun2026, color: "var(--series-1)" },
                  { name: "Due from related parties", value: dueFrom.jun2026, color: "var(--series-2)" },
                  { name: "Cash & bank", value: cash.jun2026, color: "var(--series-3)" },
                  { name: "Property, plant & equipment", value: ppe.jun2026, color: "var(--series-4)" },
                ],
              },
            ]}
          />
        </Card>

        <Card title="How it is funded" hint="Liabilities and equity at each date, same scale.">
          <StackedComposition
            format={moneyShort}
            rows={[
              {
                label: "31 December 2025",
                parts: [
                  { name: "Trade & other payables", value: payables.dec2025, color: "var(--series-1)" },
                  { name: "Due to related parties", value: dueTo.dec2025, color: "var(--series-2)" },
                  { name: "Taxation", value: taxation.dec2025, color: "var(--series-3)" },
                  { name: "Deferred tax", value: deferred.dec2025, color: "var(--series-4)" },
                  { name: "Equity", value: t.dec2025.equity, color: "var(--series-5)" },
                ],
              },
              {
                label: "30 June 2026",
                parts: [
                  { name: "Trade & other payables", value: payables.jun2026, color: "var(--series-1)" },
                  { name: "Due to related parties", value: dueTo.jun2026, color: "var(--series-2)" },
                  { name: "Taxation", value: taxation.jun2026, color: "var(--series-3)" },
                  { name: "Deferred tax", value: deferred.jun2026, color: "var(--series-4)" },
                  { name: "Equity", value: t.jun2026.equity, color: "var(--series-5)" },
                ],
              },
            ]}
          />
        </Card>
      </div>

      <Card title="Balance sheet in full" hint="30 June 2026 against 31 December 2025.">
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
                `${l.name}`,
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
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Why equity fell while the company made a profit"
          hint="A prior-year adjustment charged directly to retained earnings outweighed the half-year profit."
        >
          <Waterfall
            format={money}
            labelWidth="13rem"
            steps={report.equityMovement.map((m) => ({
              name: m.name,
              value: m.value,
              type: m.type === "total" ? "total" : "step",
            }))}
          />
        </Card>

        <Card
          title="Related-party balances"
          hint="Gross exposure on both sides at 30 June 2026."
        >
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            Due from ({moneyShort(rp.dueFrom)})
          </p>
          <BarList
            format={money}
            labelWidth="8.5rem"
            color="var(--series-1)"
            items={report.relatedParties.dueFrom.map((r) => ({ name: r.name, value: r.value }))}
          />
          <p className="mb-2 mt-6 text-[12px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            Due to ({moneyShort(rp.dueTo)})
          </p>
          <BarList
            format={money}
            labelWidth="8.5rem"
            color="var(--series-2)"
            items={report.relatedParties.dueTo
              .filter((r) => r.value > 0)
              .map((r) => ({ name: r.name, value: r.value }))}
          />
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Liquidity against 30 June 2025"
          hint={bs.liquidityYoY.note}
        >
          <DataTable
            caption="Selected asset balances, 30 June 2026 against 30 June 2025"
            columns={[
              { key: "line", label: "GH¢" },
              { key: "a", label: "30 Jun 2025", align: "right" },
              { key: "b", label: "30 Jun 2026", align: "right" },
              { key: "pct", label: "%", align: "right" },
            ]}
            rows={["Cash & Bank", "Trade & Other Receivables", "Due from Related Parties"].map((k) => {
              const row = bs.liquidityYoY[k] as { jun2026: number; jun2025: number };
              return {
                key: k,
                cells: [
                  k,
                  money(row.jun2025),
                  money(row.jun2026),
                  pctSigned(pctChange(row.jun2026, row.jun2025)),
                ],
              };
            })}
          />
        </Card>

        <Card title="Tax position" hint="Charged to the profit and loss account in H1 2026, and what remains payable.">
          <DataTable
            caption="Tax and levy movements for the half year"
            columns={[
              { key: "line", label: "GH¢" },
              { key: "open", label: "Opening", align: "right" },
              { key: "chg", label: "Charged", align: "right" },
              { key: "paid", label: "Paid", align: "right" },
              { key: "close", label: "Closing", align: "right" },
            ]}
            rows={[
              { key: "cur", label: "Income tax", row: report.tax.currentTax },
              { key: "def", label: "Deferred tax", row: report.tax.deferredTax },
              { key: "lev", label: "Growth & Sustainability Levy", row: report.tax.levy },
            ].map(({ key, label, row }) => ({
              key,
              cells: [
                label,
                money(row.opening),
                money(row.charged),
                money(row.paid),
                money(row.closing),
              ],
            }))}
          />
          <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">
            Statutory payables of {moneyShort(bs.payablesSplit["Statutory Payables"].jun2026)} sit
            within trade and other payables and are separate from the tax liability above.
          </p>
        </Card>
      </div>

      <Callout title="Position and liquidity — what to watch" items={report.notes.position} tone="warn" />

      <p className="text-[12px] leading-relaxed text-[var(--ink-3)]">
        Equity ratio at 30 June 2026: {pct(t.jun2026.equity / t.jun2026.totalAssets)} of total assets.
      </p>
    </div>
  );
}
