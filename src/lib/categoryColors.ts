import { DEFAULT_EXPENSE_CATEGORIES } from '../types';

// Dot colors for expense categories, picked by position so each category keeps its color
const PALETTE = ['bg-navy', 'bg-sky-500', 'bg-amber-500', 'bg-emerald-600', 'bg-violet-500', 'bg-rose-500', 'bg-teal-500', 'bg-slate-400'];

// Default categories first, then any budget names the user added
export function allCategories(budgetNames: string[]): string[] {
  const extra = budgetNames.filter(
    (name) => !DEFAULT_EXPENSE_CATEGORIES.some((c) => c.toLowerCase() === name.toLowerCase()),
  );
  return [...DEFAULT_EXPENSE_CATEGORIES, ...extra];
}

export function categoryColor(category: string, categories: string[]): string {
  const index = categories.findIndex((c) => c.toLowerCase() === category.toLowerCase());
  return PALETTE[(index < 0 ? categories.length : index) % PALETTE.length];
}
