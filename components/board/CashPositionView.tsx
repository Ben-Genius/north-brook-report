"use client";

import { Card, DataTable, SectionTitle } from "@/components/board/Card";
import { HorizontalBars, WaterfallChart } from "@/components/report/Charts";
import { Move } from "@/components/board/q3-ui";
import { q3, ratios, sumParties, type Col } from "@/lib/report/q3";
import { money, pct, times } from "@/lib/report/format";

const COLS: { c: Col; label: string }[] = [
  { c: "sep25", label: "30 Sep 2025" },
  { c: "jun26", label: "30 Jun 2026" },
  { c: "sep26", label: "30 Sep 2026" },
];

export function CashPositionView() {
  const cf = q3.cashFlow;
  const trading = cf.items.filter((i) => i.group === "Trading").reduce((a, i) => a + i.value, 0);
  const wc = cf.items.filter((i) => i.group === "Working capital");
  const r = Object.fromEntries(COLS.map(({ c }) => [c, ratios(c)])) as Record<Col, ReturnType<typeof ratios>>;
  const dueFrom = q3.relatedParties.dueFrom.filter((p) => p.sep26 > 0);
  const dueFromTotal = sumParties(dueFrom, "sep26");

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="04 · Cash & risk"
        anchor="Cash & risk"
        lead="Where the cash went in the nine months, how liquid the balance sheet is, and who owes the company money."
      >
        Cash, liquidity and related parties
      </SectionTitle>

      <Card
        title="Where the cash went"
        hint={`${cf.period}. Cash rose from ${money(cf.opening)} to ${money(cf.closing)}. Receivables collected were largely lent on to, or used to repay, related parties.`}
      >
        <WaterfallChart
          height={320}
          steps={[
            { name: "Cash at 1 Jan", value: cf.opening, type: "total" },
            { name: "Trading", value: trading },
            ...wc.map((i) => ({
              name: i.name
                .replace("Trade receivables collected", "Receivables collected")
                .replace("Increase in due from related parties", "Lent to related parties")
                .replace("Due to related parties settled", "Repaid related parties"),
              value: i.value,
            })),
            { name: "Cash at 30 Sep", value: cf.closing, type: "total" },
          ]}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Liquidity" hint="Thresholds are indicative bank norms; no lender has imposed them.">
          <DataTable
            caption="Liquidity ratios at 30 September 2025, 30 June 2026 and 30 September 2026"
            columns={[
              { key: "m", label: "" },
              ...COLS.map(({ c, label }) => ({ key: c, label, align: "right" as const })),
              { key: "t", label: "Indicative", align: "right" },
            ]}
            rows={[
              { key: "cr", cells: ["Current ratio", ...COLS.map(({ c }) => times(r[c].current)), "≥ 1.20×"] },
              { key: "qr", cells: ["Quick ratio", ...COLS.map(({ c }) => times(r[c].quick)), "≥ 0.80×"] },
              { key: "er", cells: ["Equity to total assets", ...COLS.map(({ c }) => pct(r[c].equity)), "–"] },
              { key: "wc", cells: ["Working capital", ...COLS.map(({ c }) => money(r[c].workingCapital)), "–"] },
              { key: "cash", emphasis: true, cells: ["Cash & bank", ...COLS.map(({ c }) => money(r[c].cash)), ""] },
              {
                key: "stat",
                cells: ["Statutory payables", ...COLS.map(({ c }) => money(q3.splits.statutoryPayables[c])), ""],
              },
            ]}
          />
        </Card>

        <Card
          title="Who owes the company"
          hint={`Due from related parties at 30 Sep 2026: ${money(dueFromTotal)}. Red marks a single party above half the total.`}
        >
          <HorizontalBars
            height={220}
            labelWidth={110}
            data={dueFrom.map((p) => ({
              name: p.name,
              value: p.sep26,
              color: p.sep26 / dueFromTotal > 0.5 ? "var(--critical)" : "var(--series-1)",
            }))}
            legend={[
              { name: "More than half of the total", color: "var(--critical)" },
              { name: "Other parties", color: "var(--series-1)" },
            ]}
          />
        </Card>
      </div>

      <Card title="Related-party balances" hint="Amounts due from and to related parties at each date.">
        <DataTable
          caption="Related-party balances"
          columns={[
            { key: "n", label: "GH¢" },
            ...COLS.map(({ c, label }) => ({ key: c, label, align: "right" as const })),
            { key: "chg", label: "Since 30 Jun", align: "right" },
          ]}
          rows={[
            ...q3.relatedParties.dueFrom.map((p) => ({
              key: "f" + p.name,
              cells: [`Due from ${p.name}`, ...COLS.map(({ c }) => money(p[c])), <Move key="m" value={p.sep26 - p.jun26} neutral />],
            })),
            ...q3.relatedParties.dueTo.map((p) => ({
              key: "t" + p.name,
              cells: [`Due to ${p.name}`, ...COLS.map(({ c }) => money(p[c])), <Move key="m" value={p.sep26 - p.jun26} neutral />],
            })),
            {
              key: "net",
              emphasis: true,
              cells: [
                "Net due to the company",
                ...COLS.map(({ c }) => money(sumParties(q3.relatedParties.dueFrom, c) - sumParties(q3.relatedParties.dueTo, c))),
                "",
              ],
            },
          ]}
        />
      </Card>
    </div>
  );
}
