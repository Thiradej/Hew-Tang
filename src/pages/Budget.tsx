import { useState, type FormEvent } from 'react';
import { useData } from '../store/useData';
import { EmptyState, Page, PageHeader, StatStrip } from '../components/Page';
import { TrashIcon } from '../components/icons';
import { todayISO } from '../lib/date';
import { formatBaht } from '../lib/format';
import { budgetsWithSpent, percentUsed } from '../lib/stats';
import { buttonPrimary, card, input, label } from '../lib/ui';

function status(spent: number, limit: number, projected: number) {
  if (limit > 0 && spent >= limit) return { text: 'Over limit', className: 'bg-red-50 text-red-700', bar: 'bg-down' };
  if (percentUsed(spent, limit) >= 80) return { text: 'Almost full', className: 'bg-amber-50 text-amber-800', bar: 'bg-amber-500' };
  if (projected > limit) return { text: 'Spending fast', className: 'bg-amber-50 text-amber-800', bar: 'bg-navy' };
  return { text: 'On track', className: 'bg-green-50 text-green-800', bar: 'bg-navy' };
}

function Budget() {
  const { budgets: stored, expenses, addBudget, updateBudgetLimit, removeBudget } = useData();
  const budgets = budgetsWithSpent(stored, expenses);
  const [form, setForm] = useState({ name: '', limit: '' });

  const today = todayISO();
  const dayOfMonth = Number(today.slice(8, 10));
  const daysInMonth = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
  const daysLeft = daysInMonth - dayOfMonth;

  const totalLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalLeft = totalLimit - totalSpent;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.limit) return;
    const saved = await addBudget({ name: form.name.trim(), limit: Number(form.limit), color: 'auto' });
    if (saved) setForm({ name: '', limit: '' });
  };

  return (
    <Page>
      <PageHeader title="Budget" subtitle="Set a monthly limit per category and see how much is used" />

      <StatStrip
        stats={[
          { label: 'Total budget', value: formatBaht(totalLimit), hint: 'Per month' },
          { label: 'Spent', value: formatBaht(totalSpent), hint: `${percentUsed(totalSpent, totalLimit)}% of budget` },
          { label: 'Left to spend', value: formatBaht(totalLeft), valueClass: totalLeft < 0 ? 'text-down' : '' },
          {
            label: 'Days left',
            value: String(daysLeft),
            hint: daysLeft > 0 && totalLeft > 0 ? `${formatBaht(totalLeft / daysLeft)} a day` : undefined,
          },
        ]}
      />

      <form onSubmit={handleAdd} aria-label="Add a budget category" className={`${card} p-4 flex flex-wrap items-end gap-3`}>
        <div className="flex-[2_1_180px]">
          <label htmlFor="budget-name" className={label}>Category name</label>
          <input
            id="budget-name"
            type="text"
            placeholder="e.g. Entertainment"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={input}
          />
        </div>
        <div className="flex-[1_1_160px]">
          <label htmlFor="budget-limit" className={label}>Monthly limit (฿)</label>
          <input
            id="budget-limit"
            type="number"
            inputMode="decimal"
            min="0"
            placeholder="e.g. 1500"
            value={form.limit}
            onChange={(e) => setForm({ ...form, limit: e.target.value })}
            className={input}
          />
        </div>
        <button type="submit" className={`${buttonPrimary} flex-[0_0_auto]`}>
          Add category
        </button>
      </form>

      {budgets.length === 0 ? (
        <section className={card}>
          <EmptyState title="No budget categories yet" hint="Add your first one above. Expenses in a category with the same name count toward it." />
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((b) => {
            const pct = Math.min(percentUsed(b.spent, b.limit), 100);
            const projected = (b.spent / dayOfMonth) * daysInMonth;
            const s = status(b.spent, b.limit, projected);
            return (
              <section key={b.id} className={`${card} p-5 flex flex-col gap-3`} aria-label={`${b.name} budget`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="text-[15px] font-semibold truncate">{b.name}</h2>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.className}`}>{s.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBudget(b.id)}
                    aria-label={`Delete category ${b.name}`}
                    className="w-8 h-8 shrink-0 grid place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <TrashIcon />
                  </button>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-[13px]">
                    <span>
                      <span className="text-[18px] font-semibold">{formatBaht(b.spent)}</span>
                      <span className="text-slate-500"> spent</span>
                    </span>
                    <span className="text-slate-500">
                      {b.spent <= b.limit ? `${formatBaht(b.limit - b.spent)} left` : `${formatBaht(b.spent - b.limit)} over`}
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-line-soft">
                    <div className={`h-2 rounded-full ${s.bar} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 text-[13px] text-slate-500">
                  <span>{b.spent > 0 ? `On pace for ${formatBaht(projected)}` : 'Nothing spent yet'}</span>
                  <label className="flex items-center gap-2">
                    Limit
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      value={b.limit}
                      onChange={(e) => updateBudgetLimit(b.id, Number(e.target.value))}
                      className={`${input} h-8 w-28 text-[13px]`}
                    />
                  </label>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </Page>
  );
}

export default Budget;
