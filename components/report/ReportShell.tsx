"use client";

import { useState } from "react";
import { QuarterView } from "@/components/report/views/QuarterView";
import { QoQView } from "@/components/report/views/QoQView";
import { HalfYearView } from "@/components/report/views/HalfYearView";
import { StatementsView } from "@/components/report/views/StatementsView";
import { VarianceView } from "@/components/report/views/VarianceView";
import { RiskView } from "@/components/report/views/RiskView";
import { periods, report } from "@/lib/report/model";
import { moneyShort, pct } from "@/lib/report/format";

const SECTIONS = [
  { id: "q2", n: "01", label: "Q2 2026", caption: "The quarter" },
  { id: "qoq", n: "02", label: "Q1 vs Q2", caption: "Quarter on quarter" },
  { id: "h1", n: "03", label: "H1 2026 vs H1 2025", caption: "Year on year" },
  { id: "statements", n: "04", label: "Statements", caption: "P&L · balance sheet · cash" },
  { id: "budgetrisk", n: "05", label: "Budget & risk", caption: "Variance · tax · covenants" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export function ReportShell() {
  const [section, setSection] = useState<SectionId>("q2");
  const [navOpen, setNavOpen] = useState(false);
  const h1 = periods.h1_2026;
  const q2 = periods.q2_2026;

  const select = (id: SectionId) => {
    setSection(id);
    setNavOpen(false);
  };

  const nav = (
    <ul className="space-y-1">
      {SECTIONS.map((s) => {
        const active = s.id === section;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => select(s.id)}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-baseline gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                active ? "bg-[var(--brand)] text-white" : "hover:bg-[var(--surface-sunken)]"
              }`}
            >
              <span
                className={`text-[11px] font-semibold tnum ${active ? "text-white/60" : "text-[var(--ink-3)]"}`}
              >
                {s.n}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[14px] font-semibold tracking-[-0.01em] ${
                    active ? "text-white" : "text-[var(--ink)]"
                  }`}
                >
                  {s.label}
                </span>
                <span className={`block text-[12px] ${active ? "text-white/70" : "text-[var(--ink-3)]"}`}>
                  {s.caption}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1400px] flex-col lg:flex-row">
      {/* Mobile bar */}
      <div
        className="no-print sticky top-0 z-40 flex items-center justify-between border-b bg-[var(--surface)]/90 px-4 py-3 backdrop-blur-xl lg:hidden"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
            {report.meta.company}
          </p>
          <p className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {SECTIONS.find((s) => s.id === section)?.label}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNavOpen((v) => !v)}
          className="rounded-full border px-3 py-2 text-[13px] font-medium text-[var(--ink-2)]"
          style={{ borderColor: "var(--hairline)" }}
          aria-expanded={navOpen}
        >
          {navOpen ? "Close" : "Sections"}
        </button>
      </div>
      {navOpen && (
        <div
          className="no-print sticky top-[57px] z-30 border-b bg-[var(--surface)] px-3 py-3 lg:hidden"
          style={{ borderColor: "var(--hairline)" }}
        >
          {nav}
        </div>
      )}

      {/* Sidebar */}
      <aside
        className="no-print hidden w-[268px] shrink-0 border-r px-5 py-7 lg:block"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="sticky top-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
            {report.meta.company}
          </p>
          <h1 className="mt-1.5 text-[19px] font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
            {report.meta.reportTitle}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--ink-3)]">Period ended {report.meta.periodEnding}</p>

          <div className="my-6 h-px" style={{ background: "var(--hairline)" }} />
          {nav}
          <div className="my-6 h-px" style={{ background: "var(--hairline)" }} />

          <dl className="space-y-3">
            {[
              { k: "Q2 revenue", v: moneyShort(q2.revenue) },
              { k: "H1 revenue", v: moneyShort(h1.revenue) },
              { k: "H1 profit after tax", v: `${moneyShort(h1.pat)} · ${pct(h1.netMargin)}` },
              { k: "Cash at 30 Jun", v: moneyShort(3058226) },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-3">
                <dt className="text-[12px] text-[var(--ink-3)]">{r.k}</dt>
                <dd className="text-[13px] font-semibold tnum text-[var(--ink)]">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>

      {/* Content */}
      <main className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-8 lg:pt-10">
        <div key={section} className="rise">
          {section === "q2" && <QuarterView />}
          {section === "qoq" && <QoQView />}
          {section === "h1" && <HalfYearView />}
          {section === "statements" && <StatementsView />}
          {section === "budgetrisk" && (
            <div className="space-y-12">
              <VarianceView />
              <RiskView />
            </div>
          )}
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
