import { useState, type FormEvent } from 'react';
import { useData } from '../store/useData';
import { EmptyState, Page, PageHeader, StatStrip } from '../components/Page';
import { CloseIcon, DownloadIcon, SearchIcon, TrashIcon } from '../components/icons';
import { byDateDesc, formatDate, todayISO } from '../lib/date';
import { downloadCsv } from '../lib/csv';
import { formatBaht, pnlColor } from '../lib/format';
import { tradeStats } from '../lib/stats';
import { buttonDanger, buttonPrimary, buttonSecondary, card, chip, input, label } from '../lib/ui';
import type { Direction, Trade } from '../types';

const emptyForm = { symbol: '', direction: 'Long' as Direction, pnl: '', date: todayISO(), setup: '' };

function TradingLog() {
  const { trades, addTrade } = useData();
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const stats = tradeStats(trades);
  const setups = [...new Set(trades.map((t) => t.setup).filter((s): s is string => !!s))].sort();
  const filters = ['All', 'Long', 'Short', ...setups];

  const visible = trades
    .filter((t) => filter === 'All' || t.direction === filter || t.setup === filter)
    .filter((t) => t.symbol.includes(query.trim().toUpperCase()))
    .sort(byDateDesc);
  const selected = trades.find((t) => t.id === selectedId) ?? null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.symbol || !form.pnl || !form.date) return;
    const saved = await addTrade({
      symbol: form.symbol.toUpperCase(),
      direction: form.direction,
      pnl: Number(form.pnl),
      date: form.date,
      setup: form.setup.trim() || null,
    });
    // Keep date and setup: several trades are often logged for the same day and strategy
    if (saved) setForm({ ...emptyForm, date: form.date, setup: form.setup });
  };

  const exportCsv = () =>
    downloadCsv(
      `chop-tang-trades-${todayISO()}.csv`,
      ['Date', 'Symbol', 'Direction', 'Setup', 'P&L', 'Note'],
      visible.map((t) => [t.date, t.symbol, t.direction, t.setup, t.pnl, t.note]),
    );

  return (
    <Page>
      <PageHeader
        title="Trades"
        subtitle="Every trade you open and close, with the totals in one place"
        actions={
          <button type="button" onClick={exportCsv} disabled={visible.length === 0} className={buttonSecondary}>
            <DownloadIcon />
            Export CSV
          </button>
        }
      />

      <StatStrip
        stats={[
          { label: 'Total P&L', value: formatBaht(stats.totalPnl, true), valueClass: pnlColor(stats.totalPnl) },
          { label: 'Win rate', value: `${stats.winRate}%`, hint: `${stats.winCount} W · ${stats.lossCount} L` },
          { label: 'Profit factor', value: stats.profitFactor.toFixed(2) },
          { label: 'Trades', value: String(stats.count) },
        ]}
      />

      {/* --- Quick add: one row on desktop --- */}
      <form onSubmit={handleSubmit} aria-label="Add a trade" className={`${card} p-4 flex flex-wrap items-end gap-3`}>
        <div className="flex-[2_1_140px]">
          <label htmlFor="symbol" className={label}>Symbol</label>
          <input
            id="symbol"
            type="text"
            placeholder="e.g. XAUUSD"
            value={form.symbol}
            onChange={(e) => setForm({ ...form, symbol: e.target.value })}
            className={`${input} uppercase placeholder:normal-case`}
          />
        </div>
        <div className="flex-[1_1_140px]">
          <span id="direction-label" className={label}>Direction</span>
          <div role="group" aria-labelledby="direction-label" className="flex h-10 gap-0.5 rounded-xl bg-line-soft p-[3px]">
            {(['Long', 'Short'] as Direction[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setForm({ ...form, direction: d })}
                aria-pressed={form.direction === d}
                className={`flex-1 rounded-lg text-[13px] font-medium ${
                  form.direction === d ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-[1_1_120px]">
          <label htmlFor="pnl" className={label}>P&L (฿)</label>
          <input
            id="pnl"
            type="number"
            inputMode="decimal"
            step="any"
            placeholder="500 or -300"
            value={form.pnl}
            onChange={(e) => setForm({ ...form, pnl: e.target.value })}
            className={input}
          />
        </div>
        <div className="flex-[1_1_140px]">
          <label htmlFor="date" className={label}>Date</label>
          <input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
        </div>
        <div className="flex-[1_1_140px]">
          <label htmlFor="setup" className={label}>Setup (optional)</label>
          <input
            id="setup"
            type="text"
            list="setup-options"
            placeholder="e.g. Breakout"
            value={form.setup}
            onChange={(e) => setForm({ ...form, setup: e.target.value })}
            className={input}
          />
          <datalist id="setup-options">
            {setups.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <button type="submit" className={`${buttonPrimary} flex-[0_0_auto]`}>
          Add trade
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        {/* --- Trade table --- */}
        <section className={`${card} lg:col-span-2 overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div role="group" aria-label="Filter trades" className="flex flex-wrap gap-1.5">
              {filters.map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={chip(filter === f)}>
                  {f}
                </button>
              ))}
            </div>
            <label className="flex h-9 w-full sm:w-52 items-center gap-2 rounded-xl border border-line px-3 text-slate-400 focus-within:outline-2 focus-within:outline-navy">
              <SearchIcon />
              <input
                type="search"
                aria-label="Search symbol"
                placeholder="Search symbol"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[13px] text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title={trades.length === 0 ? 'No trades yet' : 'No trades match'}
              hint={trades.length === 0 ? 'Add your first trade above.' : 'Try another filter or search.'}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[14px]">
                <thead>
                  <tr className="border-y border-line bg-slate-50/60 text-[12px] text-slate-500">
                    <th scope="col" className="px-4 py-2 font-medium">Symbol</th>
                    <th scope="col" className="px-4 py-2 font-medium">Side</th>
                    <th scope="col" className="px-4 py-2 font-medium">Setup</th>
                    <th scope="col" className="px-4 py-2 font-medium">Date</th>
                    <th scope="col" className="px-4 py-2 font-medium text-right">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((t) => {
                    const active = t.id === selectedId;
                    return (
                      <tr
                        key={t.id}
                        className={`border-b border-line-soft ${active ? 'bg-navy-50 shadow-[inset_3px_0_0_var(--color-navy)]' : 'hover:bg-slate-50'}`}
                      >
                        <td className="px-4 py-0">
                          {/* The symbol is the row's button: opens the journal panel */}
                          <button
                            type="button"
                            onClick={() => setSelectedId(active ? null : t.id)}
                            aria-expanded={active}
                            className="h-12 w-full text-left font-semibold hover:text-navy focus-visible:outline-2 focus-visible:outline-navy"
                          >
                            {t.symbol}
                            {t.note && <span className="ml-1.5 align-middle text-[11px] font-normal text-slate-400" title="Has a note">●</span>}
                          </button>
                        </td>
                        <td className={`px-4 text-[13px] ${t.direction === 'Long' ? 'text-navy' : 'text-orange-800'}`}>{t.direction}</td>
                        <td className="px-4">
                          {t.setup ? (
                            <span className="rounded-md bg-line-soft px-2 py-0.5 text-[12px] text-slate-700">{t.setup}</span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-4 text-slate-500">{formatDate(t.date)}</td>
                        <td className={`px-4 text-right font-semibold ${pnlColor(t.pnl)}`}>{formatBaht(t.pnl, true)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* --- Journal panel: side column on desktop, bottom sheet on phones --- */}
        {selected ? (
          <JournalPanel key={selected.id} trade={selected} setups={setups} onClose={() => setSelectedId(null)} />
        ) : (
          <aside className={`${card} hidden lg:block p-6 text-center`}>
            <p className="text-[14px] font-medium text-slate-700">Select a trade</p>
            <p className="mt-1 text-[13px] text-slate-500">Click a symbol to add a setup tag and notes.</p>
          </aside>
        )}
      </div>
    </Page>
  );
}

function JournalPanel({ trade, setups, onClose }: { trade: Trade; setups: string[]; onClose: () => void }) {
  const { updateTradeJournal, removeTrade } = useData();
  const [setup, setSetup] = useState(trade.setup ?? '');
  const [note, setNote] = useState(trade.note ?? '');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const changed = setup.trim() !== (trade.setup ?? '') || note.trim() !== (trade.note ?? '');

  const save = async () => {
    setSaving(true);
    await updateTradeJournal(trade.id, { setup: setup.trim() || null, note: note.trim() || null });
    setSaving(false);
  };

  const remove = async () => {
    if (await removeTrade(trade.id)) onClose();
  };

  return (
    <>
      {/* Dim the page behind the sheet on phones */}
      <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/30" onClick={onClose} aria-hidden="true" />
      <aside
        aria-label={`${trade.symbol} details`}
        className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-line bg-white p-5
                   pb-[max(env(safe-area-inset-bottom),20px)] shadow-2xl
                   lg:static lg:z-auto lg:max-h-none lg:rounded-2xl lg:p-6 lg:shadow-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] text-slate-500">
              {formatDate(trade.date)} · {trade.direction}
            </p>
            <p className="mt-0.5 text-[20px] font-semibold tracking-tight">{trade.symbol}</p>
          </div>
          <div className="flex items-start gap-2">
            <span className={`text-[20px] font-semibold ${pnlColor(trade.pnl)}`}>{formatBaht(trade.pnl, true)}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="w-8 h-8 grid place-items-center rounded-lg text-slate-500 hover:bg-line-soft"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <div>
            <label htmlFor="journal-setup" className={label}>Setup</label>
            <input
              id="journal-setup"
              type="text"
              list="journal-setup-options"
              placeholder="e.g. Breakout, Reversal"
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              className={input}
            />
            <datalist id="journal-setup-options">
              {setups.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="journal-note" className={label}>Note</label>
            <textarea
              id="journal-note"
              rows={5}
              placeholder="Why did you take it? What would you do differently?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={`${input} h-auto py-2.5 leading-relaxed resize-y`}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={!changed || saving} className={`${buttonPrimary} flex-1`}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            {confirmDelete ? (
              <button type="button" onClick={remove} className={`${buttonDanger} flex-1`}>
                Confirm delete
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className={`${buttonDanger} flex-1`} aria-label={`Delete ${trade.symbol} trade`}>
                <TrashIcon />
                Delete
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default TradingLog;
