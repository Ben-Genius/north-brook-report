"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { moneyShort, pctSigned } from "@/lib/report/format";

export type CardTone = "neutral" | "good" | "bad" | "warn";

interface CardProps {
  title?: string;
  hint?: string;
  tone?: CardTone;
  children: ReactNode;
  className?: string;
  anchor?: string;
}

const toneBorder: Record<CardTone, string> = {
  neutral: "var(--hairline)",
  good: "var(--good-text)",
  bad: "var(--critical-text)",
  warn: "var(--warning-text)",
};

export function Card({
  title,
  hint,
  tone = "neutral",
  children,
  className = "",
  anchor,
}: CardProps) {
  return (
    <section
      data-anchor={anchor}
      className={`
        min-w-0 rounded-[20px] border bg-[var(--surface)] p-6 sm:p-7 print-block ${className}
      `}
      style={{ borderColor: toneBorder[tone] }}
    >
      {title || hint ? (
        <header className="mb-5">
          {title && (
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink)]">{title}</h3>
          )}
          {hint && <p className="mt-1 text-[13px] leading-snug text-[var(--ink-2)]">{hint}</p>}
        </header>
      ) : null}
      <div className="reveal reveal-delay-1">{children}</div>
    </section>
  );
}

/** Section title — large type on white. `anchor` adds it to in-page navigation. */
export function SectionTitle({
  children,
  kicker,
  sectionNumber,
  anchor,
  lead,
}: {
  children: ReactNode;
  kicker?: string;
  sectionNumber?: string;
  /** @deprecated */
  sectionColor?: string;
  anchor?: string;
  /** One plain-English paragraph: the story of the section before any figure. */
  lead?: ReactNode;
}) {
  const number = sectionNumber ?? kicker?.match(/^\d{2}/)?.[0];
  return (
    <div data-anchor={anchor} className="mb-6">
      {number && <p className="text-[13px] tnum text-[var(--ink-2)]">{number}</p>}
      <h2 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)]">{children}</h2>
      {lead && <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-[var(--ink-2)]">{lead}</p>}
    </div>
  );
}

export type DeltaUnit = "pct" | "pts" | "x" | "money";

const fmtDelta = (v: number, unit: DeltaUnit) => {
  const sign = v > 0 ? "+" : v < 0 ? "−" : "";
  if (unit === "pts") return `${sign}${Math.abs(v * 100).toFixed(1)} pts`;
  if (unit === "x") return `${sign}${Math.abs(v).toFixed(2)}×`;
  if (unit === "money") return `${sign}${moneyShort(Math.abs(v))}`;
  return pctSigned(v);
};

/** Change indicator — arrow icon + figure, coloured by whether the change is good or bad. */
export function Delta({
  value,
  tone,
  unit = "pct",
  label,
}: {
  value: number | null;
  tone?: CardTone;
  unit?: DeltaUnit;
  /** @deprecated kept for older call sites */
  suffix?: string;
  label?: string;
}) {
  const resolved: CardTone = tone ?? (value === null ? "neutral" : value > 0 ? "good" : value < 0 ? "bad" : "neutral");
  const color = resolved === "neutral" ? "var(--ink-2)" : toneBorder[resolved];
  const Icon = value === null || value === 0 ? null : value > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <span className="inline-flex items-center gap-1.5 text-[14px] tnum">
      <span className="inline-flex items-center gap-1 font-medium" style={{ color }}>
        {Icon && <Icon aria-hidden size={15} strokeWidth={2.25} />}
        {value === null ? "n/a" : fmtDelta(value, unit)}
      </span>
      {label && <span className="text-[13px] text-[var(--ink-2)]">{label}</span>}
    </span>
  );
}

