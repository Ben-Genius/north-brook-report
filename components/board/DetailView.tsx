"use client";

import { Card, DataTable, SectionTitle } from "@/components/board/Card";
import { Move, pnlRows } from "@/components/board/q3-ui";
import { q3 } from "@/lib/report/q3";
import { money } from "@/lib/report/format";

/** Appendix — the statements in full, for members who want the schedules. */
export function DetailView() {
  const { sep25, jun26, sep26 } = q3.pnl;
  const t = q3.balanceTotals;
  const cf = q3.cashFlow;
  const bsLine = (g: string) =>
    q3.balanceSheet
      .filter((l) => l.group === g)
      .map((l) => ({ key: l.name, cells: [l.name, money(l.sep25), money(l.jun26), money(l.sep26)] }));
  const liab = (c: "sep25" | "jun26" | "sep26") => t[c].totalAssets - t[c].equity;

  return (
    <div className="space-y-8">
      <SectionTitle kicker="04 · Statements" anchor="Statements" lead="The statements in full. Unaudited management accounts.">
        Appendix: the statements
      </SectionTitle>

      <Card title="Profit and loss" anchor="Profit and loss">
        <DataTable
          caption="Profit and loss: nine months 2025, half year 2026, nine months 2026"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "9M to 30 Sep 2025", align: "right" },
            { key: "b", label: "H1 to 30 Jun 2026", align: "right" },
            { key: "c", label: "9M to 30 Sep 2026", align: "right" },
          ]}
          rows={pnlRows([sep25, jun26, sep26])}
        />
      </Card>

      <Card title="Balance sheet" anchor="Balance sheet">
        <DataTable
          caption="Balance sheet at 30 September 2025, 30 June 2026 and 30 September 2026"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "30 Sep 2025", align: "right" },
            { key: "b", label: "30 Jun 2026", align: "right" },
            { key: "c", label: "30 Sep 2026", align: "right" },
          ]}
          rows={[
            ...bsLine("assets"),
            { key: "ta", emphasis: true, cells: ["Total assets", money(t.sep25.totalAssets), money(t.jun26.totalAssets), money(t.sep26.totalAssets)] },
            ...bsLine("liabilities"),
            { key: "tl", emphasis: true, cells: ["Total liabilities", money(liab("sep25")), money(liab("jun26")), money(liab("sep26"))] },
            ...bsLine("equity"),
            { key: "te", emphasis: true, cells: ["Total equity", money(t.sep25.equity), money(t.jun26.equity), money(t.sep26.equity)] },
          ]}
        />
      </Card>

      <Card title="Overheads" anchor="Overheads" hint="General and administrative expenses, nine months.">
        <DataTable
          caption="Overheads, nine months 2025 and 2026"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "a", label: "9M 2025", align: "right" },
            { key: "b", label: "9M 2026", align: "right" },
            { key: "c", label: "Change", align: "right" },
          ]}
          rows={[
            ...[...q3.opex]
              .sort((a, b) => b.sep26 - a.sep26)
              .map((o) => ({
                key: o.name,
                cells: [o.name, money(o.sep25), money(o.sep26), <Move key="m" value={o.sep26 - o.sep25} costLike />],
              })),
            {
              key: "total",
              emphasis: true,
              cells: ["Total overheads", money(sep25.opex), money(sep26.opex), <Move key="m" value={sep26.opex - sep25.opex} costLike />],
            },
          ]}
        />
      </Card>

      <Card title="Cash flow" anchor="Cash flow" hint={cf.period}>
        <DataTable
          caption="Cash flow, nine months to 30 September 2026"
          columns={[
            { key: "l", label: "GH¢" },
            { key: "g", label: "Group" },
            { key: "v", label: "Amount", align: "right" },
          ]}
          rows={[
            { key: "open", muted: true, cells: ["Cash at 1 January 2026", "", money(cf.opening)] },
            ...cf.items.map((i) => ({ key: i.name, cells: [i.name, i.group, money(i.value)] })),
            { key: "close", emphasis: true, cells: ["Cash at 30 September 2026", "", money(cf.closing)] },
          ]}
        />
      </Card>

      <Card title="Basis of preparation" anchor="Basis of preparation">
        <p className="max-w-3xl text-[14px] leading-relaxed text-[var(--ink-2)]">{q3.meta.basis}</p>
        <ul className="mt-3 space-y-1 text-[13px] text-[var(--ink-2)]">
          {q3.meta.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
