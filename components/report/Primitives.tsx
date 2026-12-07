import type { ReactNode } from "react";
import { moneyShort, pctSigned } from "@/lib/report/format";

export function Card({
  title,
  hint,
  children,
  className = "",
}: {
  title?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-anchor={title}
      className={`rounded-2xl border bg-[var(--surface)] p-5 sm:p-6 print-block ${className}`}
      style={{ borderColor: "var(--hairline)" }}
    >
      {title && (
        <header className="mb-5">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">{title}</h3>
          {hint && <p className="mt-1 text-[13px] leading-snug text-[var(--ink-3)]">{hint}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Page-level large title. `anchor` adds it to the "On this page" jump bar. */
export function SectionTitle({
  children,
  kicker,
  anchor,
}: {
  children: ReactNode;
  kicker?: string;
  anchor?: string;
}) {
  return (
    <div data-anchor={anchor} className="mb-6 mt-1">
      {kicker && <p className="mb-1.5 text-[13px] font-medium text-[var(--ink-3)]">{kicker}</p>}
      <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--ink)] sm:text-[32px]">
        {children}
      </h2>
    </div>
  );
}

export type Tone = "neutral" | "good" | "bad" | "warn";

const toneColor: Record<Tone, string> = {
  neutral: "var(--ink-2)",
  good: "var(--good-text)",
  bad: "var(--critical)",
  warn: "#8a6100",
};

/** Change indicator — always icon + text, never colour alone. */
export function Delta({
  value,
  tone,
  suffix = "",
  label,
}: {
  value: number | null;
  tone?: Tone;
  suffix?: string;
  label?: string;
}) {
  const resolved: Tone = tone ?? (value === null ? "neutral" : value > 0 ? "good" : value < 0 ? "bad" : "neutral");
  const arrow = value === null ? "–" : value > 0 ? "▲" : value < 0 ? "▼" : "—";
  return (
    <span
      className="inline-flex items-center gap-1 text-[13px] font-medium tnum"
      style={{ color: toneColor[resolved] }}
    >
      <span aria-hidden className="text-[10px]">
        {arrow}
      </span>
      {pctSigned(value)}
      {suffix}
      {label && <span className="font-normal text-[var(--ink-3)]">{label}</span>}
    </span>
  );
}

export function StatTile({
  label,
  value,
  sub,
  delta,
  deltaTone,
  deltaLabel,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  delta?: number | null;
  deltaTone?: Tone;
  deltaLabel?: string;
  accent?: string;
}) {
  return (
    <div
      className="rounded-2xl border bg-[var(--surface)] p-4 sm:p-5 print-block"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="flex items-center gap-2">
        {accent && (
          <span
            aria-hidden
            className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
            style={{ background: accent }}
          />
        )}
        <p className="text-[13px] font-medium text-[var(--ink-2)]">{label}</p>
      </div>
      <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] text-[var(--ink)] sm:text-[30px]">
        {value}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        {delta !== undefined && <Delta value={delta} tone={deltaTone} label={deltaLabel} />}
        {sub && <p className="text-[13px] leading-snug text-[var(--ink-2)]">{sub}</p>}
      </div>
    </div>
  );
}

export function Callout({
  title,
  items,
  tone = "neutral",
}: {
  title: string;
  items: string[];
  tone?: Tone;
}) {
  const border =
    tone === "warn" ? "var(--warning)" : tone === "bad" ? "var(--critical)" : "var(--series-1)";
  return (
    <section
      data-anchor={title}
      className="rounded-2xl border bg-[var(--surface)] p-5 sm:p-6 print-block"
      style={{ borderColor: "var(--hairline)", borderLeft: `3px solid ${border}` }}
    >
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
            <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--axis)]" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface Column {
  key: string;
  label: string;
  align?: "left" | "right";
  width?: string;
}

export function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: Column[];
  rows: { key: string; cells: ReactNode[]; emphasis?: boolean; muted?: boolean }[];
  caption?: string;
}) {
  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-[14px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width, borderColor: "var(--grid)" }}
                className={`border-b bg-[var(--surface)] px-2 pb-2 text-[12px] font-medium text-[var(--ink-3)] ${
                  c.align === "right" ? "whitespace-nowrap text-right" : "text-left"
                } ${c === columns[0] ? "sticky left-0 z-[1]" : ""}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} style={{ borderColor: "var(--grid)" }} className="border-b last:border-0">
              {r.cells.map((cell, i) => (
                <td
                  key={columns[i]?.key ?? i}
                  className={`px-2 py-2.5 tnum ${
                    columns[i]?.align === "right" ? "whitespace-nowrap text-right" : "text-left"
                  } ${i === 0 ? "sticky left-0 z-[1] min-w-[132px] bg-[var(--surface)]" : ""} ${
                    r.emphasis ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-2)]"
                  } ${r.muted ? "text-[var(--ink-3)]" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Legend({ items }: { items: { name: string; color: string; value?: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-2 text-[13px] text-[var(--ink-2)]">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-[3px]"
            style={{ background: i.color }}
          />
          {i.name}
          {i.value && <span className="tnum text-[var(--ink-3)]">{i.value}</span>}
        </li>
      ))}
    </ul>
  );
}

const STATUS: Record<string, { color: string; icon: string; label: string }> = {
  ok: { color: "var(--good-text)", icon: "✓", label: "On track" },
  attention: { color: "#8a6100", icon: "!", label: "Needs attention" },
  critical: { color: "var(--critical)", icon: "▲", label: "Critical" },
};

/** Status is never carried by colour alone — icon and label travel with it. */
export function StatusPill({ status, label }: { status: "ok" | "attention" | "critical"; label?: string }) {
  const s = STATUS[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium"
      style={{ color: s.color, borderColor: "currentColor" }}
    >
      <span aria-hidden className="text-[10px] leading-none">
        {s.icon}
      </span>
      {label ?? s.label}
    </span>
  );
}

export function MoneyDelta({ value }: { value: number }) {
  const tone = value > 0 ? "var(--good-text)" : value < 0 ? "var(--critical)" : "var(--ink-3)";
  return (
    <span className="tnum" style={{ color: tone }}>
      {value > 0 ? "+" : ""}
      {moneyShort(value).replace(/GH¢\s/, "")}
    </span>
  );
}
