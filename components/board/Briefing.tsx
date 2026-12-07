"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface Figure {
  label: string;
  value: string;
  /** Where the number comes from, e.g. "Sep 2026 accounts · Note 4". */
  source: string;
}

/** "Show figures (n)" — the numbers behind a statement, out of the way until asked for. */
function Figures({ figures }: { figures: Figure[] }) {
  return (
    <details className="group mt-4">
      <summary
        className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--fill)] [&::-webkit-details-marker]:hidden"
        style={{ borderColor: "var(--hairline)" }}
      >
        <ChevronRight aria-hidden size={14} className="transition-transform duration-200 group-open:rotate-90" />
        <span className="group-open:hidden">Show figures ({figures.length})</span>
        <span className="hidden group-open:inline">Hide figures</span>
      </summary>
      <div className="mt-3 rounded-[12px] border bg-[var(--surface-lifted)] px-4 py-3" style={{ borderColor: "var(--hairline)" }}>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)]">Supporting figures</p>
        <ul>
          {figures.map((f) => (
            <li
              key={f.label}
              className="flex items-baseline justify-between gap-4 border-b py-2 last:border-0"
              style={{ borderColor: "var(--hairline)" }}
            >
              <span className="min-w-0">
                <span className="block text-[14px] text-[var(--ink)]">{f.label}</span>
                <span className="block text-[12px] text-[var(--ink-2)]">{f.source}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-[14px] font-semibold tnum text-[var(--ink)]">{f.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export function KeyMessage({ n, title, children, figures }: { n: number; title: string; children: ReactNode; figures: Figure[] }) {
  return (
    <article className="flex h-full min-w-0 flex-col rounded-[16px] border bg-white p-5 print-block" style={{ borderColor: "var(--hairline)" }}>
      <h4 className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
        <span className="mr-1.5 tnum text-[var(--ink-2)]">{n}.</span>
        {title}
      </h4>
      <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{children}</p>
      <div className="mt-auto">
        <Figures figures={figures} />
      </div>
    </article>
  );
}

export type RiskLevel = "High" | "Medium";

export function RiskCard({
  title,
  level,
  children,
  why,
  action,
  figures,
}: {
  title: string;
  level: RiskLevel;
  children: ReactNode;
  why: string;
  action: string;
  figures: Figure[];
}) {
  const high = level === "High";
  return (
    <article className="flex h-full min-w-0 flex-col rounded-[16px] border bg-white p-5 print-block" style={{ borderColor: "var(--hairline)" }}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">{title}</h4>
        <span
          className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
          style={{
            color: high ? "var(--critical-text)" : "var(--warning-text)",
            background: high ? "color-mix(in srgb, var(--critical) 10%, white)" : "color-mix(in srgb, var(--warning) 14%, white)",
          }}
        >
          {level}
        </span>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{children}</p>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-2)]">
        <span className="font-semibold text-[var(--ink)]">Why {level.toLowerCase()}: </span>
        {why}
      </p>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
        <span className="font-semibold text-[var(--ink)]">Suggested action: </span>
        {action}
      </p>
      <div className="mt-auto">
        <Figures figures={figures} />
      </div>
    </article>
  );
}
