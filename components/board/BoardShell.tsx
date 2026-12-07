"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Printer } from "lucide-react";
import { ExecutiveSummary } from "@/components/board/ExecutiveSummary";
import { PerformanceView } from "@/components/board/PerformanceView";
import { CashPositionView } from "@/components/board/CashPositionView";
import { SinceJuneView } from "@/components/board/SinceJuneView";
import { DetailView } from "@/components/board/DetailView";
import { q3 } from "@/lib/report/q3";

const SECTIONS = [
  { id: "summary", label: "Summary", caption: "The nine months in four numbers" },
  { id: "yoy", label: "Year on year", caption: "30 Sep 2026 vs 30 Sep 2025" },
  { id: "june", label: "Since June", caption: "30 Sep 2026 vs 30 Jun 2026" },
  { id: "cash", label: "Cash & risk", caption: "Cash flow · liquidity · related parties" },
  { id: "detail", label: "Statements", caption: "Full statements (appendix)" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];
const DEFAULT: SectionId = "summary";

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

function useReveals(section: string) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -80px 0px" },
    );
    // Observe after the new section has painted — every section mounts fresh .reveal nodes.
    const frame = requestAnimationFrame(() =>
      document.querySelectorAll<HTMLElement>(".reveal:not(.visible)").forEach((el) => observer.observe(el)),
    );
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [section]);
}

export function BoardShell() {
  const section = useHashSection();
  const index = SECTIONS.findIndex((s) => s.id === section);
  const prev = SECTIONS[index - 1];
  const next = SECTIONS[index + 1];

  const navRef = useRef<HTMLDivElement>(null);
  const select = useCallback((id: SectionId) => {
    if (id === toSection(window.location.hash)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.location.hash = id;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [section]);

  useReveals(section);

  // "Print all": render every section, print, then return to the one being read.
  // Cmd/Ctrl-P takes the same path through beforeprint/afterprint.
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  const printAll = () => window.print();

  return (
    <div
      className="min-h-screen w-full bg-white"
    >
      {/* ── Title block ── */}
      <header className="no-print border-b" style={{ borderColor: "var(--hairline)" }}>
        <div className="mx-auto max-w-[1600px] px-5 pb-6 pt-7 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-[var(--brand)] text-[10px] font-bold text-white">
              NB
            </span>
            <span className="text-[14px] font-semibold tracking-[0.02em] text-[var(--brand)]">{q3.meta.company.toUpperCase()}</span>
          </div>
          <h1 className="mt-4 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)]">Board Financial Report</h1>
          <p className="mt-1 text-[15px] text-[var(--ink-2)]">
            Q3 2026 · Period ended {q3.meta.periodEnding} · Unaudited management accounts
          </p>
        </div>
      </header>

      {/* ── Section tabs ── */}
      <nav
        aria-label="Report sections"
        className="no-print sticky top-0 z-30 border-b bg-white/95 backdrop-blur-xl"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 sm:px-8 lg:px-12">
          <div
            ref={navRef}
            className="edge-fade sm:[-webkit-mask-image:none] sm:[mask-image:none] no-scrollbar flex min-w-0 items-stretch overflow-x-auto px-3 sm:px-0"
          >
            {SECTIONS.map((s) => {
              const on = s.id === section;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => select(s.id)}
                  aria-current={on ? "page" : undefined}
                  className={`relative shrink-0 whitespace-nowrap px-3 py-4 text-[14px] transition-colors duration-200 ${
                    on ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  {s.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 bottom-0 h-[2px] rounded-full transition-opacity ${on ? "opacity-100" : "opacity-0"}`}
                    style={{ background: "var(--brand)" }}
                  />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={printAll}
            className="mr-4 hidden shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--fill)] sm:mr-0 sm:inline-flex"
            style={{ borderColor: "var(--hairline)" }}
          >
            <Printer aria-hidden size={16} />
            Print all / PDF
          </button>
        </div>
      </nav>

      {/* ── Content ── */}
      <main id="content" className="px-5 pb-20 pt-8 sm:px-8 lg:px-12">
        <div key={printing ? "print" : section} className="mx-auto max-w-[1600px]">
          {printing ? (
            <div className="space-y-16">
              <ExecutiveSummary />
              <PerformanceView />
              <SinceJuneView />
              <CashPositionView />
              <DetailView />
            </div>
          ) : (
            <>
              {section === "summary" && <ExecutiveSummary />}
              {section === "yoy" && <PerformanceView />}
              {section === "june" && <SinceJuneView />}
              {section === "cash" && <CashPositionView />}
              {section === "detail" && <DetailView />}
            </>
          )}

          {/* Continue reading */}
          <nav aria-label="Continue reading" className="no-print mt-16 grid gap-4 sm:grid-cols-2">
            {prev ? (
              <button
                onClick={() => select(prev.id)}
                className="group flex flex-col items-start rounded-[20px] border bg-[var(--surface)] p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="text-[11px] font-medium text-[var(--ink-2)]">← Previous section</span>
                <span className="mt-0.5 block text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  {prev.label}
                </span>
                <span className="text-[12px] text-[var(--ink-3)]">{prev.caption}</span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next ? (
              <button
                onClick={() => select(next.id)}
                className="group flex flex-col items-end rounded-[20px] border bg-[var(--surface)] p-5 text-right transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="text-[11px] font-medium text-[var(--ink-2)]">Next section →</span>
                <span className="mt-0.5 block text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  {next.label}
                </span>
                <span className="text-[12px] text-[var(--ink-3)]">{next.caption}</span>
              </button>
            ) : (
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="rounded-[16px] border bg-[var(--surface)] p-5 text-right transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="text-[11px] font-medium text-[var(--ink-2)]">Back to top</span>
                <span className="mt-0.5 block text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)]">↑</span>
              </button>
            )}
          </nav>

          <footer className="mt-16 border-t pt-6 text-center text-[13px] text-[var(--ink-2)]" style={{ borderColor: "var(--hairline)" }}>
            {q3.meta.company} · Confidential — prepared for the Board of Directors
          </footer>
        </div>
      </main>
    </div>
  );
}