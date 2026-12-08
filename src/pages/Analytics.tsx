import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../store/useData';
import { EmptyState, Page, PageHeader, SectionTitle, StatStrip } from '../components/Page';
import { ChevronIcon } from '../components/icons';
import { formatDate, todayISO } from '../lib/date';
import { formatBaht, formatCompact, pnlColor } from '../lib/format';
import {
  WEEKDAYS,
  inMonth,
  monthKey,
  nextMonthKey,
  pnlBySetup,
  pnlBySymbol,
  pnlByWeekday,
  previousMonthKey,
  tradeStats,
  tradesByDate,
  weekdayIndex,
} from '../lib/stats';
import { card } from '../lib/ui';

function monthLabel(key: string): string {
  return new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// Cell colors: stronger for days at least half as big as the month's biggest day
function cellTone(pnl: number | undefined, biggest: number): string {
  if (pnl === undefined) return 'bg-white border-line';
  const strong = biggest > 0 && Math.abs(pnl) >= biggest / 2;
  if (pnl >= 0) return strong ? 'bg-green-200 border-green-200' : 'bg-green-50 border-green-100';
  return strong ? 'bg-red-200 border-red-200' : 'bg-red-50 border-red-100';
}

function Analytics() {
  const { trades } = useData();
  const today = todayISO();
  const currentMonth = monthKey(today);
  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(today);

  const monthTrades = inMonth(trades, month);
  const byDate = tradesByDate(monthTrades);
  const dayTotals = [...byDate.values()].map((d) => d.pnl);
  const monthTotal = dayTotals.reduce((s, v) => s + v, 0);
  const biggest = Math.max(0, ...dayTotals.map(Math.abs));

  const [year, monthNumber] = month.split('-').map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const leadingBlanks = weekdayIndex(`${month}-01`);
  const days = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);

  const selected = selectedDate && monthKey(selectedDate) === month ? selectedDate : null;
  const selectedDay = selected ? byDate.get(selected) : undefined;

  const goTo = (key: string) => {
    setMonth(key);
    setSelectedDate(key === currentMonth ? today : null);
  };

  const all = tradeStats(trades);
  const weekdays = pnlByWeekday(trades).filter((d) => d.count > 0);
  const weekdayMax = Math.max(1, ...weekdays.map((d) => Math.abs(d.pnl)));
  const setups = pnlBySetup(trades);
  const symbols = pnlBySymbol(trades).slice(0, 6);

  return (
    <Page>
      <PageHeader
        title="Analytics"
        subtitle="See which days you trade well, and which to sit out"
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(previousMonthKey(month))}
              aria-label="Previous month"
              className="w-10 h-10 grid place-items-center rounded-xl border border-line bg-white text-slate-600 hover:bg-slate-50"
            >
              <ChevronIcon left />
            </button>
            <p className="min-w-[150px] text-center text-[15px] font-semibold" aria-live="polite">
              {monthLabel(month)}
            </p>
            <button
              type="button"
              onClick={() => goTo(nextMonthKey(month))}
              disabled={month >= currentMonth}
              aria-label="Next month"
              className="w-10 h-10 grid place-items-center rounded-xl border border-line bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronIcon />
            </button>
          </div>
        }
      />

      <StatStrip
        stats={[
          { label: 'Month P&L', value: formatBaht(monthTotal, true), valueClass: dayTotals.length ? pnlColor(monthTotal) : '' },
          { label: 'Green days', value: dayTotals.length ? `${dayTotals.filter((v) => v >= 0).length} of ${dayTotals.length}` : '—' },
          { label: 'Best day', value: dayTotals.length ? formatBaht(Math.max(...dayTotals), true) : '—', valueClass: 'text-up' },
          { label: 'Worst day', value: dayTotals.length ? formatBaht(Math.min(...dayTotals), true) : '—', valueClass: 'text-down' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        {/* --- Calendar --- */}
        <section className={`${card} lg:col-span-2 p-3 sm:p-4`}>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 pb-2 text-center text-[11px] sm:text-[12px] text-slate-500" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {days.map((date) => {
              const day = byDate.get(date);
              const future = date > today;
              const isSelected = date === selected;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={future}
                  onClick={() => setSelectedDate(date)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDate(date)}: ${day ? `${formatBaht(day.pnl, true)}, ${day.trades.length} trades` : 'no trades'}`}
                  className={`h-14 sm:h-20 rounded-lg sm:rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between text-left transition-[filter]
                              ${future ? 'bg-slate-50 border-line-soft text-slate-300 cursor-default' : `${cellTone(day?.pnl, biggest)} hover:brightness-[0.97]`}
                              ${isSelected ? 'outline-2 outline-offset-1 outline-navy' : ''}
                              ${date === today ? 'font-semibold' : ''}`}
                >
                  <span className="text-[11px] sm:text-[12px]">{Number(date.slice(8))}</span>
                  {day && (
                    <>
                      <span className={`text-[11px] sm:text-[14px] font-semibold leading-none ${day.pnl >= 0 ? 'text-green-800' : 'text-red-700'}`}>
                        {formatCompact(day.pnl)}
                      </span>
                      <span className="hidden sm:block text-[11px] text-slate-500">
                        {day.trades.length} trade{day.trades.length > 1 ? 's' : ''}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[12px] text-slate-500" aria-hidden="true">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-200" />Big win</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-50 border border-green-100" />Small win</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-50 border border-red-100" />Small loss</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-200" />Big loss</span>
          </div>
        </section>

        <div className="flex flex-col gap-6">
          {/* --- Selected day --- */}
          <section className={`${card} p-5`} aria-live="polite">
            <SectionTitle
              title={selected ? formatDate(selected) : 'Pick a day'}
              action={
                selectedDay && (
                  <span className={`font-semibold ${pnlColor(selectedDay.pnl)}`}>{formatBaht(selectedDay.pnl, true)}</span>
                )
              }
            />
            {!selected ? (
              <p className="mt-2 text-[13px] text-slate-500">Tap a day in the calendar to see its trades.</p>
            ) : !selectedDay ? (
              <p className="mt-2 text-[13px] text-slate-500">No trades on this day.</p>
            ) : (
              <ul className="mt-2">
                {selectedDay.trades.map((t) => (
                  <li key={t.id} className="flex justify-between gap-3 border-t border-line-soft py-2.5 text-[14px]">
                    <span className="min-w-0 truncate">
                      <span className="font-medium">{t.symbol}</span>{' '}
                      <span className="text-[12px] text-slate-500">
                        {t.direction}
                        {t.setup ? ` · ${t.setup}` : ''}
                      </span>
                    </span>
                    <span className={`shrink-0 font-semibold ${pnlColor(t.pnl)}`}>{formatBaht(t.pnl, true)}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/trading-log" className="mt-2 inline-block text-[13px] font-medium text-navy hover:underline underline-offset-4">
              Open Trades →
            </Link>
          </section>

          {/* --- By weekday (all time) --- */}
          <section className={`${card} p-5`}>
            <SectionTitle title="By weekday" subtitle="All trades" />
            {weekdays.length === 0 ? (
              <p className="mt-3 text-[13px] text-slate-500">No trades yet.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {weekdays.map((d) => (
                  <li key={d.day} className="grid grid-cols-[36px_1fr_64px] items-center gap-2.5 text-[13px]">
                    <span className="text-slate-500">{d.day}</span>
                    <span className="h-2 rounded-full bg-line-soft">
                      <span
                        className={`block h-2 rounded-full ${d.pnl >= 0 ? 'bg-navy' : 'bg-down'}`}
                        style={{ width: `${Math.round((Math.abs(d.pnl) / weekdayMax) * 100)}%` }}
                      />
                    </span>
                    <span className={`text-right font-semibold ${pnlColor(d.pnl)}`}>{formatCompact(d.pnl)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* --- By setup --- */}
        <section className={`${card} p-5`}>
          <SectionTitle title="By setup" subtitle="Tag trades with a setup on the Trades page" />
          {setups.length === 0 ? (
            <EmptyState title="No setups tagged yet" hint="Add a setup when you log a trade to compare strategies." />
          ) : (
            <table className="mt-3 w-full text-[14px]">
              <thead>
                <tr className="text-[12px] text-slate-500">
                  <th scope="col" className="py-2 text-left font-medium">Setup</th>
                  <th scope="col" className="py-2 text-right font-medium">Trades</th>
                  <th scope="col" className="py-2 text-right font-medium">Win rate</th>
                  <th scope="col" className="py-2 text-right font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {setups.map((s) => (
                  <tr key={s.setup} className="border-t border-line-soft">
                    <td className="py-2.5 font-medium">{s.setup}</td>
                    <td className="py-2.5 text-right text-slate-500">{s.count}</td>
                    <td className="py-2.5 text-right text-slate-500">{s.winRate}%</td>
                    <td className={`py-2.5 text-right font-semibold ${pnlColor(s.pnl)}`}>{formatBaht(s.pnl, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* --- By symbol --- */}
        <section className={`${card} p-5`}>
          <SectionTitle title="By symbol" subtitle="Top 6, all trades" />
          {symbols.length === 0 ? (
            <EmptyState title="No trades yet" />
          ) : (
            <ul className="mt-3">
              {symbols.map((s) => (
                <li key={s.symbol} className="flex justify-between border-t border-line-soft py-2.5 text-[14px]">
                  <span className="font-medium">{s.symbol}</span>
                  <span className={`font-semibold ${pnlColor(s.pnl)}`}>{formatBaht(s.pnl, true)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-label="All-time stats" className="flex flex-col gap-3">
        <h2 className="text-[15px] font-semibold">All time</h2>
        <StatStrip
          stats={[
            { label: 'Best trade', value: formatBaht(all.best, true), valueClass: 'text-up' },
            { label: 'Worst trade', value: formatBaht(all.worst, true), valueClass: all.worst < 0 ? 'text-down' : '' },
            { label: 'Avg win / loss', value: formatBaht(all.avgWin, true), hint: `Avg loss ${formatBaht(all.avgLoss)}` },
            { label: 'Max drawdown', value: formatBaht(-all.maxDrawdown), valueClass: all.maxDrawdown > 0 ? 'text-down' : '' },
          ]}
        />
      </section>
    </Page>
  );
}

export default Analytics;
