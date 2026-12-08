// Shared data shapes used by every page and the data store.
// Dates are stored as ISO strings (YYYY-MM-DD) so they sort and group correctly.
// Budget "spent" is not stored; it is calculated from expenses (see lib/stats.ts).

export interface User {
  id: number;
  email: string;
  name: string | null;
}

export type Direction = 'Long' | 'Short';

export interface Trade {
  id: number;
  symbol: string;
  direction: Direction;
  pnl: number;
  date: string;
  // Journal (optional): strategy tag such as "Breakout", and free-text notes
  setup?: string | null;
  note?: string | null;
}

export type TradeJournal = Pick<Trade, 'setup' | 'note'>;

export const DEFAULT_EXPENSE_CATEGORIES = ['Food', 'Transport', 'Investing', 'Other'];

// A default category or the name of any budget the user created
export type ExpenseCategory = string;

export interface Expense {
  id: number;
  label: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
}

export interface BudgetCategory {
  id: number;
  name: string;
  limit: number;
  color: string;
}
