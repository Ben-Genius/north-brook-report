"use client";

import { Card, SectionTitle, StatTile } from "@/components/board/Card";
import { KeyMessage, RiskCard } from "@/components/board/Briefing";
import { WaterfallChart } from "@/components/report/Charts";
import { change, margins, q3, ratios, segments, sumParties } from "@/lib/report/q3";
import { moneyShort as m, pct } from "@/lib/report/format";

const SEP = "Sep 2026 accounts (vs Sep 2025)";
const DEC = "Sep 2026 accounts (vs Dec 2025)";
const JUN = "Jun 2026 accounts";

/** GH¢ millions to 2 dp for bridge labels: +1.23 / −1.23 for steps, 1.23 / (1.23) for totals. */
const bridgeLabel = (v: number, isTotal: boolean) => {
  const n = Math.abs(v / 1e6).toFixed(2);
  if (isTotal) return v < 0 ? `(${n})` : n;
  return `${v >= 0 ? "+" : "−"}${n}`;
};

export function ExecutiveSummary() {
  const { sep26: a, sep25: b, jun26: h } = q3.pnl;
  const bs = (name: string) => q3.balanceSheet.find((l) => l.name === name)!;
  const cash = bs("Cash & bank");
  const rpFrom = bs("Due from related parties");
  const t = q3.balanceTotals;
  const seg26 = Object.fromEntries(segments("sep26").map((s) => [s.name, s]));
  const seg25 = Object.fromEntries(segments("sep25").map((s) => [s.name, s]));
  const macwest = q3.relatedParties.dueFrom.find((p) => p.name === "Macwest")!;
  const director = q3.relatedParties.dueFrom.find((p) => p.name === "A director")!;
  const fx = (n: string) => q3.opex.find((o) => o.name === n)!;
  const stat = q3.splits.statutoryPayables;
  const r26 = ratios("sep26");
  const r25 = ratios("sep25");
  const netRp = sumParties(q3.relatedParties.dueFrom, "sep26") - sumParties(q3.relatedParties.dueTo, "sep26");

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle
          sectionNumber="01"
          anchor="Summary"
          lead={`Revenue for the nine months was ${Math.abs(change(a.revenue, b.revenue)! * 100).toFixed(0)}% lower than in the same months of 2025 and margins narrowed, so the business made an operating loss of ${m(-a.operatingProfit)}. Foreign exchange gains brought the result to break-even. Cash at 30 September was ${m(cash.sep26)} against ${m(t.sep26.currentLiabilities)} due within a year.`}
        >
          Summary
        </SectionTitle>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatTile
            label="Revenue, 9M 2026"
            value={m(a.revenue)}
            delta={change(a.revenue, b.revenue)}
            sub={`9M 2025: ${m(b.revenue)}`}
          />
          <StatTile
            label="Gross margin, 9M 2026"
            value={pct(margins(a).gross)}
            delta={margins(a).gross - margins(b).gross}
            deltaUnit="pts"
            sub={`9M 2025: ${pct(margins(b).gross)}`}
          />
          <StatTile
            label="Profit / (loss) after tax, 9M 2026"
            value={m(a.pat)}
            loss={a.pat < 0}
            delta={a.pat - b.pat}
            deltaUnit="money"
            sub={`9M 2025: ${m(b.pat)}`}
          />
          <StatTile
            label="Cash and bank, 30 Sep 2026"
            value={m(cash.sep26)}
            delta={cash.sep26 - cash.sep25}
            deltaUnit="money"
            sub={`30 Sep 2025: ${m(cash.sep25)}`}
          />
          <StatTile
            label="Due from related parties, 30 Sep 2026"
            value={m(rpFrom.sep26)}
            delta={rpFrom.sep26 - rpFrom.sep25}
            deltaUnit="money"
            deltaTone="bad"
            sub={`30 Sep 2025: ${m(rpFrom.sep25)}`}
          />
          <StatTile
            label="Total equity, 30 Sep 2026"
            value={m(t.sep26.equity)}
            delta={t.sep26.equity - t.sep25.equity}
            deltaUnit="money"
            sub={`30 Sep 2025: ${m(t.sep25.equity)}`}
          />
        </div>
      </section>

      <Card
        title="Why profit moved: 9M 2025 to 9M 2026"
        hint="Profit after tax, GH¢ millions. Each bar shows how much one line added to or took from profit."
      >
        <WaterfallChart
          height={340}
          legendNames={{ total: "Profit after tax", add: "Increased profit", subtract: "Reduced profit" }}
          barLabel={bridgeLabel}
          steps={[
            { name: "9M 2025", value: b.pat, type: "total" },
            { name: "Revenue", value: a.revenue - b.revenue },
            { name: "Direct cost", value: -(a.directCost - b.directCost) },
            { name: "Overheads", value: -(a.opex - b.opex) },
            { name: "Net finance", value: a.financeIncome - b.financeIncome },
            { name: "Tax & levy", value: -(a.tax - b.tax) },
            { name: "9M 2026", value: a.pat, type: "total" },
          ]}
        />
      </Card>

      <section data-anchor="Key messages">
        <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--ink)]">Key messages for the board</h3>
        <p className="mt-1 text-[14px] text-[var(--ink-2)]">
          Open “Show figures” on any message to see the numbers behind it and where they come from.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <KeyMessage
            n={1}
            title="Revenue fell by more than 40%"
            figures={[
              { label: "Revenue, 9M 2026", value: m(a.revenue), source: `${SEP} · Income statement` },
              { label: "Revenue, 9M 2025", value: m(b.revenue), source: `${SEP} · Income statement` },
              { label: "Technical Works revenue, 9M 2026", value: m(seg26["Technical Works"].revenue), source: `${SEP} · Note 4` },
              { label: "Technical Works revenue, 9M 2025", value: m(seg25["Technical Works"].revenue), source: `${SEP} · Note 4` },
            ]}
          >
            Revenue for January to September 2026 was {m(a.revenue)}, {Math.abs(change(a.revenue, b.revenue)! * 100).toFixed(0)}% less than
            the same months of 2025. Every service line billed less; Technical Works fell furthest, from{" "}
            {m(seg25["Technical Works"].revenue)} to {m(seg26["Technical Works"].revenue)}.
          </KeyMessage>

          <KeyMessage
            n={2}
            title="Margins narrowed"
            figures={[
              { label: "Gross margin, 9M 2026", value: pct(margins(a).gross), source: `${SEP} · Income statement` },
              { label: "Gross margin, 9M 2025", value: pct(margins(b).gross), source: `${SEP} · Income statement` },
              { label: "Logistics margin, 9M 2026", value: pct(seg26.Logistics.margin), source: `${SEP} · Notes 4 and 5` },
              { label: "Logistics margin, 9M 2025", value: pct(seg25.Logistics.margin), source: `${SEP} · Notes 4 and 5` },
              { label: "Logistics share of revenue, 9M 2026", value: pct(seg26.Logistics.revenue / a.revenue), source: `${SEP} · Note 4` },
            ]}
          >
            Gross profit was {pct(margins(a).gross)} of revenue, down from {pct(margins(b).gross)}. Logistics, now{" "}
            {pct(seg26.Logistics.revenue / a.revenue, 0)} of revenue, earned {pct(seg26.Logistics.margin)} against{" "}
            {pct(seg25.Logistics.margin)} a year earlier.
          </KeyMessage>

          <KeyMessage
            n={3}
            title="Overheads rose while revenue fell"
            figures={[
              { label: "Overheads, 9M 2026", value: m(a.opex), source: `${SEP} · Note 6a` },
              { label: "Overheads, 9M 2025", value: m(b.opex), source: `${SEP} · Note 6a` },
              { label: "Foreign exchange loss, 9M 2026", value: m(fx("Foreign exchange loss").sep26), source: `${SEP} · Note 6a` },
              { label: "Shared services cost, 9M 2026", value: m(fx("Shared services cost").sep26), source: `${SEP} · Note 6a` },
              { label: "Bank charges and interest, 9M 2026", value: m(fx("Bank charges and interest").sep26), source: `${SEP} · Note 6a` },
            ]}
          >
            Administrative expenses rose {Math.abs(change(a.opex, b.opex)! * 100).toFixed(0)}% to {m(a.opex)}. The largest new costs
            were a foreign exchange loss of {m(fx("Foreign exchange loss").sep26)} and shared services of{" "}
            {m(fx("Shared services cost").sep26)}; bank charges rose to {m(fx("Bank charges and interest").sep26)}.
          </KeyMessage>

          <KeyMessage
            n={4}
            title="Exchange gains brought the period to break-even"
            figures={[
              { label: "Operating result, 9M 2026", value: m(a.operatingProfit), source: `${SEP} · Income statement` },
              { label: "Finance income (exchange gains), 9M 2026", value: m(a.financeIncome), source: `${SEP} · Note 6c` },
              { label: "Profit / (loss) after tax, 9M 2026", value: m(a.pat), source: `${SEP} · Income statement` },
              { label: "Profit after tax, 9M 2025", value: m(b.pat), source: `${SEP} · Income statement` },
            ]}
          >
            The business made an operating loss of {m(-a.operatingProfit)}. Foreign exchange gains of {m(a.financeIncome)} offset
            it, leaving a loss after tax of {m(-a.pat)} against a profit of {m(b.pat)} in 2025.
          </KeyMessage>

          <KeyMessage
            n={5}
            title={`Related parties owe North-Brook ${m(rpFrom.sep26)}`}
            figures={[
              { label: "Due from related parties, 30 Sep 2026", value: m(rpFrom.sep26), source: `${SEP} · Note 14` },
              { label: "Due from related parties, 30 Sep 2025", value: m(rpFrom.sep25), source: `${SEP} · Note 14` },
              { label: "Due from Macwest, 30 Sep 2026", value: m(macwest.sep26), source: `${SEP} · Note 14` },
              { label: "Due from a director, 30 Sep 2026", value: m(director.sep26), source: `${SEP} · Note 14` },
              { label: "Total assets, 30 Sep 2026", value: m(t.sep26.totalAssets), source: `${SEP} · Statement of financial position` },
            ]}
          >
            Amounts owed by related companies and a director were {m(rpFrom.sep26)} at 30 September, up from {m(rpFrom.sep25)} a year
            earlier — half of total assets. Macwest owes {m(macwest.sep26)} ({pct(macwest.sep26 / rpFrom.sep26, 0)}). Net of what
            North-Brook owes related parties, the position is {m(netRp)} receivable.
          </KeyMessage>

          <KeyMessage
            n={6}
            title="The June and September accounts do not reconcile"
            figures={[
              { label: "Revenue, H1 to 30 Jun 2026", value: m(h.revenue), source: `${JUN} · Income statement` },
              { label: "Revenue, 9M to 30 Sep 2026", value: m(a.revenue), source: `${SEP} · Income statement` },
              { label: "Logistics revenue, H1 2026", value: m(q3.segments[0].revenue.jun26), source: `${JUN} · Note 4` },
              { label: "Logistics revenue, 9M 2026", value: m(q3.segments[0].revenue.sep26), source: `${SEP} · Note 4` },
              {
                label: "Retained earnings at 1 Jan 2026 (Sep / Jun accounts)",
                value: `${m(q3.reconciliation.openingEquitySepPack - 100000)} / ${m(q3.reconciliation.openingEquityJunePack - 100000)}`,
                source: `${DEC} · ${JUN}`,
              },
            ]}
          >
            Nine-month revenue is only {m(a.revenue - h.revenue)} above the half year, and logistics revenue is lower at nine months
            than at six. The half year appears to have been revised after the June accounts were issued; see “Since June”.
          </KeyMessage>
        </div>
      </section>

      <section data-anchor="Risks">
        <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--ink)]">Risks requiring board attention</h3>
        <p className="mt-1 text-[14px] text-[var(--ink-2)]">
          <span className="font-semibold text-[var(--ink)]">High:</span> could affect the company’s ability to pay its bills, or
          needs a board decision now. <span className="ml-3 font-semibold text-[var(--ink)]">Medium:</span> needs watching; report
          on it each quarter.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <RiskCard
            title="Cash and liquidity"
            level="High"
            why={`cash covers ${pct(cash.sep26 / t.sep26.currentLiabilities, 0)} of what falls due within a year, and the quick ratio has more than halved in a year.`}
            action="Ask management for a 13-week cash forecast and a collection plan for trade receivables."
            figures={[
              { label: "Cash and bank, 30 Sep 2026", value: m(cash.sep26), source: `${SEP} · Note 10` },
              { label: "Current liabilities, 30 Sep 2026", value: m(t.sep26.currentLiabilities), source: `${SEP} · Statement of financial position` },
              { label: "Quick ratio, 30 Sep 2026 / 2025", value: `${r26.quick.toFixed(2)}× / ${r25.quick.toFixed(2)}×`, source: "Calculated" },
              { label: "Trade receivables, 30 Sep 2026", value: m(q3.splits.tradeReceivables.sep26), source: `${SEP} · Note 9` },
            ]}
          >
            Cash at 30 September was {m(cash.sep26)}, down from {m(cash.jun26)} at 30 June, against current liabilities of{" "}
            {m(t.sep26.currentLiabilities)}.
          </RiskCard>

          <RiskCard
            title="Statutory payables"
            level="High"
            why="unpaid statutory obligations attract penalties and interest, and they are now the largest single liability."
            action="Ask management for a dated payment plan for the arrears."
            figures={[
              { label: "Statutory payables, 30 Sep 2026", value: m(stat.sep26), source: `${SEP} · Note 11` },
              { label: "Statutory payables, 30 Sep 2025", value: m(stat.sep25), source: `${SEP} · Note 11` },
              { label: "Fines and penalties, 9M 2026", value: m(fx("Fines and penalties").sep26), source: `${SEP} · Note 6a` },
            ]}
          >
            Statutory payables were {m(stat.sep26)} at 30 September, up from {m(stat.sep25)} a year earlier —{" "}
            {pct(stat.sep26 / t.sep26.currentLiabilities, 0)} of current liabilities.
          </RiskCard>

          <RiskCard
            title="Reliability of the reported figures"
            level="High"
            why="the board cannot rely on the Q3 movement until the half year is reconciled to the September accounts."
            action="Ask finance to reconcile H1 2026 to the September accounts and explain each revision."
            figures={[
              { label: "Implied Q3 revenue (9M less H1)", value: m(a.revenue - h.revenue), source: `${SEP} · ${JUN}` },
              { label: "Implied Q3 result after tax", value: m(a.pat - h.pat), source: `${SEP} · ${JUN}` },
            ]}
          >
            The two sets of accounts imply third-quarter revenue of {m(a.revenue - h.revenue)} and a third-quarter loss after tax of{" "}
            {m(-(a.pat - h.pat))}.
          </RiskCard>

          <RiskCard
            title="Related-party exposure"
            level="Medium"
            why={`the position is a net receivable of ${m(netRp)}, but recovery depends on group companies and a director.`}
            action="Confirm settlement terms and a timetable for the Macwest and director balances."
            figures={[
              { label: "Due from Macwest, 30 Sep 2026", value: m(macwest.sep26), source: `${SEP} · Note 14` },
              { label: "Due from a director, 30 Sep 2026", value: m(director.sep26), source: `${SEP} · Note 14` },
              { label: "Net due to North-Brook", value: m(netRp), source: "Calculated from Notes 14 and 15" },
            ]}
          >
            {m(rpFrom.sep26)} is owed by related parties, {pct(macwest.sep26 / rpFrom.sep26, 0)} of it by Macwest, and{" "}
            {m(director.sep26)} by a director.
          </RiskCard>
        </div>
        <p className="mt-3 text-[13px] text-[var(--ink-2)]">Risk levels and suggested actions are the preparer’s draft assessment, for the board to confirm.</p>
      </section>
    </div>
  );
}
