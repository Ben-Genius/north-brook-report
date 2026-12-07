import { money } from "@/lib/report/format";
import { PNL_LINES, change, type Pnl } from "@/lib/report/q3";

/**
 * Signed money movement. `costLike` flips the colour (a rise in a cost is adverse);
 * `neutral` shows no judgement — for balances where up is neither better nor worse.
 */
export function Move({ value, costLike = false, neutral = false }: { value: number; costLike?: boolean; neutral?: boolean }) {
  const good = costLike ? value < 0 : value > 0;
  const color =
    value === 0 ? "var(--ink-3)" : neutral ? "var(--ink-2)" : good ? "var(--good-text)" : "var(--critical-text)";
  return (
    <span className="tnum" style={{ color }}>
      {value > 0 ? "+" : ""}
      {money(value)}
    </span>
  );
}

/** % change, or an en dash when a % would mislead (zero base or a sign flip). */
export function Pct({ now, base }: { now: number; base: number }) {
  const c = change(now, base);
  if (c === null) return <span className="text-[var(--ink-3)]">–</span>;
  return (
    <span className="tnum text-[var(--ink-2)]">
      {c > 0 ? "+" : c < 0 ? "−" : ""}
      {Math.abs(c * 100).toFixed(0)}%
    </span>
  );
}

const COSTS = new Set<keyof Pnl>(["directCost", "opex", "tax"]);

/** P&L rows for DataTable: label, then one money cell per period, then optional extra cells. */
export function pnlRows(cols: Pnl[], extra?: (key: keyof Pnl) => React.ReactNode[]) {
  return PNL_LINES.map((l) => ({
    key: l.key,
    emphasis: l.total,
    cells: [
      l.label,
      ...cols.map((p) => money(l.sign === -1 ? -p[l.key] : p[l.key])),
      ...(extra ? extra(l.key) : []),
    ],
  }));
}

export const isCost = (k: keyof Pnl) => COSTS.has(k);
