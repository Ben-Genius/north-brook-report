"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QuarterView } from "@/components/report/views/QuarterView";
import { QoQView } from "@/components/report/views/QoQView";
import { HalfYearView } from "@/components/report/views/HalfYearView";
import { StatementsView } from "@/components/report/views/StatementsView";
import { VarianceView } from "@/components/report/views/VarianceView";
import { RiskView } from "@/components/report/views/RiskView";
import { periods, report } from "@/lib/report/model";
import { moneyShort, pct } from "@/lib/report/format";

const SECTIONS = [
  { id: "q2", n: "01", label: "Q2 2026", short: "Q2 2026", caption: "The quarter" },
  { id: "qoq", n: "02", label: "Q1 vs Q2", short: "Q1 vs Q2", caption: "Quarter on quarter" },
  { id: "h1", n: "03", label: "H1 2026 vs H1 2025", short: "Year on year", caption: "Year on year" },
  { id: "statements", n: "04", label: "Statements", short: "Statements", caption: "P&L · balance sheet · cash" },
  { id: "budgetrisk", n: "05", label: "Budget & risk", short: "Budget & risk", caption: "Variance · tax · covenants" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];
const DEFAULT: SectionId = "q2";

/* ── The current section lives in the URL hash, so links, reloads and Back all work. ── */

const toSection = (hash: string): SectionId => {
  const id = hash.replace(/^#/, "");
  return (SECTIONS.find((s) => s.id === id)?.id ?? DEFAULT) as SectionId;
};

function useHashSection(): SectionId {
  const hash = useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    () => window.location.hash,
    () => "",
  );
  return toSection(hash);
}

/* ── "On this page": every titled card in the current section, with scroll-spy. ── */

function useAnchors(section: SectionId) {
  const [anchors, setAnchors] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const els = () => [...document.querySelectorAll<HTMLElement>("main [data-anchor]")];

    const spy = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-offset")) || 72;
        const list = els();
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let current: string | null = null;
        for (const el of list) if (el.getBoundingClientRect().top - offset < 40) current = el.dataset.anchor ?? null;
        if (atBottom && list.length) current = list[list.length - 1].dataset.anchor ?? null;
        setActive(current);
      });
    };

    // Read the anchors after the new section has painted.
    const init = requestAnimationFrame(() => {
      setAnchors(els().map((e) => e.dataset.anchor!).filter(Boolean));
      spy();
    });
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    return () => {
      cancelAnimationFrame(init);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", spy);
      window.removeEventListener("resize", spy);
    };
  }, [section]);

  return { anchors, active };
}

