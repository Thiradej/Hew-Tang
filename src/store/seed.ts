import { daysAgoISO } from '../lib/date';
import type { BudgetCategory, Expense, Trade } from '../types';

// Sample data shown on first visit, before anything is saved.
// Dates are relative to today so the dashboard always has something to show.

export const seedTrades: Trade[] = [
  { id: 1, symbol: 'XAUUSD', direction: 'Long', pnl: 1250, date: daysAgoISO(1) },
  { id: 2, symbol: 'BTCUSD', direction: 'Short', pnl: -420, date: daysAgoISO(2) },
  { id: 3, symbol: 'EURUSD', direction: 'Long', pnl: 310, date: daysAgoISO(4) },
  { id: 4, symbol: 'GBPJPY', direction: 'Short', pnl: 180, date: daysAgoISO(7) },
];

export const seedExpenses: Expense[] = [
  { id: 1, label: 'Lunch', category: 'Food', amount: 180, date: daysAgoISO(1) },
  { id: 2, label: 'BTS fare', category: 'Transport', amount: 90, date: daysAgoISO(3) },
  { id: 3, label: 'Index fund top-up', category: 'Investing', amount: 2000, date: daysAgoISO(5) },
  { id: 4, label: 'Coffee', category: 'Food', amount: 65, date: daysAgoISO(7) },
];

export const seedBudgets: BudgetCategory[] = [
  { id: 1, name: 'Food', limit: 5000, spent: 3200, color: 'bg-tang-yellow' },
  { id: 2, name: 'Transport', limit: 2000, spent: 1400, color: 'bg-sky' },
  { id: 3, name: 'Investing', limit: 4000, spent: 4000, color: 'bg-pig' },
];
