import type { BudgetCategory, Expense, Trade } from '../types';
import { todayISO } from './date';
import { formatBaht } from './format';
import {
  budgetsWithSpent,
  inMonth,
  monthKey,
  pnlBySymbol,
  pnlByWeekday,
  previousMonthKey,
  spentByCategory,
} from './stats';

export interface Insight {
  tone: 'good' | 'warn' | 'info';
  title: string;
  body: string;
}

const WEEKDAY_NAMES: Record<string, string> = {
  Mon: 'Mondays',
  Tue: 'Tuesdays',
  Wed: 'Wednesdays',
  Thu: 'Thursdays',
  Fri: 'Fridays',
  Sat: 'Saturdays',
  Sun: 'Sundays',
};

// Plain-language observations about this month, most useful first (at most `limit`)
export function buildInsights(
  trades: Trade[],
  expenses: Expense[],
  budgets: BudgetCategory[],
  limit = 3,
): Insight[] {
  const today = todayISO();
  const thisMonth = monthKey(today);
  const dayOfMonth = Number(today.slice(8, 10));
  const daysInMonth = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
  const insights: Insight[] = [];

  // 1. Budgets that will run out before month end at the current pace
  for (const b of budgetsWithSpent(budgets, expenses)) {
    if (b.limit <= 0 || b.spent >= b.limit || b.spent === 0) continue;
    const projected = (b.spent / dayOfMonth) * daysInMonth;
    if (projected > b.limit * 1.05) {
      insights.push({
        tone: 'warn',
        title: `${b.name} may go over budget`,
        body: `At this pace you'll spend about ${formatBaht(projected)} of your ${formatBaht(b.limit)} limit.`,
      });
    }
  }

  // 2. Categories spending faster than by the same day last month
  const thisSoFar = spentByCategory(inMonth(expenses, thisMonth));
  const lastSamePeriod = spentByCategory(
    inMonth(expenses, previousMonthKey(thisMonth)).filter((e) => Number(e.date.slice(8, 10)) <= dayOfMonth),
  );
  const paceChanges = Object.entries(thisSoFar)
    .filter(([key, spent]) => (lastSamePeriod[key] ?? 0) > 0 && spent > lastSamePeriod[key] * 1.2)
    .map(([key, spent]) => ({ key, spent, before: lastSamePeriod[key], change: spent / lastSamePeriod[key] - 1 }))
    .sort((a, b) => b.change - a.change);
  if (paceChanges[0]) {
    const p = paceChanges[0];
    const name = expenses.find((e) => e.category.toLowerCase() === p.key)?.category ?? p.key;
    insights.push({
      tone: 'warn',
      title: `${name} is ${Math.round(p.change * 100)}% above last month's pace`,
      body: `${formatBaht(p.spent)} so far, vs ${formatBaht(p.before)} by this day last month.`,
    });
  }

  // 3. Best and worst weekday, once there's enough history to mean something
  if (trades.length >= 8) {
    const days = pnlByWeekday(trades).filter((d) => d.count >= 2);
    const best = [...days].sort((a, b) => b.pnl - a.pnl)[0];
    const worst = [...days].sort((a, b) => a.pnl - b.pnl)[0];
    if (worst && worst.pnl < 0) {
      insights.push({
        tone: 'warn',
        title: `${WEEKDAY_NAMES[worst.day]} cost you money`,
        body: `${formatBaht(worst.pnl)} across ${worst.count} trades. Consider trading smaller that day.`,
      });
    }
    if (best && best.pnl > 0) {
      insights.push({
        tone: 'good',
        title: `${WEEKDAY_NAMES[best.day]} are your best day`,
        body: `${formatBaht(best.pnl, true)} across ${best.count} trades.`,
      });
    }
  }

  // 4. Best symbol this month
  const topSymbol = pnlBySymbol(inMonth(trades, thisMonth))[0];
  if (topSymbol && topSymbol.pnl > 0) {
    insights.push({
      tone: 'good',
      title: `${topSymbol.symbol} is carrying the month`,
      body: `${formatBaht(topSymbol.pnl, true)} from this symbol so far.`,
    });
  }

  return insights.slice(0, limit);
}
