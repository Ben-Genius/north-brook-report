"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { formatPercent, formatTimes, formatMoney, formatCompact } from "@/lib/dashboard/format";
import { TrendingUp, TrendingDown, Award, ShieldCheck, AlertTriangle, Zap, DollarSign, BarChart3 } from "lucide-react";
import { CfoCommentary, SectionNote } from "@/components/dashboard/CfoCommentary";

const C = { navy: "#1B3A5C", emerald: "#059669", blue: "#2563eb", purple: "#7c3aed", amber: "#d97706", red: "#dc2626" };

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl text-sm min-w-[160px]">
      <p className="font-semibold text-slate-900 mb-2 pb-2 border-b border-slate-100">{label}</p>
      {payload.map((e: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-3 py-0.5">
          <span className="text-slate-500">{e.name}</span>
          <span className="font-semibold text-slate-900">
            {typeof e.value === "number" && Math.abs(e.value) < 5 ? formatPercent(e.value / 100) : `${Number(e.value).toFixed(1)}%`}
          </span>
        </div>
      ))}
    </div>
  );
}

function ReturnCard({ label, value, formatted, description, icon: Icon, color, bg, highlight }: {
  label: string;
  value: number;
  formatted: string;
  description: string;
  icon: any;
  color: string;
  bg: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: bg }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        {highlight && (
          <span className="badge badge-success">
            <Award className="h-3 w-3" /> Exceptional
          </span>
        )}
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{formatted}</p>
      <p className="text-xs text-slate-500 mt-2">{description}</p>
    </div>
  );
}

