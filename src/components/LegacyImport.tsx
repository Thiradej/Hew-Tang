import { useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useData } from '../store/useData';
import type { BudgetCategory, Expense, Trade } from '../types';

// Before the API existed, data was saved in this browser's localStorage under these keys
const KEYS = {
  trades: 'chop-tang:trades',
  expenses: 'chop-tang:expenses',
  budgets: 'chop-tang:budgets',
};
const DISMISSED_KEY = 'chop-tang:import-dismissed';

// The old app pre-filled sample trades/expenses with ids 1-4; real entries used Date.now() ids
const isSample = (item: { id: number }) => item.id < 1_000_000_000_000;

function readList<T>(key: string): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readLegacyData() {
  try {
    if (localStorage.getItem(DISMISSED_KEY)) return null;
  } catch {
    return null;
  }
  const trades = readList<Trade>(KEYS.trades).filter((t) => !isSample(t));
  const expenses = readList<Expense>(KEYS.expenses).filter((e) => !isSample(e));
  // Budgets are settings, not records, so edited sample budgets are worth keeping too
  const budgets = readList<BudgetCategory>(KEYS.budgets);
  if (trades.length + expenses.length === 0) return null;
  return { trades, expenses, budgets };
}

function forget(dismissOnly: boolean) {
  try {
    if (dismissOnly) {
      localStorage.setItem(DISMISSED_KEY, '1');
    } else {
      Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
    }
  } catch {
    // storage blocked: the banner may show again next visit, nothing else breaks
  }
}

// Offers a one-time copy of data saved in this browser into the database
function LegacyImport() {
  const { status, budgets: existingBudgets, reload } = useData();
  const [legacy, setLegacy] = useState(readLegacyData);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!legacy || status !== 'ready') return null;

  const handleImport = async () => {
    setImporting(true);
    setError(null);
    try {
      const existingNames = new Set(existingBudgets.map((b) => b.name.toLowerCase()));
      for (const b of legacy.budgets) {
        if (existingNames.has(b.name.toLowerCase())) continue;
        await api.budgets.create({ name: b.name, limit: b.limit, color: b.color });
      }
      for (const t of legacy.trades) {
        await api.trades.create({ symbol: t.symbol, direction: t.direction, pnl: t.pnl, date: t.date });
      }
      for (const e of legacy.expenses) {
        await api.expenses.create({ label: e.label, category: e.category, amount: e.amount, date: e.date });
      }
      forget(false);
      setLegacy(null);
      reload();
    } catch (err) {
      // Stop on the first failure; the user can retry (already-imported items may be duplicated)
      setError(errorMessage(err));
    } finally {
      setImporting(false);
    }
  };

  const handleDismiss = () => {
    forget(true);
    setLegacy(null);
  };

  return (
    <div className="bg-tang-yellow/70 border-b-2 border-ink text-ink">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:px-12 text-[14px]">
        <p>
          <span className="font-semibold">Found data saved in this browser:</span> {legacy.trades.length} trades,{' '}
          {legacy.expenses.length} expenses. Import them into your account?
          {error && <span className="block text-loss font-semibold">{error}</span>}
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleImport}
            disabled={importing}
            className="bg-white border-2 border-ink rounded-full px-3 py-1 text-[13px] font-semibold shadow-[2px_2px_0_0_var(--color-ink)]
                       disabled:opacity-60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {importing ? 'Importing…' : 'Import'}
          </button>
          <button
            onClick={handleDismiss}
            disabled={importing}
            className="border-2 border-transparent rounded-full px-3 py-1 text-[13px] font-semibold text-ink/70 hover:text-ink"
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}

export default LegacyImport;