/** Headline metric tile — label, value, change, and the comparative it was measured against. */
export function StatTile({
  label,
  value,
  sub,
  delta,
  deltaTone,
  deltaLabel,
  deltaUnit,
  loss = false,
}: {
  label: string;
  value: string;
  sub?: string;
  delta?: number | null;
  deltaTone?: CardTone;
  deltaLabel?: string;
  deltaUnit?: DeltaUnit;
  /** Show the value in red: a loss or deficit. */
  loss?: boolean;
  /** @deprecated */
  accent?: string;
  /** @deprecated */
  variant?: "blue" | "orange" | "green" | "amber" | "pink" | "purple";
}) {
  return (
    <div
      className="h-full min-w-0 rounded-[16px] border bg-white px-5 py-5 print-block reveal reveal-delay-2"
      style={{ borderColor: "var(--hairline)" }}
    >
      <p className="text-[14px] text-[var(--ink-2)]">{label}</p>
      <p
        className="mt-1.5 text-[28px] font-semibold leading-tight tracking-[-0.02em]"
        style={{ color: loss ? "var(--critical-text)" : "var(--ink)" }}
      >
        {value}
      </p>
      {delta !== undefined && (
        <div className="mt-2">
          <Delta value={delta} tone={deltaTone} unit={deltaUnit} label={deltaLabel} />
        </div>
      )}
      {sub && <p className="mt-1.5 text-[13px] leading-snug text-[var(--ink-2)]">{sub}</p>}
    </div>
  );
}

/** Board callout — numbered key message or "what the board should know". */
export function Callout({
  title,
  items,
  tone = "neutral",
  numbered = false,
}: {
  title: string;
  items: string[];
  tone?: CardTone;
  numbered?: boolean;
}) {
  const hue = tone === "warn" ? "var(--warning)" : tone === "bad" ? "var(--critical)" : tone === "good" ? "var(--good)" : "var(--accent)";
  const icon = tone === "warn" ? "!" : tone === "bad" ? "▲" : tone === "good" ? "✓" : "i";
  const iconInk =
    tone === "warn" ? "var(--warning-text)" : tone === "bad" ? "var(--critical-text)" : tone === "good" ? "var(--good-text)" : "var(--accent-ink)";

  return (
    <section
      data-anchor={title || undefined}
      className="h-full min-w-0 rounded-[20px] border p-6 sm:p-7 print-block reveal reveal-delay-3"
      style={{ borderColor: "var(--hairline)", background: "white" }}
    >
      <div className="mb-4 flex items-center gap-3">
        <span
          aria-hidden
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold"
          style={{ color: iconInk, background: `color-mix(in srgb, ${hue} 16%, white)` }}
        >
          {icon}
        </span>
        {title && <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">{title}</h3>}
      </div>
      <ul className="space-y-3">
        {items.map((t, i) => (
          <li key={t} className="flex gap-3 text-[14px] leading-relaxed text-[var(--ink)]">
            {numbered ? (
              <span className="shrink-0 font-semibold tnum" style={{ color: iconInk }}>{i + 1}.</span>
            ) : (
              <span aria-hidden className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[var(--axis)]" />
            )}
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Status pill — icon + label + colour (never colour alone). */
export function StatusPill({ status, label }: { status: "ok" | "attention" | "critical"; label?: string }) {
  const STATUS: Record<string, { color: string; icon: string; label: string }> = {
    ok: { color: "var(--good-text)", icon: "✓", label: "On track" },
    attention: { color: "var(--warning-text)", icon: "!", label: "Needs attention" },
    critical: { color: "var(--critical-text)", icon: "▲", label: "Critical" },
  };
  const s = STATUS[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
      style={{ color: s.color, borderColor: "currentColor" }}
    >
      <span aria-hidden className="text-[10px] leading-none">{s.icon}</span>
      {label ?? s.label}
    </span>
  );
}

/** Simple data table for the detail/appendix section. */
interface Column {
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
      <table className="w-full min-w-[560px] border-collapse text-[13px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width, borderColor: "var(--grid)" }}
                className={`border-b bg-[var(--surface-sunken)] px-2 pb-2 text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--ink-2)] ${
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
                  } ${i === 0 ? "sticky left-0 z-[1] min-w-[150px] bg-[var(--surface)]" : ""} ${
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

/** Money delta with sign. */
export function MoneyDelta({ value }: { value: number }) {
  const tone = value > 0 ? "var(--good-text)" : value < 0 ? "var(--critical-text)" : "var(--ink-3)";
  return (
    <span className="tnum" style={{ color: tone }}>
      {value > 0 ? "+" : value < 0 ? "−" : ""}
      {value === 0 ? "0" : Math.abs(value) >= 1_000_000 ? (Math.abs(value) / 1_000_000).toFixed(2) + "m" : Math.abs(value) / 1_000 >= 1 ? Math.round(Math.abs(value) / 1_000) + "k" : Math.round(Math.abs(value))}
    </span>
  );
}