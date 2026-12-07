"use client";

import { Callout, Card, DataTable, SectionTitle, StatTile } from "@/components/board/Card";
import { Move, pnlRows } from "@/components/board/q3-ui";
import { bsRows } from "@/components/board/PerformanceView";
import { change, impliedQ3, isLoss, q3, ratios } from "@/lib/report/q3";
import { money, moneyShort, times } from "@/lib/report/format";

/** 30 Sep 2026 against 30 Jun 2026 — P&L (9M vs H1, with the implied Q3) and balance sheet. */
export function SinceJuneView() {
  const { sep26, jun26 } = q3.pnl;
  const now = ratios("sep26");
  const then = ratios("jun26");
  const stat = q3.splits.statutoryPayables;

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="03 · Since June"
        anchor="Since June"
        lead="The position at 30 September 2026 against 30 June 2026. The difference between the two sets of accounts is the third quarter."
      >
        30 September against 30 June
      </SectionTitle>

      <Callout
        title="Read before relying on the June comparison"
        tone="warn"
        items={[
          `The September accounts imply Q3 revenue of ${moneyShort(impliedQ3.revenue)} and a Q3 ${isLoss(impliedQ3.pat) ? "loss" : "profit"} after tax of ${moneyShort(Math.abs(impliedQ3.pat))}. Logistics revenue is GH¢ 2.14m lower at nine months than it was at six.`,
          `Retained earnings at 1 January 2026 are ${moneyShort(q3.reconciliation.openingEquitySepPack - 100000)} in the September accounts and ${moneyShort(q3.reconciliation.openingEquityJunePack - 100000)} in the June accounts.`,
          "Both point to H1 2026 having been revised after the June accounts were issued. The June figures below are as originally reported, so the reconciliation should be confirmed before the board relies on the Q3 movement.",
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Cash"
          value={moneyShort(now.cash)}
          delta={change(now.cash, then.cash)}
          deltaLabel="vs 30 Jun"
          sub={`30 Jun: ${moneyShort(then.cash)}`}
        />
        <StatTile
          label="Current ratio"
          value={times(now.current)}
          delta={now.current - then.current}
          deltaUnit="x"
          deltaLabel="vs 30 Jun"
          sub={`30 Jun: ${times(then.current)}`}
        />
        <StatTile
          label="Total equity"
          value={moneyShort(q3.balanceTotals.sep26.equity)}
          sub={`30 Jun: ${moneyShort(q3.balanceTotals.jun26.equity)} · see note above`}
        />
        <StatTile
          label="Statutory payables"
          value={moneyShort(stat.sep26)}
          delta={change(stat.sep26, stat.jun26)}
          deltaTone="good"
          deltaLabel="vs 30 Jun"
          sub={`30 Jun: ${moneyShort(stat.jun26)}`}
        />
      </div>

      <Card title="Profit and loss" hint="Year to date at each date. Implied Q3 is the nine months less the half year.">
        <DataTable
          caption="Profit and loss, H1 to 30 June 2026, nine months to 30 September 2026 and the implied third quarter"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "H1 to 30 Jun", align: "right" },
            { key: "b", label: "9M to 30 Sep", align: "right" },
            { key: "c", label: "Implied Q3", align: "right" },
          ]}
          rows={pnlRows([jun26, sep26], (k) => [
            <Move key="q" value={["directCost", "opex", "tax"].includes(k) ? -impliedQ3[k] : impliedQ3[k]} />,
          ])}
        />
      </Card>

      <Card title="Balance sheet" hint="30 September 2026 against 30 June 2026.">
        <DataTable
          caption="Balance sheet at 30 September 2026 against 30 June 2026"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "30 Jun 2026", align: "right" },
            { key: "b", label: "30 Sep 2026", align: "right" },
            { key: "c", label: "Change", align: "right" },
          ]}
          rows={bsRows("jun26", "sep26")}
        />
      </Card>

      <Card title="Service lines in the quarter" hint="Revenue, year to date. Implied Q3 is the difference.">
        <DataTable
          caption="Service line revenue, H1 to 30 June and nine months to 30 September 2026"
          columns={[
            { key: "n", label: "Line" },
            { key: "a", label: "H1 to 30 Jun", align: "right" },
            { key: "b", label: "9M to 30 Sep", align: "right" },
            { key: "c", label: "Implied Q3", align: "right" },
          ]}
          rows={q3.segments.map((s) => ({
            key: s.name,
            cells: [s.name, money(s.revenue.jun26), money(s.revenue.sep26), <Move key="m" value={s.revenue.sep26 - s.revenue.jun26} />],
          }))}
        />
      </Card>
    </div>
  );
}
