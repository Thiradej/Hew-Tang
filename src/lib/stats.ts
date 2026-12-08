import type { BudgetCategory, Expense, Trade } from '../types';
import { byDateDesc, todayISO } from './date';

// '2026-09-28' -> '2026-09'
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function inCurrentMonth<T extends { date: string }>(items: T[]): T[] {
  const current = monthKey(todayISO());
  return items.filter((item) => monthKey(item.date) === current);
}

function sum(values: number[]): number {
  return values.reduce((total, v) => total + v, 0);
}

// --- Budget ---

export interface BudgetWithSpent extends BudgetCategory {
  spent: number;
}

// Spent = this month's expenses whose category matches the budget name (case-insensitive)
export function budgetsWithSpent(budgets: BudgetCategory[], expenses: Expense[]): BudgetWithSpent[] {
  const spentByCategory = inCurrentMonth(expenses).reduce<Record<string, number>>((acc, e) => {
    const key = e.category.toLowerCase();
    acc[key] = (acc[key] ?? 0) + e.amount;
    return acc;
  }, {});

  return budgets.map((b) => ({ ...b, spent: spentByCategory[b.name.toLowerCase()] ?? 0 }));
}

export function percentUsed(spent: number, limit: number): number {
  if (limit <= 0) return spent > 0 ? 100 : 0;
  return Math.round((spent / limit) * 100);
}

// --- Trading ---

export function tradeStats(trades: Trade[]) {
  const pnls = trades.map((t) => t.pnl);
  const wins = pnls.filter((p) => p >= 0);
  const losses = pnls.filter((p) => p < 0);
  const grossWin = sum(wins);
  const grossLoss = Math.abs(sum(losses));

  return {
    count: trades.length,
    totalPnl: sum(pnls),
    winCount: wins.length,
    lossCount: losses.length,
    winRate: trades.length ? Math.round((wins.length / trades.length) * 100) : 0,
    best: trades.length ? Math.max(...pnls) : 0,
    worst: trades.length ? Math.min(...pnls) : 0,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? sum(losses) / losses.length : 0,
    profitFactor: grossLoss === 0 ? grossWin : grossWin / grossLoss,
    maxDrawdown: maxDrawdown(trades),
  };
}

// Largest peak-to-trough drop of the running P&L, replaying trades oldest first
export function maxDrawdown(trades: Trade[]): number {
  let equity = 0;
  let peak = 0;
  let worstDrop = 0;
  for (const t of [...trades].sort((a, b) => byDateDesc(b, a))) {
    equity += t.pnl;
    peak = Math.max(peak, equity);
    worstDrop = Math.max(worstDrop, peak - equity);
  }
  return worstDrop;
}

// Running P&L for each day that had trades, e.g. [{ day: '1', pnl: 0 }, { day: '5', pnl: 1200 }]
export function cumulativePnlByDay(trades: Trade[]): { day: string; pnl: number }[] {
  const pnlByDay = new Map<number, number>();
  for (const t of trades) {
    const day = Number(t.date.slice(8, 10));
    pnlByDay.set(day, (pnlByDay.get(day) ?? 0) + t.pnl);
  }

  const days = [...pnlByDay.keys()].sort((a, b) => a - b);
  const points = days[0] === 1 ? [] : [{ day: '1', pnl: 0 }];
  let running = 0;
  for (const day of days) {
    running += pnlByDay.get(day)!;
    points.push({ day: String(day), pnl: running });
  }
  return points;
}

export function pnlBySymbol(trades: Trade[]): { symbol: string; pnl: number }[] {
  const totals = trades.reduce<Record<string, number>>((acc, t) => {
    acc[t.symbol] = (acc[t.symbol] ?? 0) + t.pnl;
    return acc;
  }, {});
  return Object.entries(totals)
    .map(([symbol, pnl]) => ({ symbol, pnl }))
    .sort((a, b) => b.pnl - a.pnl);
}

// --- Periods ---

// Month key of the month before `key`: '2026-01' -> '2025-12'
export function previousMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

export function inMonth<T extends { date: string }>(items: T[], key: string): T[] {
  return items.filter((item) => monthKey(item.date) === key);
}

export function onOrAfter<T extends { date: string }>(items: T[], isoDate: string): T[] {
  return items.filter((item) => item.date >= isoDate);
}

// Running P&L per trading date, oldest first, e.g. [{ date: '2026-12-01', pnl: 400 }, ...]
export function cumulativePnlByDate(trades: Trade[]): { date: string; pnl: number }[] {
  const byDate = new Map<string, number>();
  for (const t of trades) byDate.set(t.date, (byDate.get(t.date) ?? 0) + t.pnl);
  let running = 0;
  return [...byDate.keys()].sort().map((date) => {
    running += byDate.get(date)!;
    return { date, pnl: running };
  });
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

// Monday = 0 … Sunday = 6
export function weekdayIndex(iso: string): number {
  return (new Date(`${iso}T00:00:00`).getDay() + 6) % 7;
}

// Total P&L and trade count for each weekday, Monday first
export function pnlByWeekday(trades: Trade[]): { day: (typeof WEEKDAYS)[number]; pnl: number; count: number }[] {
  const rows = WEEKDAYS.map((day) => ({ day, pnl: 0, count: 0 }));
  for (const t of trades) {
    const row = rows[weekdayIndex(t.date)];
    row.pnl += t.pnl;
    row.count += 1;
  }
  return rows;
}

// Expenses per category, e.g. { food: 1200 } (lower-case keys)
export function spentByCategory(expenses: Expense[]): Record<string, number> {
  return expenses.reduce<Record<string, number>>((acc, e) => {
    const key = e.category.toLowerCase();
    acc[key] = (acc[key] ?? 0) + e.amount;
    return acc;
  }, {});
}

// Month key after `key`: '2026-12' -> '2027-01'
export function nextMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

// Total P&L and trades for each date that had trades
export function tradesByDate(trades: Trade[]): Map<string, { pnl: number; trades: Trade[] }> {
  const map = new Map<string, { pnl: number; trades: Trade[] }>();
  for (const t of trades) {
    const day = map.get(t.date) ?? { pnl: 0, trades: [] };
    day.pnl += t.pnl;
    day.trades.push(t);
    map.set(t.date, day);
  }
  return map;
}

// P&L, trade count and win rate per setup tag, best first (untagged trades are skipped)
export function pnlBySetup(trades: Trade[]): { setup: string; pnl: number; count: number; winRate: number }[] {
  const groups = new Map<string, Trade[]>();
  for (const t of trades) {
    if (!t.setup) continue;
    groups.set(t.setup, [...(groups.get(t.setup) ?? []), t]);
  }
  return [...groups.entries()]
    .map(([setup, list]) => ({
      setup,
      pnl: sum(list.map((t) => t.pnl)),
      count: list.length,
      winRate: Math.round((list.filter((t) => t.pnl >= 0).length / list.length) * 100),
    }))
    .sort((a, b) => b.pnl - a.pnl);
}
