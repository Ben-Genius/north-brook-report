"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts";
import { Legend } from "@/components/report/Primitives";
import { axisMoney, money, moneyShort, pct } from "@/lib/report/format";

const INK3 = "var(--ink-3)";
const AXIS = "var(--axis)";
const GRID = "var(--grid)";

const axisTick = { fill: INK3, fontSize: 12 };

/** True below the `sm` breakpoint — used to re-angle crowded category axes on phones. */
const NARROW_QUERY = "(max-width: 639px)";
function useNarrow() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(NARROW_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );
}

function TooltipBox({ title, rows }: { title: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div
      className="rounded-xl border bg-[var(--surface)] px-3 py-2 shadow-lg"
      style={{ borderColor: "var(--hairline)" }}
    >
      <p className="mb-1 text-[12px] font-semibold text-[var(--ink)]">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2 text-[12px] tnum text-[var(--ink-2)]">
          {r.color && (
            <span aria-hidden className="h-2 w-2 rounded-[2px]" style={{ background: r.color }} />
          )}
          <span>{r.label}</span>
          <span className="ml-auto font-medium text-[var(--ink)]">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

type TooltipRenderProps = TooltipContentProps;

function TooltipContent({
  active,
  payload,
  label,
  format,
  nameMap,
}: TooltipRenderProps & { format: (v: number) => string; nameMap?: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <TooltipBox
      title={String(label ?? "")}
      rows={payload
        .filter((p) => p.value !== undefined && p.value !== null)
        .map((p) => ({
          label: String(nameMap?.[String(p.dataKey)] ?? p.name ?? p.dataKey ?? ""),
          value: format(Number(p.value ?? 0)),
          color: p.color,
        }))}
    />
  );
}

const makeTooltip = (format: (v: number) => string, nameMap?: Record<string, string>) =>
  function ChartTooltip(props: TooltipRenderProps) {
    return <TooltipContent {...props} format={format} nameMap={nameMap} />;
  };

export function ChartFrame({
  height = 260,
  children,
  legend,
  legendTop = false,
  footnote,
}: {
  height?: number;
  children: ReactNode;
  legend?: { name: string; color: string }[];
  legendTop?: boolean;
  footnote?: string;
}) {
  return (
    <div>
      {legend && legendTop && (
        <div className="mb-4">
          <Legend items={legend} />
        </div>
      )}
      <div style={{ width: "100%", height }}>{children}</div>
      {legend && !legendTop && (
        <div className="mt-3">
          <Legend items={legend} />
        </div>
      )}
      {footnote && <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-3)]">{footnote}</p>}
    </div>
  );
}

/* ── Multi-series percentage trend ── */

export function MarginTrend({
  data,
  series,
  height = 280,
}: {
  data: Record<string, string | number>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
}) {
  return (
    <ChartFrame height={height} legend={series.map((s) => ({ name: s.name, color: s.color }))}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" vertical={false} />
          <XAxis dataKey="period" tick={axisTick} tickLine={false} stroke={AXIS} />
          <YAxis
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
          />
          <ReferenceLine y={0} stroke={AXIS} />
          <Tooltip content={makeTooltip((v) => pct(v))} cursor={{ stroke: AXIS }} />
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2, stroke: "var(--surface)", fill: s.color }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: "var(--surface)" }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Grouped / single vertical bars ── */

export function GroupedBars({
  data,
  series,
  height = 280,
  format = money,
  footnote,
}: {
  data: Record<string, string | number>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
  format?: (v: number) => string;
  footnote?: string;
}) {
  return (
    <ChartFrame
      height={height}
      legend={series.length > 1 ? series.map((s) => ({ name: s.name, color: s.color })) : undefined}
      footnote={footnote}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: -6 }} barGap={4}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" vertical={false} />
          <XAxis dataKey="period" tick={axisTick} tickLine={false} stroke={AXIS} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={52} tickFormatter={axisMoney} />
          <ReferenceLine y={0} stroke={AXIS} />
          <Tooltip content={makeTooltip(format)} cursor={{ fill: "var(--surface-sunken)" }} />
          {series.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={54} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Horizontal bars — one colour per entity ── */

export function HorizontalBars({
  data,
  height = 220,
  format = money,
  axisFormat = axisMoney,
  domain,
  labelWidth = 140,
  footnote,
  legend,
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  format?: (v: number) => string;
  /** Tick formatter for the value axis — defaults to money; pass a % formatter for ratios. */
  axisFormat?: (v: number) => string;
  domain?: [number, number];
  labelWidth?: number;
  footnote?: string;
  legend?: { name: string; color: string }[];
}) {
  return (
    <ChartFrame height={height} footnote={footnote} legend={legend}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" horizontal={false} />
          <XAxis
            type="number"
            tick={axisTick}
            tickLine={false}
            stroke={AXIS}
            tickFormatter={axisFormat}
            domain={domain ?? ["auto", "auto"]}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={labelWidth}
          />
          <ReferenceLine x={0} stroke={AXIS} />
          <Tooltip content={makeTooltip(format, { value: "Amount" })} cursor={{ fill: "var(--surface-sunken)" }} />
          <Bar dataKey="value" name="Amount" radius={[0, 4, 4, 0]} maxBarSize={26}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Waterfall — invisible base + coloured delta ── */

export interface WaterfallStep {
  name: string;
  value: number;
  type?: "step" | "total";
}

export function WaterfallChart({
  steps,
  height = 320,
  format = money,
  legendNames = { add: "Adds", subtract: "Subtracts", total: "Subtotal" },
  barLabel,
}: {
  steps: WaterfallStep[];
  height?: number;
  format?: (v: number) => string;
  legendNames?: { add: string; subtract: string; total: string };
  /** When given, every bar carries this label above it (a bridge); otherwise only totals are labelled. */
  barLabel?: (value: number, isTotal: boolean) => string;
}) {
  // Each bar floats between its start and end level, so steps and subtotals that
  // cross zero are drawn where they really sit (a stacked invisible base cannot do this).
  const narrow = useNarrow();
  const rows: {
    period: string;
    range: [number, number];
    value: number;
    isTotal: boolean;
    color: string;
  }[] = [];
  let running = 0;
  for (const s of steps) {
    const isTotal = s.type === "total";
    const start = isTotal ? 0 : running;
    const end = isTotal ? s.value : running + s.value;
    running = end;
    rows.push({
      period: s.name,
      range: [Math.min(start, end), Math.max(start, end)],
      value: s.value,
      isTotal,
      color: isTotal ? "var(--ink)" : s.value >= 0 ? "var(--series-1)" : "var(--critical)",
    });
  }
  const data = rows;

  return (
    <ChartFrame
      height={height}
      legendTop={Boolean(barLabel)}
      legend={[
        { name: legendNames.total, color: "var(--ink)" },
        { name: legendNames.add, color: "var(--series-1)" },
        { name: legendNames.subtract, color: "var(--critical)" },
      ]}
    >
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: barLabel ? 24 : 12, right: 12, bottom: 4, left: -6 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="period"
            tick={{ ...axisTick, fontSize: 11 }}
            tickLine={false}
            stroke={AXIS}
            interval={0}
            angle={narrow ? -55 : barLabel ? 0 : -18}
            textAnchor={narrow || !barLabel ? "end" : "middle"}
            height={narrow ? 86 : barLabel ? 32 : 62}
          />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={54} tickFormatter={axisMoney} />
          <ReferenceLine y={0} stroke={AXIS} />
          <Tooltip
            cursor={{ fill: "var(--surface-sunken)" }}
            content={({ active, payload, label }: TooltipRenderProps) => {
              if (!active || !payload?.length) return null;
              const row = payload[0]?.payload as unknown as (typeof data)[number];
              return (
                <TooltipBox
                  title={String(label ?? "")}
                  rows={[
                    {
                      label: row.isTotal ? "Balance" : row.value >= 0 ? "Increase" : "Decrease",
                      value: format(row.value),
                      color: row.color,
                    },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="range" radius={3} maxBarSize={56}>
            {data.map((d) => (
              <Cell key={d.period} fill={d.color} />
            ))}
            {/* Direct-label the totals only: the start and end are what the reader came for. */}
            <LabelList
              dataKey="value"
              content={(props) => {
                const { x, y, width, height: h, index } = props as {
                  x: number;
                  y: number;
                  width: number;
                  height: number;
                  index: number;
                };
                const row = data[index];
                if (barLabel && row) {
                  return (
                    <text
                      x={x + width / 2}
                      y={y - 7}
                      textAnchor="middle"
                      fontSize={narrow ? 10 : 12}
                      fill="var(--ink-2)"
                      className="tnum"
                    >
                      {barLabel(row.value, row.isTotal)}
                    </text>
                  );
                }
                if (!row?.isTotal) return null;
                // Tall bar: print inside its top in white, clear of the axis. Sliver: sit just
                // above the zero line, where a neighbouring step can't be.
                const label = moneyShort(row.value);
                const inside = Math.abs(h) > 40 && width >= label.length * 7 + 8;
                const below = row.value < 0 && !inside && Math.abs(h) > 4;
                return (
                  <text
                    // First and last totals align to their outer edge, clear of the axis and card edge.
                    x={index === 0 ? x : index === data.length - 1 ? x + width : x + width / 2}
                    y={inside ? y + 18 : below ? y + h + 16 : y - 8}
                    textAnchor={index === 0 ? "start" : index === data.length - 1 ? "end" : "middle"}
                    fontSize={narrow ? 11 : 12}
                    fontWeight={600}
                    fill={inside ? "white" : "var(--ink)"}
                    className="tnum"
                  >
                    {label}
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── 100% stacked mix ── */

export function MixChart({
  data,
  series,
  height = 200,
  format = money,
}: {
  data: Record<string, string | number>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
  format?: (v: number) => string;
}) {
  const rows = data.map((d) => {
    const total = series.reduce((s, x) => s + Number(d[x.key] ?? 0), 0) || 1;
    const out: Record<string, string | number> = { period: d.period as string };
    series.forEach((x) => {
      out[x.key] = Number(d[x.key] ?? 0) / total;
      out[`${x.key}__abs`] = Number(d[x.key] ?? 0);
    });
    return out;
  });

  return (
    <ChartFrame height={height} legend={series.map((s) => ({ name: s.name, color: s.color }))}>
      <ResponsiveContainer>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
          <XAxis
            type="number"
            domain={[0, 1]}
            tick={axisTick}
            tickLine={false}
            stroke={AXIS}
            tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
          />
          <YAxis type="category" dataKey="period" tick={axisTick} tickLine={false} axisLine={false} width={80} />
          <Tooltip
            cursor={{ fill: "var(--surface-sunken)" }}
            content={({ active, payload, label }: TooltipRenderProps) => {
              if (!active || !payload?.length) return null;
              return (
                <TooltipBox
                  title={String(label ?? "")}
                  rows={payload.map((p) => {
                    const abs = Number((p.payload as Record<string, number>)[`${p.dataKey}__abs`] ?? 0);
                    return {
                      label: String(series.find((s) => s.key === p.dataKey)?.name ?? p.dataKey ?? ""),
                      value: `${format(abs)} · ${pct(Number(p.value ?? 0))}`,
                      color: p.color,
                    };
                  })}
                />
              );
            }}
          />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stackId="mix"
              fill={s.color}
              maxBarSize={34}
              radius={i === 0 ? [4, 0, 0, 4] : i === series.length - 1 ? [0, 4, 4, 0] : 0}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Stacked composition on a shared money scale ── */

export function StackedBars({
  data,
  series,
  height = 220,
  format = money,
  layout = "vertical",
}: {
  data: Record<string, string | number>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
  format?: (v: number) => string;
  layout?: "vertical" | "horizontal";
}) {
  const vertical = layout === "vertical";
  return (
    <ChartFrame height={height} legend={series.map((s) => ({ name: s.name, color: s.color }))}>
      <ResponsiveContainer>
        <BarChart data={data} layout={layout} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" vertical={!vertical} horizontal={vertical} />
          {vertical ? (
            <>
              <XAxis type="number" tick={axisTick} tickLine={false} stroke={AXIS} tickFormatter={axisMoney} />
              <YAxis type="category" dataKey="period" tick={axisTick} tickLine={false} axisLine={false} width={104} />
            </>
          ) : (
            <>
              <XAxis dataKey="period" tick={axisTick} tickLine={false} stroke={AXIS} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} width={54} tickFormatter={axisMoney} />
            </>
          )}
          <Tooltip content={makeTooltip(format)} cursor={{ fill: "var(--surface-sunken)" }} />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stackId="a"
              fill={s.color}
              maxBarSize={38}
              radius={
                vertical
                  ? i === series.length - 1
                    ? [0, 4, 4, 0]
                    : 0
                  : i === series.length - 1
                    ? [4, 4, 0, 0]
                    : 0
              }
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Variance bars — signed, coloured by polarity ── */

export function VarianceBars({
  data,
  height = 280,
  format = money,
  footnote,
}: {
  data: { name: string; value: number; favourable: boolean }[];
  height?: number;
  format?: (v: number) => string;
  footnote?: string;
}) {
  return (
    <ChartFrame
      height={height}
      legend={[
        { name: "Favourable to budget", color: "var(--series-1)" },
        { name: "Unfavourable to budget", color: "var(--critical)" },
      ]}
      footnote={footnote}
    >
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" horizontal={false} />
          <XAxis type="number" tick={axisTick} tickLine={false} stroke={AXIS} tickFormatter={axisMoney} />
          <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={132} />
          <ReferenceLine x={0} stroke={AXIS} />
          <Tooltip
            content={makeTooltip(format, { value: "Variance" })}
            cursor={{ fill: "var(--surface-sunken)" }}
          />
          <Bar dataKey="value" name="Variance" maxBarSize={26} radius={4}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.favourable ? "var(--series-1)" : "var(--critical)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Pie with a gap and rounded corners — part-to-whole, ≤ 4 slices ── */

export function MixPie({
  data,
  height = 260,
  format = money,
  centreLabel,
  centreValue,
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  format?: (v: number) => string;
  centreLabel?: string;
  centreValue?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <ChartFrame
      height={height}
      legend={data.map((d) => ({
        name: `${d.name} · ${pct(d.value / total, 0)}`,
        color: d.color,
      }))}
    >
      <ResponsiveContainer>
        <PieChart>
          <Tooltip content={makeTooltip(format)} />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="88%"
            paddingAngle={2}
            cornerRadius={4}
            stroke="var(--surface)"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          {centreValue && (
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontSize: 20, fontWeight: 600, fill: "var(--ink)" }}
            >
              {centreValue}
            </text>
          )}
          {centreLabel && (
            <text
              x="50%"
              y="50%"
              dy={22}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontSize: 12, fill: "var(--ink-3)" }}
            >
              {centreLabel}
            </text>
          )}
        </PieChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Positive / negative bars around a zero baseline ── */

export function SignedBars({
  data,
  height = 240,
  format = money,
  labelWidth = 140,
  positiveLabel = "Positive",
  negativeLabel = "Negative",
  positiveColor = "var(--series-1)",
  negativeColor = "var(--critical)",
  footnote,
}: {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  format?: (v: number) => string;
  labelWidth?: number;
  positiveLabel?: string;
  negativeLabel?: string;
  positiveColor?: string;
  negativeColor?: string;
  footnote?: string;
}) {
  return (
    <ChartFrame
      height={height}
      footnote={footnote}
      legend={[
        { name: positiveLabel, color: positiveColor },
        { name: negativeLabel, color: negativeColor },
      ]}
    >
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, bottom: 4, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" horizontal={false} />
          <XAxis type="number" tick={axisTick} tickLine={false} stroke={AXIS} tickFormatter={axisMoney} />
          <YAxis
            type="category"
            dataKey="name"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={labelWidth}
          />
          <ReferenceLine x={0} stroke={AXIS} />
          <Tooltip content={makeTooltip(format, { value: "Amount" })} cursor={{ fill: "var(--surface-sunken)" }} />
          <Bar dataKey="value" name="Amount" radius={4} maxBarSize={24}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color ?? (d.value >= 0 ? positiveColor : negativeColor)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Radial attainment — progress against a target ── */

export function RadialAttainment({
  items,
  height = 260,
}: {
  items: { name: string; value: number; color: string }[];
  height?: number;
}) {
  const data = items.map((i) => ({ ...i, display: Math.max(Math.min(i.value, 1.2), 0) }));
  return (
    <ChartFrame
      height={height}
      legend={items.map((i) => ({ name: `${i.name} · ${pct(i.value, 0)}`, color: i.color }))}
      footnote="The full ring is 100% of the half-year budget."
    >
      <ResponsiveContainer>
        <RadialBarChart
          data={data}
          innerRadius="28%"
          outerRadius="94%"
          startAngle={90}
          endAngle={-270}
          barSize={16}
        >
          <PolarAngleAxis type="number" domain={[0, 1]} tick={false} />
          <RadialBar dataKey="display" background={{ fill: "var(--surface-sunken)" }} cornerRadius={8}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </RadialBar>
          <Tooltip content={makeTooltip((v) => pct(v, 0), { display: "Of budget" })} />
        </RadialBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Radar — several ratios against a common threshold ── */

export function RatioRadar({
  data,
  height = 300,
}: {
  data: { metric: string; actual: number; threshold: number }[];
  height?: number;
}) {
  return (
    <ChartFrame
      height={height}
      legend={[
        { name: "At 30 Jun 2026", color: "var(--series-1)" },
        { name: "Threshold (100%)", color: "var(--series-2)" },
      ]}
      footnote="Each ratio is indexed to its threshold: 100% means the ratio is exactly at the threshold."
    >
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke={GRID} />
          <PolarAngleAxis dataKey="metric" tick={{ fill: INK3, fontSize: 11 }} />
          <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 1.4]} />
          <Tooltip content={makeTooltip((v) => pct(v, 0))} />
          <Radar
            name="Threshold (100%)"
            dataKey="threshold"
            stroke="var(--series-2)"
            fill="var(--series-2)"
            fillOpacity={0.08}
            strokeWidth={2}
          />
          <Radar
            name="At 30 Jun 2026"
            dataKey="actual"
            stroke="var(--series-1)"
            fill="var(--series-1)"
            fillOpacity={0.22}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ── Bars with a value label at the end of each bar ── */

export function LabelledBars({
  data,
  height = 230,
  format = money,
  labelWidth = 150,
  footnote,
  legend,
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  format?: (v: number) => string;
  labelWidth?: number;
  footnote?: string;
  legend?: { name: string; color: string }[];
}) {
  return (
    <ChartFrame height={height} footnote={footnote} legend={legend}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 84, bottom: 4, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="0" horizontal={false} />
          <XAxis type="number" tick={axisTick} tickLine={false} stroke={AXIS} tickFormatter={axisMoney} />
          <YAxis
            type="category"
            dataKey="name"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={labelWidth}
          />
          <ReferenceLine x={0} stroke={AXIS} />
          <Tooltip content={makeTooltip(format, { value: "Amount" })} cursor={{ fill: "var(--surface-sunken)" }} />
          <Bar dataKey="value" name="Amount" radius={[0, 4, 4, 0]} maxBarSize={26}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v) => format(Number(v ?? 0))}
              style={{ fill: "var(--ink-2)", fontSize: 12 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
