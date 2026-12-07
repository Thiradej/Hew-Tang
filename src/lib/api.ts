import axios from 'axios';
import type { BudgetCategory, Expense, Trade } from '../types';

// In development Vite proxies /api to the local server (see vite.config.ts).
// For a deployed frontend, set VITE_API_URL to the API's origin, e.g. https://api.example.com
const client = axios.create({ baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api` });

export const api = {
  trades: {
    list: () => client.get<Trade[]>('/trades').then((r) => r.data),
    create: (trade: Omit<Trade, 'id'>) => client.post<Trade>('/trades', trade).then((r) => r.data),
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

// Thai message for the error banner
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองเช็กว่า API รันอยู่หรือเน็ตใช้ได้';
    if (err.response.status === 409) return 'มีชื่อนี้อยู่แล้ว';
    if (err.response.status === 400) return 'ข้อมูลไม่ถูกต้อง ลองเช็กอีกครั้ง';
    if (err.response.status === 404) return 'ไม่พบรายการนี้ อาจถูกลบไปแล้ว';
  }
  return 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
}
