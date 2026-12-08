import axios from 'axios';
import type { BudgetCategory, Expense, Trade, TradeJournal, User } from '../types';

// The login session is a cookie, so the API must be on the same origin as the page:
// Vite proxies /api in development; in production the host rewrites /api to the API.
const client = axios.create({ baseURL: '/api' });

// Run `handler` whenever a data request is rejected as not logged in (e.g. session expired)
export function onUnauthorized(handler: () => void): () => void {
  const id = client.interceptors.response.use(undefined, (err) => {
    if (axios.isAxiosError(err) && err.response?.status === 401 && !err.config?.url?.startsWith('/auth/')) {
      handler();
    }
    return Promise.reject(err);
  });
  return () => client.interceptors.response.eject(id);
}

export const api = {
  auth: {
    me: () => client.get<User>('/auth/me').then((r) => r.data),
    login: (email: string, password: string) =>
      client.post<User>('/auth/login', { email, password }).then((r) => r.data),
    register: (email: string, password: string) =>
      client.post<User>('/auth/register', { email, password }).then((r) => r.data),
    logout: () => client.post('/auth/logout').then(() => undefined),
  },
  trades: {
    list: () => client.get<Trade[]>('/trades').then((r) => r.data),
    create: (trade: Omit<Trade, 'id'>) => client.post<Trade>('/trades', trade).then((r) => r.data),
    updateJournal: (id: number, journal: TradeJournal) =>
      client.patch<Trade>(`/trades/${id}`, journal).then((r) => r.data),
    remove: (id: number) => client.delete(`/trades/${id}`).then(() => undefined),
  },
  expenses: {
    list: () => client.get<Expense[]>('/expenses').then((r) => r.data),
    create: (expense: Omit<Expense, 'id'>) => client.post<Expense>('/expenses', expense).then((r) => r.data),
    remove: (id: number) => client.delete(`/expenses/${id}`).then(() => undefined),
  },
  budgets: {
    list: () => client.get<BudgetCategory[]>('/budgets').then((r) => r.data),
    create: (budget: Omit<BudgetCategory, 'id'>) =>
      client.post<BudgetCategory>('/budgets', budget).then((r) => r.data),
    updateLimit: (id: number, limit: number) =>
      client.patch<BudgetCategory>(`/budgets/${id}`, { limit }).then((r) => r.data),
    remove: (id: number) => client.delete(`/budgets/${id}`).then(() => undefined),
  },
};

// Message for the error banner
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Can't reach the server. Check your connection and that the API is running.";
    if (err.response.status === 401) return 'Please log in again.';
    if (err.response.status === 409) return 'That name already exists.';
    if (err.response.status === 429) return 'Too many attempts. Wait a moment and try again.';
    if (err.response.status === 400) return 'Some details are invalid. Please check and try again.';
    if (err.response.status === 404) return 'That item no longer exists. It may have been deleted.';
  }
  return 'Something went wrong. Please try again.';
}