const jumpTo = (name: string) => {
  const el = [...document.querySelectorAll<HTMLElement>("main [data-anchor]")].find((e) => e.dataset.anchor === name);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export function ReportShell() {
  const section = useHashSection();
  const { anchors, active } = useAnchors(section);
  const index = SECTIONS.findIndex((s) => s.id === section);
  const current = SECTIONS[index];
  const prev = SECTIONS[index - 1];
  const next = SECTIONS[index + 1];
  const h1 = periods.h1_2026;
  const q2 = periods.q2_2026;

  const tabsRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  const select = useCallback((id: SectionId) => {
    if (id === toSection(window.location.hash)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.location.hash = id;
  }, []);

  // Every section opens at its top — including after Back/Forward.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    tabsRef.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [section]);

  // Keep the active "On this page" chip in view.
  useEffect(() => {
    if (!active) return;
    const chip = chipsRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    const bar = chipsRef.current;
    if (chip && bar) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  // Keys 1–5 switch sections (ignored while typing or with a modifier held).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const s = SECTIONS[Number(e.key) - 1];
      if (s) select(s.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  return (
    <div className="min-h-screen w-full lg:flex">
      {/* ── Sidebar (desktop) ── */}
      <aside
        className="no-print sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col overflow-y-auto border-r px-4 py-7 lg:flex"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="px-2">
          <p className="text-[12px] font-medium text-[var(--ink-3)]">{report.meta.company}</p>
          <h1 className="mt-1 text-[18px] font-semibold leading-tight tracking-[-0.025em] text-[var(--ink)]">
            {report.meta.reportTitle}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--ink-3)]">Period ended {report.meta.periodEnding}</p>
        </div>

        <nav aria-label="Report sections" className="mt-7">
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => {
              const on = s.id === section;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      select(s.id);
                    }}
                    aria-current={on ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-[10px] px-2 py-2 transition-colors duration-200 ${
                      on ? "bg-[var(--fill-strong)]" : "hover:bg-[var(--fill)]"
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-[8px] text-[11px] font-semibold tnum transition-colors ${
                        on ? "bg-[var(--brand)] text-white" : "bg-[var(--fill)] text-[var(--ink-3)]"
                      }`}
                    >
                      {s.n}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold leading-tight tracking-[-0.01em] text-[var(--ink)]">
                        {s.label}
                      </span>
                      <span className="block truncate text-[12px] leading-snug text-[var(--ink-3)]">{s.caption}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <section aria-label="Key figures" className="mt-7 rounded-2xl bg-[var(--fill)] p-4">
          <p className="mb-3 text-[12px] font-medium text-[var(--ink-3)]">At a glance</p>
          <dl className="space-y-2.5">
            {[
              { k: "Q2 revenue", v: moneyShort(q2.revenue) },
              { k: "H1 revenue", v: moneyShort(h1.revenue) },
              { k: "H1 profit after tax", v: moneyShort(h1.pat) },
              { k: "H1 net margin", v: pct(h1.netMargin) },
              { k: "Cash at 30 Jun", v: moneyShort(3058226) },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-3">
                <dt className="text-[12px] text-[var(--ink-2)]">{r.k}</dt>
                <dd className="whitespace-nowrap text-[13px] font-semibold tnum text-[var(--ink)]">{r.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-auto px-2 pt-6 text-[12px] text-[var(--ink-3)]">
          Tip: press{" "}
          <kbd className="rounded border px-1 font-sans text-[11px]" style={{ borderColor: "var(--hairline)" }}>
            1
          </kbd>
          –
          <kbd className="rounded border px-1 font-sans text-[11px]" style={{ borderColor: "var(--hairline)" }}>
            5
          </kbd>{" "}
          to switch sections.
        </p>
      </aside>

      <div className="min-w-0 flex-1">
        {/* ── Sticky header: section tabs (mobile) + on-this-page jumps (all sizes) ── */}
        <header className="glass-bar no-print sticky top-0 z-40 border-b" style={{ borderColor: "var(--hairline)" }}>
          <div className="flex items-center justify-between gap-3 px-4 pt-3 sm:px-6 lg:hidden">
            <p className="truncate text-[12px] font-medium text-[var(--ink-3)]">
              {report.meta.company} · {report.meta.reportTitle}
            </p>
            <p className="shrink-0 text-[12px] tnum text-[var(--ink-3)]">
              {index + 1} of {SECTIONS.length}
            </p>
          </div>

          <nav aria-label="Report sections" className="lg:hidden">
            <div ref={tabsRef} className="edge-fade no-scrollbar flex gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-6">
              {SECTIONS.map((s) => {
                const on = s.id === section;
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      select(s.id);
                    }}
                    aria-current={on ? "page" : undefined}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-200 ${
                      on ? "bg-[var(--ink)] text-white" : "bg-[var(--fill)] text-[var(--ink-2)] active:bg-[var(--fill-strong)]"
                    }`}
                  >
                    {s.short}
                  </a>
                );
              })}
            </div>
          </nav>

          {anchors.length > 1 && (
            <nav
              aria-label="On this page"
              className="flex items-center gap-3 border-t px-4 sm:px-6 lg:h-[60px] lg:border-t-0 lg:px-10 xl:px-14"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="hidden shrink-0 text-[13px] font-semibold tracking-[-0.01em] text-[var(--ink)] lg:block">
                {current.label}
                <span className="ml-3 inline-block h-4 w-px translate-y-[3px] bg-[var(--hairline)]" aria-hidden />
              </p>
              <div ref={chipsRef} className="edge-fade no-scrollbar relative flex min-w-0 flex-1 gap-1 overflow-x-auto px-3 py-2">
                {anchors.map((a) => {
                  const on = a === active;
                  return (
                    <button
                      key={a}
                      type="button"
                      data-active={on}
                      onClick={() => jumpTo(a)}
                      aria-current={on ? "location" : undefined}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 ${
                        on
                          ? "bg-[var(--surface)] font-medium text-[var(--ink)] shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-[var(--hairline)]"
                          : "text-[var(--ink-2)] hover:bg-[var(--fill)]"
                      }`}
                    >
                      {a}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </header>

        {/* ── Content ── */}
        <main id="content" className="px-4 pb-16 pt-7 sm:px-6 lg:px-10 lg:pt-9 xl:px-14">
          <div key={section} className="rise mx-auto max-w-[1240px]">
            {section === "q2" && <QuarterView />}
            {section === "qoq" && <QoQView />}
            {section === "h1" && <HalfYearView />}
            {section === "statements" && <StatementsView />}
            {section === "budgetrisk" && (
              <div className="space-y-14">
                <VarianceView />
                <RiskView />
              </div>
            )}

            {/* Previous / next — continue reading without scrolling back up */}
            <nav aria-label="Continue reading" className="no-print mt-12 grid gap-3 sm:grid-cols-2">
              {prev ? (
                <a
                  href={`#${prev.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    select(prev.id);
                  }}
                  className="group rounded-2xl border bg-[var(--surface)] p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="text-[12px] font-medium text-[var(--ink-3)]">← Previous</span>
                  <span className="mt-1 block text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    {prev.label}
                  </span>
                  <span className="block text-[13px] text-[var(--ink-3)]">{prev.caption}</span>
                </a>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next ? (
                <a
                  href={`#${next.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    select(next.id);
                  }}
                  className="group rounded-2xl border bg-[var(--surface)] p-5 text-right transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="text-[12px] font-medium text-[var(--ink-3)]">Next →</span>
                  <span className="mt-1 block text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    {next.label}
                  </span>
                  <span className="block text-[13px] text-[var(--ink-3)]">{next.caption}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="rounded-2xl border bg-[var(--surface)] p-5 text-right transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="text-[12px] font-medium text-[var(--ink-3)]">End of report</span>
                  <span className="mt-1 block text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    Back to top ↑
                  </span>
                </button>
              )}
            </nav>

            <footer
              className="mt-12 border-t pt-5 text-[12px] leading-relaxed text-[var(--ink-3)]"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="max-w-3xl">{report.meta.basis}</p>
              <p className="mt-2">Source: {report.meta.sources.join(" · ")}</p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
