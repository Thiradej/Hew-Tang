import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { BudgetCategory, Expense, Trade } from '../types';
import { api, errorMessage } from '../lib/api';
import { DataContext, type DataStore, type LoadStatus } from './useData';

// Budget limits are typed into a number field, so wait for a pause before saving
const LIMIT_SAVE_DELAY_MS = 500;

function fetchAll() {
  return Promise.all([api.trades.list(), api.expenses.list(), api.budgets.list()]);
}

function DataProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<BudgetCategory[]>([]);
  const limitTimers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const applyLoaded = useCallback(([t, e, b]: Awaited<ReturnType<typeof fetchAll>>) => {
    setTrades(t);
    setExpenses(e);
    setBudgets(b);
    setError(null);
    setStatus('ready');
  }, []);

  const failLoad = useCallback((err: unknown) => {
    setError(errorMessage(err));
    setStatus('error');
  }, []);

  useEffect(() => {
    fetchAll().then(applyLoaded, failLoad);
  }, [applyLoaded, failLoad]);

  const reload = () => {
    setStatus('loading');
    fetchAll().then(applyLoaded, failLoad);
  };

  // Run an API call; on failure show the error banner and report false
  const attempt = async (action: () => Promise<void>) => {
    try {
      await action();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    }
  };

  const store: DataStore = {
    status,
    error,
    clearError: () => setError(null),
    reload,

    trades,
    addTrade: (trade) =>
      attempt(async () => {
        const created = await api.trades.create(trade);
        setTrades((prev) => [created, ...prev]);
      }),
    updateTradeJournal: (id, journal) =>
      attempt(async () => {
        const updated = await api.trades.updateJournal(id, journal);
        setTrades((prev) => prev.map((t) => (t.id === id ? updated : t)));
      }),
    removeTrade: (id) =>
      attempt(async () => {
        await api.trades.remove(id);
        setTrades((prev) => prev.filter((t) => t.id !== id));
      }),

    expenses,
    addExpense: (expense) =>
      attempt(async () => {
        const created = await api.expenses.create(expense);
        setExpenses((prev) => [created, ...prev]);
      }),
    removeExpense: (id) =>
      attempt(async () => {
        await api.expenses.remove(id);
        setExpenses((prev) => prev.filter((e) => e.id !== id));
      }),

    budgets,
    addBudget: (budget) =>
      attempt(async () => {
        const created = await api.budgets.create(budget);
        setBudgets((prev) => [...prev, created]);
      }),
    updateBudgetLimit: (id, limit) => {
      // Update the screen right away, save once typing stops
      setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, limit } : b)));
      clearTimeout(limitTimers.current.get(id));
      limitTimers.current.set(
        id,
        setTimeout(() => {
          limitTimers.current.delete(id);
          attempt(() => api.budgets.updateLimit(id, limit).then(() => undefined));
        }, LIMIT_SAVE_DELAY_MS),
      );
    },
    removeBudget: (id) =>
      attempt(async () => {
        clearTimeout(limitTimers.current.get(id));
        limitTimers.current.delete(id);
        await api.budgets.remove(id);
        setBudgets((prev) => prev.filter((b) => b.id !== id));
      }),
  };

  return <DataContext.Provider value={store}>{children}</DataContext.Provider>;
}

export default DataProvider;
