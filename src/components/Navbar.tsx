import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import { useAuth } from '../auth/useAuth';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/trading-log', label: 'Trades' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/budget', label: 'Budget' },
];

function linkClass({ isActive }: { isActive: boolean }) {
  return `block rounded-full border-2 px-4 py-1.5 text-[14px] font-semibold transition-all ${
    isActive
      ? 'bg-tang-yellow border-ink shadow-[2px_2px_0_0_var(--color-ink)]'
      : 'border-transparent text-ink/70 hover:text-ink hover:bg-white hover:border-ink'
  }`;
}

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const logoutButton = (
    <button
      type="button"
      onClick={logout}
      title={user?.email}
      className="block w-full lg:w-auto text-left rounded-full border-2 border-ink bg-white px-4 py-1.5 text-[14px] font-semibold
                 shadow-[2px_2px_0_0_var(--color-ink)] transition-all hover:bg-pig
                 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
    >
      Log out
    </button>
  );

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur border-b-[3px] border-ink text-ink">
      <nav className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-4 py-3 sm:px-6 md:px-12">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
          <span className="w-10 h-10 rounded-full overflow-hidden border-2 border-ink bg-cream shadow-[2px_2px_0_0_var(--color-ink)]">
            <img src={logo} alt="" className="w-full h-full object-cover scale-[1.28]" />
          </span>
          <span className="font-display text-[20px] font-semibold">Chop Tang</span>
        </Link>

        {/* --- Desktop links --- */}
        <ul className="hidden lg:flex items-center gap-1">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
          <li className="ml-3">{logoutButton}</li>
        </ul>

        {/* --- Mobile menu button --- */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="lg:hidden grid place-items-center w-10 h-10 bg-white border-2 border-ink rounded-xl shadow-[2px_2px_0_0_var(--color-ink)]
                     active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {/* --- Mobile links --- */}
      {open && (
        <ul id="mobile-menu" className="lg:hidden flex flex-col gap-1 px-4 pb-4 sm:px-6">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end className={linkClass} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            </li>
          ))}
          <li className="mt-2 pt-3 border-t-2 border-dashed border-ink/20">
            <p className="px-4 pb-2 text-[13px] text-ink/60 truncate">{user?.email}</p>
            {logoutButton}
          </li>
        </ul>
      )}
    </header>
  );
}

export default Navbar;
