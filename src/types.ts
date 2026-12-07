// Shared data shapes used by every page and the data store.
// Dates are stored as ISO strings (YYYY-MM-DD) so they sort and group correctly.

export type Direction = 'Long' | 'Short';

export interface Trade {
  id: number;
  symbol: string;
  direction: Direction;
  pnl: number;
  date: string;
}

export type ExpenseCategory = 'Food' | 'Transport' | 'Investing' | 'Other';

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
  spent: number;
  color: string;
}
