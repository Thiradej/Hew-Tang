import { useState, type FormEvent } from 'react';
import { useData } from '../store/useData';
import { EmptyState, Page, PageHeader, StatStrip } from '../components/Page';
import { DownloadIcon, TrashIcon } from '../components/icons';
import { allCategories, categoryColor } from '../lib/categoryColors';
import { downloadCsv } from '../lib/csv';
import { byDateDesc, formatDate, todayISO } from '../lib/date';
import { formatBaht } from '../lib/format';
import { inMonth, monthKey, previousMonthKey } from '../lib/stats';
import { buttonPrimary, buttonSecondary, card, chip, input, label } from '../lib/ui';

function Expenses() {
  const { expenses, budgets, addExpense, removeExpense } = useData();
  const categories = allCategories(budgets.map((b) => b.name));

  const [form, setForm] = useState({ label: '', category: categories[0], amount: '', date: todayISO() });
  const [filter, setFilter] = useState('All');

  const today = todayISO();
  const thisMonth = monthKey(today);
  const monthExpenses = inMonth(expenses, thisMonth);
  const spentThisMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const spentLastMonth = inMonth(expenses, previousMonthKey(thisMonth)).reduce((sum, e) => sum + e.amount, 0);
  const dailyAverage = spentThisMonth / Number(today.slice(8, 10));

  const totalsThisMonth = monthExpenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  const [topCategory, topAmount] = Object.entries(totalsThisMonth).sort((a, b) => b[1] - a[1])[0] ?? [];

  const visible = (filter === 'All' ? expenses : expenses.filter((e) => e.category === filter)).slice().sort(byDateDesc);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.label || !form.amount || !form.date) return;
    const saved = await addExpense({
      label: form.label.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
    });
    // Keep category and date: expenses often come in batches
    if (saved) setForm({ ...form, label: '', amount: '' });
  };

  const exportCsv = () =>
    downloadCsv(
      `chop-tang-expenses-${today}.csv`,
      ['Date', 'Item', 'Category', 'Amount'],
      visible.map((e) => [e.date, e.label, e.category, e.amount]),
    );

  return (
    <Page>
      <PageHeader
        title="Expenses"
        subtitle="Log every expense, grouped by category"
        actions={
          <button type="button" onClick={exportCsv} disabled={visible.length === 0} className={buttonSecondary}>
            <DownloadIcon />
            Export CSV
          </button>
        }
      />

      <StatStrip
        stats={[
          { label: 'Spent this month', value: formatBaht(spentThisMonth) },
          {
            label: 'Last month',
            value: formatBaht(spentLastMonth),
            hint:
              spentLastMonth > 0
                ? `${spentThisMonth >= spentLastMonth ? '↑' : '↓'} ${Math.abs(Math.round((spentThisMonth / spentLastMonth - 1) * 100))}% so far`
                : undefined,
          },
          { label: 'Top category', value: topCategory ?? '—', hint: topAmount ? formatBaht(topAmount) : undefined },
          { label: 'Daily average', value: formatBaht(dailyAverage), hint: 'This month' },
        ]}
      />

      <form onSubmit={handleSubmit} aria-label="Add an expense" className={`${card} p-4 flex flex-wrap items-end gap-3`}>
        <div className="flex-[2_1_180px]">
          <label htmlFor="item" className={label}>Item</label>
          <input
            id="item"
            type="text"
            placeholder="e.g. Lunch"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className={input}
          />
        </div>
        <div className="flex-[1_1_140px]">
          <label htmlFor="category" className={label}>Category</label>
          <select id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={input}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-[1_1_120px]">
          <label htmlFor="amount" className={label}>Amount (฿)</label>
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="e.g. 150"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className={input}
          />
        </div>
        <div className="flex-[1_1_140px]">
          <label htmlFor="expense-date" className={label}>Date</label>
          <input id="expense-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
        </div>
        <button type="submit" className={`${buttonPrimary} flex-[0_0_auto]`}>
          Add expense
        </button>
      </form>

      <section className={`${card} overflow-hidden`}>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5 p-4">
          {['All', ...categories].map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className={chip(filter === c)}>
              {c}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title={expenses.length === 0 ? 'No expenses yet' : 'No expenses in this category'}
            hint={expenses.length === 0 ? 'Add your first expense above.' : undefined}
          />
        ) : (
          <ul>
            {visible.map((e) => (
              <li key={e.id} className="group flex items-center gap-3 border-t border-line-soft px-4 py-3 hover:bg-slate-50">
                <span className={`w-2.5 h-2.5 shrink-0 rounded-full ${categoryColor(e.category, categories)}`} aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{e.label}</p>
                  <p className="text-[12px] text-slate-500">
                    {e.category} · {formatDate(e.date)}
                  </p>
                </div>
                <span className="shrink-0 font-semibold">{formatBaht(-e.amount)}</span>
                <button
                  type="button"
                  onClick={() => removeExpense(e.id)}
                  aria-label={`Delete ${e.label}`}
                  className="w-8 h-8 shrink-0 grid place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700
                             sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}

export default Expenses;
