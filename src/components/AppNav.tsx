import type { ComponentType } from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logo-navy.png';
import { useAuth } from '../auth/useAuth';
import { useData } from '../store/useData';
import { budgetsWithSpent } from '../lib/stats';
import { CalendarIcon, CardIcon, DashboardIcon, LogOutIcon, PieIcon, TrendIcon } from './icons';

const links: { to: string; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/trading-log', label: 'Trades', icon: TrendIcon },
  { to: '/analytics', label: 'Analytics', icon: CalendarIcon },
  { to: '/expenses', label: 'Expenses', icon: CardIcon },
  { to: '/budget', label: 'Budget', icon: PieIcon },
];

// How many budgets are at or past their limit this month
function useFullBudgetCount() {
  const { budgets, expenses } = useData();
  return budgetsWithSpent(budgets, expenses).filter((b) => b.limit > 0 && b.spent >= b.limit).length;
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
      <img src={logo} alt="" className="w-8 h-8 rounded-[9px] object-cover" />
      <span className="text-[15px] font-semibold tracking-tight">Chop Tang</span>
    </Link>
  );
}

// Desktop: fixed-width column on the left
export function Sidebar() {
  const { user, logout } = useAuth();
  const fullBudgets = useFullBudgetCount();

  return (
    <aside className="hidden lg:flex sticky top-0 h-screen w-60 shrink-0 flex-col gap-6 border-r border-line bg-white px-3.5 py-5">
      <Brand />
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] transition-colors ${
                isActive ? 'bg-navy-50 text-navy font-semibold' : 'text-slate-600 hover:bg-line-soft hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span className="flex-1">{label}</span>
            {to === '/budget' && fullBudgets > 0 && (
              <span
                className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold grid place-items-center"
                aria-label={`${fullBudgets} budget${fullBudgets > 1 ? 's' : ''} at the limit`}
              >
                {fullBudgets}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 border-t border-line px-2 pt-3">
        <span className="w-8 h-8 shrink-0 rounded-full bg-navy text-white grid place-items-center text-[13px] font-semibold">
          {(user?.name ?? user?.email ?? '?').slice(0, 1).toUpperCase()}
        </span>
        <p className="flex-1 min-w-0 truncate text-[13px] text-slate-600" title={user?.email}>
          {user?.name ?? user?.email}
        </p>
        <button
          type="button"
          onClick={logout}
          aria-label="Log out"
          title="Log out"
          className="w-8 h-8 shrink-0 grid place-items-center rounded-lg text-slate-500 hover:bg-line-soft hover:text-slate-900"
        >
          <LogOutIcon />
        </button>
      </div>
    </aside>
  );
}

// Phone and tablet: slim bar on top with the logo and log out
export function MobileTopBar() {
  const { logout } = useAuth();
  return (
    <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white/95 backdrop-blur px-3 py-2">
      <Brand />
      <button
        type="button"
        onClick={logout}
        className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-line-soft"
      >
        <LogOutIcon />
        Log out
      </button>
    </header>
  );
}

// Phone and tablet: tab bar pinned to the bottom of the screen
export function BottomTabs() {
  const fullBudgets = useFullBudgetCount();
  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 backdrop-blur
                 pb-[max(env(safe-area-inset-bottom),8px)] pt-2"
    >
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 text-[11px] ${isActive ? 'text-navy font-semibold' : 'text-slate-500'}`
          }
        >
          <Icon className="w-5 h-5" />
          {label}
          {to === '/budget' && fullBudgets > 0 && (
            <span className="absolute top-0 left-[calc(50%+6px)] w-2 h-2 rounded-full bg-down" aria-hidden="true" />
          )}
        </NavLink>
      ))}
    </nav>
  );
}
