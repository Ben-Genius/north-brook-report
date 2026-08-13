"use client";

import { useState } from "react";
import { QuarterView } from "@/components/report/views/QuarterView";
import { QoQView } from "@/components/report/views/QoQView";
import { HalfYearView } from "@/components/report/views/HalfYearView";
import { PositionView } from "@/components/report/views/PositionView";
import { periods, report } from "@/lib/report/model";
import { moneyShort, pct } from "@/lib/report/format";

const TABS = [
  { id: "q2", label: "Q2 2026", caption: "The quarter" },
  { id: "qoq", label: "Q1 vs Q2", caption: "Quarter on quarter" },
  { id: "h1", label: "H1 2026 vs H1 2025", caption: "Year on year" },
  { id: "position", label: "Position & Cash", caption: "At 30 June 2026" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ReportShell() {
  const [tab, setTab] = useState<TabId>("q2");
  const h1 = periods.h1_2026;

  return (
    <div className="min-h-screen">
      <header
        className="sticky top-0 z-30 border-b bg-[var(--surface)]/85 backdrop-blur-xl"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-3 pt-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
                {report.meta.company}
              </p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[26px]">
                {report.meta.reportTitle}
              </h1>
            </div>
            <dl className="flex flex-wrap items-end gap-x-7 gap-y-2">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-3)]">
                  Period ending
                </dt>
                <dd className="text-[14px] font-medium tnum text-[var(--ink)]">
                  {report.meta.periodEnding}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-3)]">
                  H1 revenue
                </dt>
                <dd className="text-[14px] font-medium tnum text-[var(--ink)]">
                  {moneyShort(h1.revenue)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-3)]">
                  H1 profit after tax
                </dt>
                <dd className="text-[14px] font-medium tnum text-[var(--ink)]">
                  {moneyShort(h1.pat)} · {pct(h1.netMargin)}
                </dd>
              </div>
            </dl>
          </div>

          <nav className="no-print -mx-1 flex gap-1 overflow-x-auto pb-2" aria-label="Report sections">
            {TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-full px-4 py-2 text-left transition-colors ${
                    active
                      ? "bg-[var(--brand)] text-white"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-sunken)]"
                  }`}
                >
                  <span className="block text-[14px] font-semibold tracking-[-0.01em]">{t.label}</span>
                  <span
                    className={`block text-[11px] ${active ? "text-white/70" : "text-[var(--ink-3)]"}`}
                  >
                    {t.caption}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-4 pb-16 pt-6 sm:px-6">
        <div key={tab} className="rise">
          {tab === "q2" && <QuarterView />}
          {tab === "qoq" && <QoQView />}
          {tab === "h1" && <HalfYearView />}
          {tab === "position" && <PositionView />}
        </div>

        <footer
          className="mt-12 border-t pt-5 text-[12px] leading-relaxed text-[var(--ink-3)]"
          style={{ borderColor: "var(--hairline)" }}
        >
          <p className="max-w-3xl">{report.meta.basis}</p>
          <p className="mt-2">Source: {report.meta.sources.join(" · ")}</p>
        </footer>
      </main>
    </div>
  );
}
