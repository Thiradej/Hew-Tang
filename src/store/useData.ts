import { createContext, useContext } from 'react';
import type { BudgetCategory, Expense, Trade, TradeJournal } from '../types';

export type LoadStatus = 'loading' | 'ready' | 'error';

// Actions resolve to true on success; on failure the store shows an error banner
export interface DataStore {
  status: LoadStatus;
  error: string | null;
  clearError: () => void;
  reload: () => void;

  trades: Trade[];
  addTrade: (trade: Omit<Trade, 'id'>) => Promise<boolean>;
  updateTradeJournal: (id: number, journal: TradeJournal) => Promise<boolean>;
  removeTrade: (id: number) => Promise<boolean>;

  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<boolean>;
  removeExpense: (id: number) => Promise<boolean>;

  budgets: BudgetCategory[];
  addBudget: (budget: Omit<BudgetCategory, 'id'>) => Promise<boolean>;
  updateBudgetLimit: (id: number, limit: number) => void;
  removeBudget: (id: number) => Promise<boolean>;
}

export const DataContext = createContext<DataStore | null>(null);

// One place for every page to read and change app data
export function useData(): DataStore {
  const store = useContext(DataContext);
  if (!store) throw new Error('useData must be used inside <DataProvider>');
  return store;
}
