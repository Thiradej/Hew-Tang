import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import logo from '../assets/logo-navy.png'
import { useAuth } from '../auth/useAuth'
import { errorMessage } from '../lib/api'

const fieldClass =
    'w-full h-12 rounded-xl border border-line bg-white pl-11 pr-4 text-[15px] text-slate-900 placeholder:text-slate-400 ' +
    'transition-shadow focus:outline-none focus:border-navy focus:ring-4 focus:ring-navy-50'

const highlights = [
    { title: 'Trading P&L', body: 'Every trade, win rate and drawdown in one view' },
    { title: 'Expenses', body: 'Daily spending, grouped by category' },
    { title: 'Budgets', body: 'Monthly limits with alerts before you overspend' },
]

function authErrorMessage(err: unknown, isRegister: boolean) {
    if (axios.isAxiosError(err)) {
        const status = err.response?.status
        if (status === 401) return 'Incorrect email or password.'
        if (status === 409 && isRegister) return 'An account with this email already exists. Try logging in.'
        if (status === 403) return 'Sign-ups are closed right now.'
    }
    return errorMessage(err)
}

// Serves both /login and /register
export default function Login() {
    const { status, login, register } = useAuth()
    const location = useLocation()
    const isRegister = location.pathname === '/register'
    // Page the user was sent away from, so we can return there after login
    const from = (location.state as { from?: string } | null)?.from ?? '/'

    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)

    if (status === 'signedIn') return <Navigate to={from} replace />

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)
        try {
            await (isRegister ? register : login)(email, password)
        } catch (err) {
            setError(authErrorMessage(err, isRegister))
        } finally {
            setLoading(false)
        }
    }

    return (
    <div className="min-h-screen bg-canvas text-slate-900 flex items-center justify-center px-4 py-10">
        <main className="w-full max-w-[960px] grid md:grid-cols-2 bg-white border border-line rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(16,42,76,0.08)]">

            {/* Brand panel (desktop) */}
            <section className="hidden md:flex flex-col justify-between gap-10 p-10 bg-navy text-white">
                <div className="flex items-center gap-3">
                    <img src={logo} alt="" className="w-10 h-10 rounded-xl object-cover" />
                    <span className="text-[17px] font-semibold tracking-tight">Chop Tang</span>
                </div>
                <div>
                    <p className="text-[30px] leading-tight font-semibold tracking-tight">
                        Track every trade.
                        <br />
                        <span className="text-white/70">Tame every baht.</span>
                    </p>
                    <ul className="mt-8 flex flex-col gap-4">
                        {highlights.map((h) => (
                            <li key={h.title} className="flex gap-3">
                                <span className="mt-1.5 w-1.5 h-1.5 shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                                <span>
                                    <span className="block text-[15px] font-medium">{h.title}</span>
                                    <span className="block text-[13px] text-white/70">{h.body}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="text-[12px] text-white/60">Your data stays private to your account.</p>
            </section>

            {/* Form panel */}
            <section className="flex flex-col gap-7 p-7 sm:p-10">
                <div className="flex flex-col gap-4">
                    <img src={logo} alt="Chop Tang logo" className="md:hidden w-14 h-14 rounded-2xl object-cover" />
                    <div>
                        <h1 className="text-[26px] font-semibold tracking-tight">
                            {isRegister ? 'Create your account' : 'Welcome back'}
                        </h1>
                        <p className="mt-1 text-[15px] text-slate-500">
                            {isRegister ? 'Start tracking your trades and spending.' : 'Log in to keep your money moving.'}
                        </p>
                    </div>
                </div>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="email" className="text-[13px] font-medium text-slate-700">
                            Email
                        </label>
                        <div className="relative">
                            <svg
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none"
                                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                            >
                                <rect x="3" y="5" width="18" height="14" rx="3" />
                                <path d="m4 7 8 6 8-6" />
                            </svg>
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={fieldClass}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="password" className="text-[13px] font-medium text-slate-700">
                            Password
                        </label>
                        <div className="relative">
                            <svg
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none"
                                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                            >
                                <rect x="4" y="10" width="16" height="11" rx="3" />
                                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                            </svg>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                autoComplete={isRegister ? 'new-password' : 'current-password'}
                                minLength={isRegister ? 8 : undefined}
                                placeholder={isRegister ? 'At least 8 characters' : '••••••••'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`${fieldClass} pr-12`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-lg text-slate-400
                                            hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-navy"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                    className="w-[18px] h-[18px]"
                                    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                                >
                                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                                    <circle cx="12" cy="12" r="3" />
                                    {showPassword && <path d="M4 4l16 16" />}
                                </svg>
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 border border-red-100 px-4 py-2.5 text-[14px] font-medium text-red-800">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-1 w-full h-12 rounded-xl bg-navy text-white text-[15px] font-semibold transition-colors hover:bg-navy-hover
                                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy
                                    disabled:opacity-70 disabled:cursor-wait flex justify-center items-center gap-2"
                    >
                        {loading && (
                            <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white motion-safe:animate-spin" aria-hidden="true" />
                        )}
                        {loading ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
                    </button>
                </form>

                <p className="text-center text-[14px] text-slate-500">
                    {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <Link
                        to={isRegister ? '/login' : '/register'}
                        state={location.state}
                        onClick={() => setError(null)}
                        className="font-semibold text-navy hover:underline underline-offset-4"
                    >
                        {isRegister ? 'Log in' : 'Sign up'}
                    </Link>
                </p>
            </section>
        </main>
    </div>
    )
};
