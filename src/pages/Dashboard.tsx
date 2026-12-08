import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../auth/useAuth';
import { useData } from '../store/useData';
import { EmptyState, Page, PageHeader, SectionTitle, StatStrip } from '../components/Page';
import { AlertIcon, PlusIcon } from '../components/icons';
import { daysAgoISO, formatDate, todayISO } from '../lib/date';
import { formatBaht, pnlColor } from '../lib/format';
import { buildInsights, type Insight } from '../lib/insights';
import {
  budgetsWithSpent,
  cumulativePnlByDate,
  inMonth,
  monthKey,
  onOrAfter,
  percentUsed,
  previousMonthKey,
  tradeStats,
} from '../lib/stats';
import { buttonPrimary, buttonSecondary, card } from '../lib/ui';

// Recharts draws SVG, so it needs raw color values instead of Tailwind classes
const NAVY = '#102A4C';
const SLATE_500 = '#64748B';
const GRID = '#EEF2F6';

type Range = '1M' | '3M' | 'All';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function Dashboard() {
  const { user } = useAuth();
  const { trades, expenses, budgets } = useData();
  const [range, setRange] = useState<Range>('1M');

  const thisMonth = monthKey(todayISO());
  const lastMonth = previousMonthKey(thisMonth);
  const monthTrades = inMonth(trades, thisMonth);
  const monthExpenses = inMonth(expenses, thisMonth);

  const stats = tradeStats(monthTrades);
  const monthSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const net = stats.totalPnl - monthSpent;

  const lastNet =
    tradeStats(inMonth(trades, lastMonth)).totalPnl -
    inMonth(expenses, lastMonth).reduce((sum, e) => sum + e.amount, 0);
  const netChange = lastNet !== 0 ? Math.round(((net - lastNet) / Math.abs(lastNet)) * 100) : null;

  const budgetRows = budgetsWithSpent(budgets, expenses);
  const totalLimit = budgetRows.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetRows.reduce((sum, b) => sum + b.spent, 0);
  const budgetUsed = percentUsed(totalSpent, totalLimit);
  const fullBudgets = budgetRows.filter((b) => b.limit > 0 && b.spent >= b.limit);

  const chartTrades = range === '1M' ? monthTrades : range === '3M' ? onOrAfter(trades, daysAgoISO(90)) : trades;
  const chartData = cumulativePnlByDate(chartTrades).map((p) => ({ ...p, label: formatDate(p.date) }));
  const chartTotal = chartData.at(-1)?.pnl ?? 0;
  const sparkline = cumulativePnlByDate(monthTrades);

  const insights = buildInsights(trades, expenses, budgets);

  const recent = [
    ...trades.map((t) => ({
      id: `t-${t.id}`,
      isTrade: true,
      label: `${t.symbol} · ${t.direction}`,
      meta: 'Trade',
      amount: t.pnl,
      date: t.date,
    })),
    ...expenses.map((e) => ({
      id: `e-${e.id}`,
      isTrade: false,
      label: e.label,
      meta: e.category,
      amount: -e.amount,
      date: e.date,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const firstName = user?.name?.split(' ')[0];
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Page>
      <PageHeader
        eyebrow={today}
        title={firstName ? `${greeting()}, ${firstName}` : greeting()}
        actions={
          <>
            <Link to="/expenses" className={buttonSecondary}>
              Add expense
            </Link>
            <Link to="/trading-log" className={buttonPrimary}>
              <PlusIcon />
              Log trade
            </Link>
          </>
        }
      />

      {/* --- Net this month + budget ring --- */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3 rounded-2xl bg-navy text-white p-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[13px] text-white/70">Net this month</p>
            <p className="mt-1.5 text-[40px] sm:text-[44px] leading-none font-semibold tracking-tight">
              {formatBaht(net, true)}
            </p>
            {netChange !== null && (
              <p className="mt-3 inline-flex rounded-full bg-white/12 px-2.5 py-1 text-[12px]">
                {netChange >= 0 ? '↑' : '↓'} {Math.abs(netChange)}% vs last month
              </p>
            )}
            <div className="mt-5 flex gap-8">
              <div>
                <p className="text-[12px] text-white/70">Trading P&L</p>
                <p className="mt-0.5 text-[17px] font-semibold">{formatBaht(stats.totalPnl, true)}</p>
              </div>
              <div>
                <p className="text-[12px] text-white/70">Spent</p>
                <p className="mt-0.5 text-[17px] font-semibold">{formatBaht(-monthSpent)}</p>
              </div>
            </div>
          </div>
          {sparkline.length > 1 && (
            <div className="h-[100px] w-full sm:w-auto sm:flex-1 sm:max-w-[320px]" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkline} margin={{ top: 4, right: 0, left: 0, bottom: 4 }}>
                  <defs>
                    <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="pnl" stroke="#FFFFFF" strokeWidth={2} fill="url(#heroFill)" dot={false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className={`${card} lg:col-span-2 p-6 flex items-center gap-5`}>
          <BudgetRing percent={budgetUsed} />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold tracking-wide text-slate-500 uppercase">Monthly budget</p>
            {totalLimit > 0 ? (
              <>
                <p className="mt-1.5 text-[20px] font-semibold tracking-tight">
                  {formatBaht(Math.max(totalLimit - totalSpent, 0))} left
                </p>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {formatBaht(totalSpent)} of {formatBaht(totalLimit)} spent
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-[14px] text-slate-500">No budget limits set yet.</p>
            )}
            <Link to="/budget" className="mt-2 inline-block text-[13px] font-medium text-navy hover:underline underline-offset-4">
              Manage budgets →
            </Link>
          </div>
        </section>
      </div>

      <StatStrip
        stats={[
          { label: 'Win rate', value: `${stats.winRate}%`, hint: `${stats.winCount} W · ${stats.lossCount} L this month` },
          {
            label: 'Avg win',
            value: formatBaht(stats.avgWin, true),
            valueClass: 'text-up',
            hint: `Avg loss ${formatBaht(stats.avgLoss)}`,
          },
          { label: 'Profit factor', value: stats.profitFactor.toFixed(2), hint: 'Gross win ÷ gross loss' },
          {
            label: 'Max drawdown',
            value: formatBaht(-stats.maxDrawdown),
            valueClass: stats.maxDrawdown > 0 ? 'text-down' : '',
            hint: 'Largest dip this month',
          },
        ]}
      />

      {/* --- P&L chart + budgets --- */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2 p-5 sm:p-6 flex flex-col gap-4`}>
          <SectionTitle
            title="Cumulative P&L"
            subtitle={chartData.length ? `${formatBaht(chartTotal, true)} in this period` : undefined}
            action={
              <div role="group" aria-label="Chart range" className="flex gap-0.5 rounded-lg bg-line-soft p-[3px]">
                {(['1M', '3M', 'All'] as Range[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    aria-pressed={range === r}
                    className={`h-7 px-2.5 rounded-md text-[12px] font-medium ${
                      range === r ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            }
          />
          <div className="h-[260px]">
            {chartData.length === 0 ? (
              <EmptyState title="No trades in this period" hint="Log a trade to see your equity curve." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pnlFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={NAVY} stopOpacity={0.16} />
                      <stop offset="100%" stopColor={NAVY} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={GRID} strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: SLATE_500, fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                  <YAxis
                    tick={{ fill: SLATE_500, fontSize: 11 }}
                    tickFormatter={(v: number) => (Math.abs(v) >= 1000 ? `฿${v / 1000}k` : `฿${v}`)}
                    tickLine={false}
                    axisLine={false}
                    width={52}
                  />
                  <Tooltip
                    cursor={{ stroke: '#CBD5E1', strokeDasharray: '3 3' }}
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <div className="rounded-lg border border-line bg-white px-3 py-2 shadow-md">
                          <p className="text-[12px] text-slate-500">{label}</p>
                          <p className="text-[14px] font-semibold">{formatBaht(Number(payload[0].value), true)}</p>
                        </div>
                      ) : null
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="pnl"
                    stroke={NAVY}
                    strokeWidth={2}
                    fill="url(#pnlFill)"
                    dot={false}
                    activeDot={{ r: 5, fill: NAVY, stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className={`${card} p-5 sm:p-6 flex flex-col gap-4`}>
          <SectionTitle
            title="Budget"
            action={
              <Link to="/budget" className="text-[13px] text-slate-500 hover:text-slate-900">
                See all
              </Link>
            }
          />
          {fullBudgets.length > 0 && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
              <AlertIcon className="w-3.5 h-3.5 shrink-0" />
              {fullBudgets.length === 1
                ? `${fullBudgets[0].name} reached its limit`
                : `${fullBudgets.length} categories reached their limit`}
            </p>
          )}
          {budgetRows.length === 0 ? (
            <EmptyState title="No budgets yet" hint="Set monthly limits on the Budget page." />
          ) : (
            <div className="flex flex-col gap-3.5">
              {budgetRows.map((b) => {
                const pct = Math.min(percentUsed(b.spent, b.limit), 100);
                const bar = pct >= 100 ? 'bg-down' : pct >= 80 ? 'bg-amber-500' : 'bg-navy';
                return (
                  <div key={b.id}>
                    <div className="mb-1.5 flex justify-between gap-2 text-[13px]">
                      <span className="font-medium truncate">{b.name}</span>
                      <span className={pct >= 100 ? 'text-red-700' : 'text-slate-500'}>
                        {formatBaht(b.spent)} / {formatBaht(b.limit)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-line-soft">
                      <div className={`h-1.5 rounded-full ${bar} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* --- Insights + recent activity --- */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} p-5 sm:p-6 flex flex-col gap-4`}>
          <SectionTitle title="Insights" />
          {insights.length === 0 ? (
            <p className="text-[13px] text-slate-500">
              Insights appear once you've logged a few trades and expenses this month.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {insights.map((insight) => (
                <InsightRow key={insight.title} insight={insight} />
              ))}
            </ul>
          )}
        </section>

        <section className={`${card} lg:col-span-2 overflow-hidden`}>
          <div className="px-5 sm:px-6 pt-5 pb-3">
            <SectionTitle
              title="Recent activity"
              action={
                <Link to="/trading-log" className="text-[13px] text-slate-500 hover:text-slate-900">
                  View all
                </Link>
              }
            />
          </div>
          {recent.length === 0 ? (
            <EmptyState title="Nothing logged yet" hint="Your latest trades and expenses show up here." />
          ) : (
            <ul>
              {recent.map((item) => (
                <li key={item.id} className="flex items-center gap-3 border-t border-line-soft px-5 sm:px-6 py-3">
                  <span
                    className={`w-9 h-9 shrink-0 grid place-items-center rounded-xl text-[14px] font-semibold ${
                      item.isTrade ? 'bg-navy-50 text-navy' : 'bg-slate-100 text-slate-600'
                    }`}
                    aria-hidden="true"
                  >
                    {item.isTrade ? (item.amount >= 0 ? '↗' : '↘') : '฿'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.label}</p>
                    <p className="text-[12px] text-slate-500">
                      {item.meta} · {formatDate(item.date)}
                    </p>
                  </div>
                  <span className={`shrink-0 font-semibold ${item.isTrade ? pnlColor(item.amount) : 'text-slate-900'}`}>
                    {formatBaht(item.amount, item.isTrade)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}

function BudgetRing({ percent }: { percent: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const shown = Math.min(percent, 100);
  const color = percent >= 100 ? '#DC2626' : percent >= 80 ? '#F59E0B' : NAVY;
  return (
    <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={`${percent}% of budget used`} className="shrink-0">
      <circle cx="52" cy="52" r={radius} fill="none" stroke="#EAF0F8" strokeWidth="10" />
      <circle
        cx="52"
        cy="52"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(shown / 100) * circumference} ${circumference}`}
        transform="rotate(-90 52 52)"
        className="transition-[stroke-dasharray] duration-700"
      />
      <text x="52" y="58" textAnchor="middle" fontSize="20" fontWeight="600" fill="#0F172A">
        {percent}%
      </text>
    </svg>
  );
}

const toneStyles: Record<Insight['tone'], { mark: string; className: string }> = {
  good: { mark: '↑', className: 'bg-green-50 text-up' },
  warn: { mark: '!', className: 'bg-amber-50 text-amber-700' },
  info: { mark: 'i', className: 'bg-navy-50 text-navy' },
};

function InsightRow({ insight }: { insight: Insight }) {
  const tone = toneStyles[insight.tone];
  return (
    <li className="flex gap-3">
      <span className={`w-8 h-8 shrink-0 grid place-items-center rounded-lg text-[14px] font-semibold ${tone.className}`} aria-hidden="true">
        {tone.mark}
      </span>
      <div>
        <p className="text-[13px] font-medium leading-snug">{insight.title}</p>
        <p className="mt-0.5 text-[12px] leading-snug text-slate-500">{insight.body}</p>
      </div>
    </li>
  );
}

export default Dashboard;
