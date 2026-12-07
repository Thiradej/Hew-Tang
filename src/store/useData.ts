import { createContext, useContext } from 'react';
import type { BudgetCategory, Expense, Trade } from '../types';

export interface DataStore {
  trades: Trade[];
  addTrade: (trade: Omit<Trade, 'id'>) => void;
  removeTrade: (id: number) => void;

  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  removeExpense: (id: number) => void;

  budgets: BudgetCategory[];
  addBudget: (budget: Omit<BudgetCategory, 'id'>) => void;
  updateBudgetLimit: (id: number, limit: number) => void;
  removeBudget: (id: number) => void;
}

export const DataContext = createContext<DataStore | null>(null);

// One place for every page to read and change app data
export function useData(): DataStore {
  const store = useContext(DataContext);
  if (!store) throw new Error('useData must be used inside <DataProvider>');
  return store;
}