function GrowthPill({ label, value, change, icon: Icon, color }: {
  label: string;
  value?: string;
  change: number;
  icon: any;
  color: string;
}) {
  const up = change > 0;
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `${color}15` }}>
        <Icon className="h-4 w-4" style={{ color }} />
      </div>
      <div className="flex-1">
        <p className="text-xs text-slate-400 font-medium">{label}</p>
        {value && <p className="text-sm font-bold text-slate-900">{value}</p>}
      </div>
      <span className={`inline-flex items-center gap-1 text-sm font-bold px-2.5 py-1 rounded-full ${up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
        {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        {up ? "+" : ""}{formatPercent(Math.abs(change))}
      </span>
    </div>
  );
}

export function ShareholderViewTab({
  data,
}: {
  data: {
    revenueGrowth: number;
    pbtGrowth: number;
    equityGrowth: number;
    ebitdaGrowth: number;
    roa: number;
    roe: number;
    debtToEquity: number;
    equityRatio: number;
  };
}) {
  /* ── Growth chart data ── */
  const growthData = [
    { metric: "Revenue", value: data.revenueGrowth * 100, color: C.navy },
    { metric: "Equity", value: data.equityGrowth * 100, color: C.emerald },
    { metric: "PBT", value: data.pbtGrowth * 100, color: C.blue },
    { metric: "EBITDA", value: data.ebitdaGrowth * 100, color: C.purple },
  ];

  /* ── Return comparison bar ── */
  const returnData = [
    { name: "ROE", value: data.roe * 100, label: "Return on Equity" },
    { name: "ROA", value: data.roa * 100, label: "Return on Assets" },
  ];

  return (
    <div className="space-y-5">
      <CfoCommentary
        tone="positive"
        title="Shareholder Value Report — Exceptional Returns with a Clear Growth Narrative"
        body={
          <>
            Q1 2026 represents a landmark quarter for North-Brook shareholders. <strong>Return on Equity (ROE) of 109.9%</strong> is exceptional by any industry benchmark, confirming that the business is generating significant profit relative to the equity deployed. This is partly amplified by the current leverage position — as the equity base grows through earnings retention, ROE will naturally moderate toward a more sustainable level while absolute shareholder returns continue to grow. <strong>Return on Assets (ROA) of 22.5%</strong> confirms efficient utilisation of the asset base. Equity grew by <strong>GHS 4.85M (151.9%) during Q1 2026 alone</strong>, from GHS 3.19M to GHS 8.05M — a direct result of retained earnings creating genuine book value for shareholders. EBITDA growth of 177.8% versus FY2025 demonstrates the accelerating operational performance of the business. The principal risks to shareholder value remain: (i) the 91.7% revenue concentration in De Simone Ltd, and (ii) the elevated Debt-to-Equity ratio of 3.88x. Both are being actively managed, and the Board is committed to progressive mitigation through client diversification and equity accumulation.
          </>
        }
      />

      {/* ── Hero banner ── */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">Q1 2026 Shareholder Value Report</p>
            <h2 className="text-2xl font-bold mt-1">North-Brook — Financial Performance</h2>
            <p className="text-blue-200 text-sm mt-1">All amounts in Ghana Cedis (GHS) · Period ending 31 March 2026</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <Award className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* ── Row 1: Return cards ── */}
      <div className="grid gap-4 sm:grid-cols-3">
        <ReturnCard
          label="Return on Equity (ROE)"
          value={data.roe}
          formatted={formatPercent(data.roe)}
          description="PAT / Total Equity — shareholders earned back exceptional returns this quarter"
          icon={TrendingUp}
          color={C.emerald}
          bg="#ECFDF5"
          highlight={data.roe > 0.5}
        />
        <ReturnCard
          label="Return on Assets (ROA)"
          value={data.roa}
          formatted={formatPercent(data.roa)}
          description="PAT / Total Assets — strong asset utilisation efficiency"
          icon={BarChart3}
          color={C.blue}
          bg="#EFF6FF"
          highlight={false}
        />
        <ReturnCard
          label="Debt-to-Equity Ratio"
          value={data.debtToEquity}
          formatted={formatTimes(data.debtToEquity)}
          description="High leverage — equity base is growing and servicing obligations"
          icon={data.debtToEquity > 3 ? AlertTriangle : ShieldCheck}
          color={data.debtToEquity > 3 ? C.amber : C.emerald}
          bg={data.debtToEquity > 3 ? "#FFFBEB" : "#ECFDF5"}
          highlight={false}
        />
      </div>

      {/* ── Row 2: Growth metrics + Growth chart ── */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Growth pills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="mb-2">
            <h3 className="text-base font-semibold text-slate-900">Growth vs FY2025</h3>
            <SectionNote>Note: Q1 2026 is a single quarter (91 days) compared to FY2025 (full 12 months). Negative percentage growth in Revenue and PBT versus FY2025 reflects the asymmetric time period — on an annualised basis, Q1 revenue run-rate of GHS 68.2M already exceeds full-year FY2025 performance of GHS 58.5M.</SectionNote>
          </div>
          <GrowthPill label="Revenue" change={data.revenueGrowth} icon={DollarSign} color={C.navy} />
          <GrowthPill label="Net Profit (PBT)" change={data.pbtGrowth} icon={TrendingUp} color={C.blue} />
          <GrowthPill label="Equity" change={data.equityGrowth} icon={Zap} color={C.emerald} />
          <GrowthPill label="EBITDA" change={data.ebitdaGrowth} icon={BarChart3} color={C.purple} />

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500 mt-2">
            <strong>Note:</strong> Q1 2026 is a single quarter compared against FY 2025 (full year). Annualised Q1 revenue ≈ GHS 68.2M, exceeding FY2025.
          </div>
        </div>

        {/* Growth bar chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Growth Performance</h3>
            <SectionNote>EBITDA growth of 177.8% and Equity growth of 151.9% are the standout metrics, confirming accelerating value creation. Revenue and PBT show negative % vs FY2025 (full year) — this is expected given the Q1 vs full-year comparison, and does not reflect deteriorating performance.</SectionNote>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData} layout="vertical" margin={{ top: 8, right: 48, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => `${v.toFixed(0)}%`} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis dataKey="metric" type="category" tick={{ fontSize: 12, fill: "#475569" }} tickLine={false} axisLine={false} width={56} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="value" name="Growth %" radius={[0, 5, 5, 0]} barSize={28}>
                  {growthData.map((entry, i) => (
                    <Cell key={i} fill={entry.value >= 0 ? entry.color : C.red} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Row 3: ROE vs ROA bar + summary table ── */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Return Metrics Comparison</h3>
            <SectionNote>ROE of 109.9% far exceeds ROA of 22.5% — the difference (the "leverage spread") reflects that borrowed capital is amplifying returns to equity holders. This is beneficial when the business generates returns above the cost of liabilities, as is currently the case. Shareholders are earning significantly more per GHS of equity invested than the overall asset base would suggest.</SectionNote>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={returnData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 13, fill: "#475569", fontWeight: 600 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={40} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="value" name="Return %" radius={[8, 8, 0, 0]} barSize={60}>
                  {returnData.map((d, i) => (
                    <Cell key={i} fill={i === 0 ? C.emerald : C.blue} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Shareholder Value Summary</h3>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th className="text-right">Q1 2026</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { metric: "Return on Equity (ROE)", value: formatPercent(data.roe), status: data.roe > 0.3 ? "Exceptional" : "Good", color: "emerald" },
                  { metric: "Return on Assets (ROA)", value: formatPercent(data.roa), status: data.roa > 0.1 ? "Strong" : "Moderate", color: "blue" },
                  { metric: "Debt-to-Equity", value: formatTimes(data.debtToEquity), status: data.debtToEquity > 3 ? "Elevated" : "Manageable", color: data.debtToEquity > 3 ? "amber" : "emerald" },
                  { metric: "Equity Ratio", value: formatPercent(data.equityRatio), status: data.equityRatio < 0.3 ? "Building" : "Strong", color: "blue" },
                  { metric: "Revenue Growth (vs FY2025)", value: formatPercent(data.revenueGrowth), status: data.revenueGrowth > 0 ? "Positive" : "Negative", color: data.revenueGrowth > 0 ? "emerald" : "red" },
                  { metric: "PBT Growth (vs FY2025)", value: formatPercent(data.pbtGrowth), status: data.pbtGrowth > 0 ? "Positive" : "Negative", color: data.pbtGrowth > 0 ? "emerald" : "red" },
                  { metric: "Equity Growth (vs Dec 2025)", value: formatPercent(data.equityGrowth), status: data.equityGrowth > 0 ? "Positive" : "Negative", color: data.equityGrowth > 0 ? "emerald" : "red" },
                ].map(({ metric, value, status, color }) => (
                  <tr key={metric}>
                    <td className="font-medium text-slate-800">{metric}</td>
                    <td className="text-right font-bold text-slate-900 tabular-nums">{value}</td>
                    <td>
                      <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-${color}-50 text-${color}-700`}>
                        {status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
