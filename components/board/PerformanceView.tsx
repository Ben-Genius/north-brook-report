"use client";

import { Card, DataTable, SectionTitle } from "@/components/board/Card";
import { HorizontalBars } from "@/components/report/Charts";
import { Move, Pct, isCost, pnlRows } from "@/components/board/q3-ui";
import { q3, segments } from "@/lib/report/q3";
import { money, pct } from "@/lib/report/format";

/** 9M to 30 Sep 2026 against 9M to 30 Sep 2025 — P&L and balance sheet. */
export function PerformanceView() {
  const { sep26, sep25 } = q3.pnl;
  const s26 = segments("sep26");
  const s25 = segments("sep25");

  const opexMoves = q3.opex
    .map((o) => ({ name: o.name, value: o.sep26 - o.sep25 }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 6)
    // Diverging: increases above, decreases below, each run largest first.
    .sort((a, b) => b.value - a.value)
    .map((o) => ({ ...o, color: o.value > 0 ? "var(--critical)" : "var(--series-1)" }));

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="02 · Year on year"
        anchor="Year on year"
        lead="Profit and loss for the nine months to 30 September, and the balance sheet at 30 September, against 2025."
      >
        2026 against 2025
      </SectionTitle>


      <Card title="Profit and loss" hint="Nine months to 30 September.">
        <DataTable
          caption="Profit and loss, nine months to 30 September 2026 against 2025"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "9M 2025", align: "right" },
            { key: "b", label: "9M 2026", align: "right" },
            { key: "c", label: "Change", align: "right" },
            { key: "d", label: "%", align: "right" },
          ]}
          rows={pnlRows([sep25, sep26], (k) => {
            const d = sep26[k] - sep25[k];
            return [<Move key="m" value={d} costLike={isCost(k)} />, <Pct key="p" now={sep26[k]} base={sep25[k]} />];
          })}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Service lines" hint="Revenue and gross margin, nine months.">
          <DataTable
            caption="Service lines, nine months 2026 against 2025"
            columns={[
              { key: "n", label: "Line" },
              { key: "r25", label: "Rev. 2025", align: "right" },
              { key: "r26", label: "Rev. 2026", align: "right" },
              { key: "m25", label: "Margin 25", align: "right" },
              { key: "m26", label: "Margin 26", align: "right" },
            ]}
            rows={s26.map((s, i) => ({
              key: s.name,
              cells: [s.name, money(s25[i].revenue), money(s.revenue), pct(s25[i].margin), pct(s.margin)],
            }))}
          />
        </Card>

        <Card title="What moved in overheads" hint="Six largest changes against 9M 2025. Red is an increase.">
          <HorizontalBars
            height={250}
            labelWidth={190}
            data={opexMoves}
            legend={[
              { name: "Higher in 2026", color: "var(--critical)" },
              { name: "Lower in 2026", color: "var(--series-1)" },
            ]}
          />
        </Card>
      </div>

      <Card title="Balance sheet" hint="30 September 2026 against 30 September 2025.">
        <DataTable
          caption="Balance sheet at 30 September 2026 against 30 September 2025"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "30 Sep 2025", align: "right" },
            { key: "b", label: "30 Sep 2026", align: "right" },
            { key: "c", label: "Change", align: "right" },
          ]}
          rows={bsRows("sep25", "sep26")}
        />
      </Card>
    </div>
  );
}

/** Balance sheet rows with group totals, comparing two dates. */
export function bsRows(from: "sep25" | "jun26", to: "sep26") {
  const t = q3.balanceTotals;
  const lines = (g: string) =>
    q3.balanceSheet
      .filter((l) => l.group === g && (l[from] !== 0 || l[to] !== 0))
      .map((l) => ({
        key: l.name,
        cells: [
          l.name,
          money(l[from]),
          money(l[to]),
          <Move key="m" value={l[to] - l[from]} neutral={l.name !== "Cash & bank"} />,
        ],
      }));
  const total = (key: string, label: string, a: number, b: number, neutral = true) => ({
    key,
    emphasis: true,
    cells: [label, money(a), money(b), <Move key="m" value={b - a} neutral={neutral} />],
  });
  const liab = (c: "sep26" | "sep25" | "jun26") => t[c].totalAssets - t[c].equity;
  return [
    ...lines("assets"),
    total("ta", "Total assets", t[from].totalAssets, t[to].totalAssets),
    ...lines("liabilities"),
    total("tl", "Total liabilities", liab(from), liab(to)),
    ...lines("equity"),
    total("te", "Total equity", t[from].equity, t[to].equity, false),
  ];
}
