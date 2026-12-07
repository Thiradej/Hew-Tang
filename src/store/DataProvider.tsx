import type { ReactNode } from 'react';
import type { BudgetCategory, Expense, Trade } from '../types';
import { DataContext, type DataStore } from './useData';
import { usePersistentState } from './usePersistentState';
import { seedBudgets, seedExpenses, seedTrades } from './seed';

const STORAGE_PREFIX = 'chop-tang:';

function DataProvider({ children }: { children: ReactNode }) {
  const [trades, setTrades] = usePersistentState<Trade[]>(`${STORAGE_PREFIX}trades`, seedTrades);
  const [expenses, setExpenses] = usePersistentState<Expense[]>(`${STORAGE_PREFIX}expenses`, seedExpenses);
  const [budgets, setBudgets] = usePersistentState<BudgetCategory[]>(`${STORAGE_PREFIX}budgets`, seedBudgets);

  const store: DataStore = {
    trades,
    addTrade: (trade) => setTrades((prev) => [{ ...trade, id: Date.now() }, ...prev]),
    removeTrade: (id) => setTrades((prev) => prev.filter((t) => t.id !== id)),

    expenses,
    addExpense: (expense) => setExpenses((prev) => [{ ...expense, id: Date.now() }, ...prev]),
    removeExpense: (id) => setExpenses((prev) => prev.filter((e) => e.id !== id)),

    budgets,
    addBudget: (budget) => setBudgets((prev) => [...prev, { ...budget, id: Date.now() }]),
    updateBudgetLimit: (id, limit) =>
      setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, limit } : b))),
    removeBudget: (id) => setBudgets((prev) => prev.filter((b) => b.id !== id)),
  };

  return <DataContext.Provider value={store}>{children}</DataContext.Provider>;
}

export default DataProvider;
