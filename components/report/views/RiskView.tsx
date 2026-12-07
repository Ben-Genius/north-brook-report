import { Card, DataTable, SectionTitle, StatTile, StatusPill } from "@/components/report/Primitives";
import { HorizontalBars } from "@/components/report/Charts";
import { balanceSheetTotals, periods, relatedPartyNet, report, segmentsH1_2026 } from "@/lib/report/model";
import { money, moneyShort, pct, times } from "@/lib/report/format";

export function RiskView() {
  const t = balanceSheetTotals();
  const rp = relatedPartyNet();
  const h1 = periods.h1_2026;
  const segs = segmentsH1_2026();
  const bs = report.balanceSheet;

  const critical = report.compliance.filter((c) => c.status === "critical").length;
  const attention = report.compliance.filter((c) => c.status === "attention").length;
  const breached = report.covenants.filter((c) =>
    c.direction === "min" ? c.value < c.threshold : c.value > c.threshold
  );

  const fmt = (v: number, f: "times" | "percent") => (f === "percent" ? pct(v) : times(v));

  const concentration = [
    {
      name: "Top service line",
      value: segs[0].revenueShare,
      detail: `${segs[0].name} — ${moneyShort(segs[0].revenue)} of H1 revenue`,
    },
    {
      name: "Top related-party debtor",
      value: report.relatedParties.dueFrom[0].value / rp.dueFrom,
      detail: `${report.relatedParties.dueFrom[0].name} — ${moneyShort(report.relatedParties.dueFrom[0].value)}`,
    },
    {
      name: "Top related-party creditor",
      value: report.relatedParties.dueTo[0].value / rp.dueTo,
      detail: `${report.relatedParties.dueTo[0].name} — ${moneyShort(report.relatedParties.dueTo[0].value)}`,
    },
    {
      name: "Statutory share of payables",
      value: bs.payablesSplit["Statutory Payables"].jun2026 / (bs.payablesSplit["Statutory Payables"].jun2026 + bs.payablesSplit["Trade Payables"].jun2026),
      detail: `${moneyShort(bs.payablesSplit["Statutory Payables"].jun2026)} of trade and other payables`,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <SectionTitle kicker="05 · Risk & compliance" anchor="Risk & compliance">
          Tax, legal, covenants and concentration
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            label="Critical compliance items"
            value={String(critical)}
            sub={`plus ${attention} needing attention`}
          />
          <StatTile
            label="Statutory payables"
            value={moneyShort(bs.payablesSplit["Statutory Payables"].jun2026)}
            sub={`up from ${moneyShort(bs.payablesSplit["Statutory Payables"].dec2025)} at 31 Dec 2025`}
          />
          <StatTile
            label="Tax and levy payable"
            value={moneyShort(report.tax.currentTax.closing + report.tax.levy.closing)}
            sub={`${moneyShort(-report.tax.currentTax.paid)} paid in the half`}
          />
          <StatTile
            label="Ratios below threshold"
            value={`${breached.length} of ${report.covenants.length}`}
            sub="self-monitored; no bank covenants in force"
          />
        </div>
      </div>

      <Card
        title="Tax and legal compliance"
        hint="Status of each obligation at 30 June 2026. Colour is never the only signal — each row carries an icon and a label."
      >
        <div className="space-y-3">
          {report.compliance.map((c) => (
            <div
              key={c.area}
              className="flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-start sm:gap-4"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div className="shrink-0 sm:w-56">
                <p className="text-[14px] font-semibold text-[var(--ink)]">{c.area}</p>
              </div>
              <p className="flex-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{c.detail}</p>
              <div className="shrink-0">
                <StatusPill status={c.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Tax position in detail"
        hint="Charged to the profit and loss account in H1 2026, and what remains payable."
      >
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
            cells: [label, money(row.opening), money(row.charged), money(row.paid), money(row.closing)],
          }))}
        />
      </Card>

      <Card
        title="Covenant and ratio tracking"
        hint="The company carries no interest-bearing debt, so no bank covenants are in force. These are the ratios a lender would test, measured against indicative thresholds."
      >
        <DataTable
          caption="Financial ratios against indicative covenant thresholds"
          columns={[
            { key: "m", label: "Ratio" },
            { key: "v", label: "At 30 Jun 2026", align: "right" },
            { key: "t", label: "Indicative threshold", align: "right" },
            { key: "s", label: "Status" },
          ]}
          rows={report.covenants.map((c) => {
            const ok = c.direction === "min" ? c.value >= c.threshold : c.value <= c.threshold;
            return {
              key: c.metric,
              cells: [
                <span key="m">
                  <span className="font-medium text-[var(--ink)]">{c.metric}</span>
                  <span className="block text-[12px] text-[var(--ink-3)]">{c.note}</span>
                </span>,
                fmt(c.value, c.format),
                `${c.direction === "min" ? "≥" : "≤"} ${fmt(c.threshold, c.format)}`,
                <StatusPill
                  key="s"
                  status={ok ? "ok" : "attention"}
                  label={ok ? "Within" : "Below threshold"}
                />,
              ],
            };
          })}
        />
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">
          Thresholds are indicative market norms shown for monitoring only — no lender has imposed
          them on North-Brook.
        </p>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Concentration risk"
          hint="Share of the total held by the single largest item in each case."
        >
          <HorizontalBars
            height={230}
            labelWidth={168}
            format={(v) => pct(v)}
            axisFormat={(v) => pct(v, 0)}
            domain={[0, 1]}
            data={concentration.map((c) => ({
              name: c.name,
              value: c.value,
              color: c.value > 0.6 ? "var(--critical)" : "var(--series-1)",
            }))}
            legend={[
              { name: "Above 60% of the total", color: "var(--critical)" },
              { name: "Below 60%", color: "var(--series-1)" },
            ]}
          />
          <ul className="mt-4 space-y-1.5">
            {concentration.map((c) => (
              <li key={c.name} className="text-[12px] tnum text-[var(--ink-3)]">
                {c.name}: {c.detail}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Operational bottlenecks" hint="The three constraints management is working against.">
          <div className="space-y-4">
            {[
              {
                title: "Liquidity",
                body: `Working capital is ${moneyShort(t.jun2026.workingCapital)} on a current ratio of ${times(
                  t.jun2026.currentRatio
                )}. Almost every cedi of current assets is committed to a current liability.`,
              },
              {
                title: "Capital base",
                body: `Equity of ${moneyShort(t.jun2026.equity)} supports ${moneyShort(
                  t.jun2026.totalAssets
                )} of assets — an equity ratio of ${pct(
                  t.jun2026.equity / t.jun2026.totalAssets
                )}. There is no buffer for a further prior-year adjustment or a bad debt.`,
              },
              {
                title: "Revenue pipeline",
                body: `H1 billings of ${moneyShort(h1.revenue)} were concentrated in one quarter and one service line. Q2 billings of ${moneyShort(
                  periods.q2_2026.revenue
                )} are below the level needed to cover overheads and the statutory catch-up.`,
              },
            ].map((b) => (
              <div key={b.title}>
                <p className="text-[14px] font-semibold text-[var(--ink)]">{b.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{b.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
