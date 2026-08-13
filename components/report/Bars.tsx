import { Legend } from "@/components/report/Primitives";

const RAIL = "var(--surface-sunken)";

/* ── Horizontal magnitude bars — one colour per entity, direct-labelled ── */

export interface BarItem {
  name: string;
  value: number;
  color?: string;
  note?: string;
  format?: (v: number) => string;
}

export function BarList({
  items,
  format,
  labelWidth = "9.5rem",
  color = "var(--series-1)",
}: {
  items: BarItem[];
  format: (v: number) => string;
  labelWidth?: string;
  color?: string;
}) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.name} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <span
            className="shrink-0 text-[13px] font-medium text-[var(--ink-2)]"
            style={{ width: labelWidth }}
          >
            {i.name}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-3">
            <span
              className="relative h-[18px] flex-1 overflow-hidden rounded-[4px]"
              style={{ background: RAIL }}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-r-[4px]"
                style={{
                  width: `${(Math.abs(i.value) / max) * 100}%`,
                  background: i.color ?? color,
                }}
                title={`${i.name}: ${(i.format ?? format)(i.value)}`}
              />
            </span>
            <span className="w-[7.5rem] shrink-0 text-right text-[13px] font-semibold tnum text-[var(--ink)]">
              {(i.format ?? format)(i.value)}
            </span>
            {i.note && (
              <span className="hidden w-[5rem] shrink-0 text-right text-[13px] tnum text-[var(--ink-3)] sm:block">
                {i.note}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ── Diverging bars around a zero baseline (profit / loss by entity) ── */

export function DivergingBarList({
  items,
  format,
  labelWidth = "9.5rem",
}: {
  items: BarItem[];
  format: (v: number) => string;
  labelWidth?: string;
}) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  const hasNegative = items.some((i) => i.value < 0);
  const zero = hasNegative ? 50 : 2;
  const scale = hasNegative ? 48 : 96;

  return (
    <div>
      <ul className="space-y-3">
        {items.map((i) => {
          const w = (Math.abs(i.value) / max) * scale;
          const positive = i.value >= 0;
          return (
            <li key={i.name} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span
                className="shrink-0 text-[13px] font-medium text-[var(--ink-2)]"
                style={{ width: labelWidth }}
              >
                {i.name}
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span className="relative h-[18px] flex-1">
                  <span
                    aria-hidden
                    className="absolute inset-y-[-4px] w-px"
                    style={{ left: `${zero}%`, background: "var(--axis)" }}
                  />
                  <span
                    className="absolute inset-y-0"
                    title={`${i.name}: ${format(i.value)}`}
                    style={{
                      left: positive ? `${zero}%` : `${zero - w}%`,
                      width: `${w}%`,
                      background: i.color ?? (positive ? "var(--series-1)" : "var(--critical)"),
                      borderRadius: positive ? "0 4px 4px 0" : "4px 0 0 4px",
                    }}
                  />
                </span>
                <span className="w-[7.5rem] shrink-0 text-right text-[13px] font-semibold tnum text-[var(--ink)]">
                  {format(i.value)}
                </span>
                {i.note && (
                  <span className="w-[5rem] shrink-0 text-right text-[13px] tnum text-[var(--ink-3)]">
                    {i.note}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── 100% mix bar — share of a whole, one row per period ── */

export interface MixRow {
  label: string;
  parts: { name: string; value: number; color: string }[];
}

export function MixBars({ rows, format }: { rows: MixRow[]; format: (v: number) => string }) {
  const legend = rows[0]?.parts.map((p) => ({ name: p.name, color: p.color })) ?? [];
  return (
    <div className="space-y-5">
      {rows.map((r) => {
        const total = r.parts.reduce((s, p) => s + Math.max(p.value, 0), 0) || 1;
        return (
          <div key={r.label}>
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-[var(--ink)]">{r.label}</span>
              <span className="text-[13px] tnum text-[var(--ink-3)]">{format(total)}</span>
            </div>
            <div className="flex h-[26px] w-full gap-[2px] overflow-hidden rounded-[4px]">
              {r.parts.map((p) => {
                const share = Math.max(p.value, 0) / total;
                return (
                  <div
                    key={p.name}
                    className="relative h-full min-w-[2px]"
                    style={{ width: `${share * 100}%`, background: p.color }}
                    title={`${r.label} — ${p.name}: ${format(p.value)} (${(share * 100).toFixed(1)}%)`}
                  >
                    {share > 0.12 && (
                      <span className="absolute inset-0 flex items-center justify-center px-1 text-[12px] font-semibold tnum text-white">
                        {(share * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
              {r.parts.map((p) => (
                <span key={p.name} className="text-[12px] tnum text-[var(--ink-3)]">
                  {p.name} {format(p.value)}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      <Legend items={legend} />
    </div>
  );
}

/* ── Paired comparison facets — each metric on its own scale ── */

export interface CompareFacet {
  metric: string;
  prior: number;
  current: number;
  format: (v: number) => string;
}

export function CompareFacets({
  facets,
  priorLabel,
  currentLabel,
  currentColor = "var(--series-1)",
}: {
  facets: CompareFacet[];
  priorLabel: string;
  currentLabel: string;
  currentColor?: string;
}) {
  const prior = "#c7c6c0";
  return (
    <div>
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {facets.map((f) => {
          const max = Math.max(Math.abs(f.prior), Math.abs(f.current), 1);
          const row = (label: string, value: number, color: string) => (
            <div className="flex items-center gap-2.5">
              <span className="w-[3.4rem] shrink-0 text-[12px] text-[var(--ink-3)]">{label}</span>
              <span className="relative h-[14px] flex-1">
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px]"
                  style={{ width: `${(Math.abs(value) / max) * 100}%`, background: color }}
                  title={`${label} ${f.metric}: ${f.format(value)}`}
                />
                {value < 0 && (
                  <span
                    aria-hidden
                    className="absolute -bottom-[3px] left-0 h-[3px] rounded-b-[2px]"
                    style={{ width: `${(Math.abs(value) / max) * 100}%`, background: "var(--critical)" }}
                  />
                )}
              </span>
              <span className="w-[6.2rem] shrink-0 text-right text-[13px] font-medium tnum text-[var(--ink)]">
                {f.format(value)}
              </span>
            </div>
          );
          return (
            <div key={f.metric}>
              <p className="mb-2 text-[13px] font-semibold text-[var(--ink)]">{f.metric}</p>
              <div className="space-y-2">
                {row(priorLabel, f.prior, prior)}
                {row(currentLabel, f.current, currentColor)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6">
        <Legend
          items={[
            { name: priorLabel, color: prior },
            { name: currentLabel, color: currentColor },
          ]}
        />
        <p className="mt-2 text-[12px] text-[var(--ink-3)]">
          Each pair is scaled to its own metric. A red underline marks a negative value.
        </p>
      </div>
    </div>
  );
}

/* ── Waterfall — polarity coded blue (up) / red (down), totals in ink ── */

export interface WaterfallStep {
  name: string;
  value: number;
  type?: "step" | "total";
}

export function Waterfall({
  steps,
  format,
  labelWidth = "12rem",
}: {
  steps: WaterfallStep[];
  format: (v: number) => string;
  labelWidth?: string;
}) {
  let running = 0;
  const rows = steps.map((s) => {
    if (s.type === "total") {
      running = s.value;
      return { ...s, start: 0, end: s.value };
    }
    const start = running;
    running += s.value;
    return { ...s, start, end: running };
  });

  const lo = Math.min(0, ...rows.map((r) => Math.min(r.start, r.end)));
  const hi = Math.max(...rows.map((r) => Math.max(r.start, r.end)), 0);
  const span = hi - lo || 1;
  const posOf = (v: number) => ((v - lo) / span) * 100;

  return (
    <div>
      <ul className="space-y-2.5">
        {rows.map((r) => {
          const a = posOf(Math.min(r.start, r.end));
          const b = posOf(Math.max(r.start, r.end));
          const isTotal = r.type === "total";
          const color = isTotal
            ? "var(--ink)"
            : r.value >= 0
              ? "var(--series-1)"
              : "var(--critical)";
          return (
            <li key={r.name} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span
                className={`shrink-0 text-[13px] ${isTotal ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-2)]"}`}
                style={{ width: labelWidth }}
              >
                {r.name}
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className="relative h-[20px] flex-1 rounded-[3px]"
                  style={{ background: isTotal ? RAIL : "transparent" }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-[-3px] w-px"
                    style={{ left: `${posOf(0)}%`, background: "var(--axis)" }}
                  />
                  <span
                    className="absolute inset-y-0 rounded-[4px]"
                    title={`${r.name}: ${format(r.value)}`}
                    style={{
                      left: `${a}%`,
                      width: `${Math.max(b - a, 0.6)}%`,
                      background: color,
                    }}
                  />
                </span>
                <span
                  className={`w-[8rem] shrink-0 text-right text-[13px] tnum ${
                    isTotal ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-2)]"
                  }`}
                >
                  {isTotal ? format(r.value) : `${r.value > 0 ? "+" : ""}${format(r.value)}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-4">
        <Legend
          items={[
            { name: "Adds", color: "var(--series-1)" },
            { name: "Subtracts", color: "var(--critical)" },
            { name: "Subtotal", color: "var(--ink)" },
          ]}
        />
      </div>
    </div>
  );
}

/* ── Stacked composition — one bar per period, shared scale ── */

export function StackedComposition({
  rows,
  format,
}: {
  rows: { label: string; parts: { name: string; value: number; color: string }[] }[];
  format: (v: number) => string;
}) {
  const totals = rows.map((r) => r.parts.reduce((s, p) => s + Math.max(p.value, 0), 0));
  const max = Math.max(...totals, 1);
  const legend = rows[0]?.parts.map((p) => ({ name: p.name, color: p.color })) ?? [];

  return (
    <div className="space-y-4">
      {rows.map((r, idx) => (
        <div key={r.label}>
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-[13px] font-semibold text-[var(--ink)]">{r.label}</span>
            <span className="text-[13px] tnum text-[var(--ink-2)]">{format(totals[idx])}</span>
          </div>
          <div className="flex h-[24px] gap-[2px]" style={{ width: `${(totals[idx] / max) * 100}%` }}>
            {r.parts.map((p) => (
              <div
                key={p.name}
                className="h-full min-w-[2px] first:rounded-l-[4px] last:rounded-r-[4px]"
                style={{
                  width: `${(Math.max(p.value, 0) / (totals[idx] || 1)) * 100}%`,
                  background: p.color,
                }}
                title={`${r.label} — ${p.name}: ${format(p.value)}`}
              />
            ))}
          </div>
        </div>
      ))}
      <Legend items={legend} />
    </div>
  );
}
