# Chop Tang

A personal finance web app that combines two things in one place: a **trading journal** (log trades, track P&L and stats) and an **expense & budget tracker** (log daily spending, set monthly budgets per category). Works on desktop and mobile, and can be installed as a PWA on a phone's home screen.


Live app: https://chop-tang.vercel.app
API: https://chop-tang-api.onrender.com
Repo: https://github.com/Thiradej/Chop-Tang

## Features

### Trading
- Log trades with symbol, direction (Long/Short), P&L, date, setup, and notes
- Filter by direction or setup, search by symbol
- Export trades to CSV
- Analytics page: daily P&L calendar (color-coded by profit/loss), breakdown by day-of-week, by setup, and by symbol
- Stats: win rate, average win/loss, profit factor, max drawdown

### Expenses & Budget
- Log expenses with label, category, amount, and date
- Monthly summary vs. previous month, top spending category, daily average
- Set a monthly limit per category, edit it inline
- Budget status per category: On track / Spending fast / Almost full / Over limit
- Forecasted month-end spend and remaining daily budget

### Dashboard
- Net total this month (trading P&L minus expenses) vs. last month
- Budget usage ring, this month's trade stats
- Cumulative P&L chart (1M / 3M / All time)
- Auto-generated insights (category about to go over budget, fastest-spending category, best/worst trading day of week, top-performing symbol this month)
- Recent activity feed

### Account
- Email + password login (registration is currently closed to new users)
- One-time import of data that was previously stored only in the browser, from before the backend existed

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Recharts, Axios |
| PWA | vite-plugin-pwa (installable, offline font caching) |
| Backend | Node.js, Express 5, Zod (request validation) |
| Database | PostgreSQL via Prisma 7 ORM |
| Auth | bcrypt (password hashing) + JWT stored in an httpOnly cookie (`ct_session`) |
| Fonts | Inter + IBM Plex Sans Thai |

## Architecture

```
Browser / phone
      │
      ▼
Vercel (React frontend)  ──/api/*──▶  Render (Express API)  ──▶  Neon (PostgreSQL)
```

- Vercel serves the frontend and proxies every request starting with `/api` to the Render backend, so the auth cookie stays on the same domain as the site.
- Render runs `prisma migrate deploy` automatically before starting, so the database schema is always up to date with the deployed code.
- Neon is the only place data is stored permanently — if the frontend or backend redeploys, nothing is lost, because neither of them holds any data themselves.

## Project Structure

```
chop-tang/
├── src/                      # Frontend
│   ├── pages/                Dashboard, TradingLog, Analytics, Expenses, Budget, Login
│   ├── components/           AppNav (sidebar/bottom nav), Page, icons, ApiStatus, LegacyImport, PageLoading
│   ├── lib/                  api (backend calls), stats (calculations), insights, format, csv, date, ui, categoryColors
│   ├── store/                DataProvider — holds trades/expenses/budgets for the whole app
│   ├── auth/                 AuthProvider, ProtectedLayout (guards pages that require login)
│   └── index.css             Theme (navy)
├── server/                   # Backend
│   ├── src/index.ts          Express setup, CORS, error handling
│   ├── src/auth.ts           Sessions, password hashing
│   ├── src/routes/           auth, trades, expenses, budgets
│   └── prisma/               schema + migrations
├── render.yaml                Render deployment config
└── vercel.json                Vercel deployment config + /api proxy
```

## Database Schema

Every table is scoped to a `userId` — deleting a user cascades and deletes all of their data. Money amounts use `Decimal` to avoid floating-point rounding errors.

| Table | Fields |
|---|---|
| `User` | id, email (unique), passwordHash, name, createdAt |
| `Trade` | id, userId, symbol, direction (Long/Short), pnl, date, setup, note, createdAt |
| `Expense` | id, userId, label, category, amount, date, createdAt |
| `Budget` | id, userId, name (unique per user), limit, color, createdAt |

## API

All routes are prefixed with `/api`. Every route except `/auth/*` requires a valid session, and each user only ever sees their own data.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/register` | Sign up (password min 8 chars; can be disabled via `ALLOW_REGISTRATION`) |
| POST | `/auth/login`, `/auth/logout` | Log in / out |
| GET | `/auth/me` | Get the currently logged-in user |
| GET, POST | `/trades` | List / create trades |
| PATCH, DELETE | `/trades/:id` | Update setup/note or delete a trade |
| GET, POST | `/expenses` | List / create expenses |
| DELETE | `/expenses/:id` | Delete an expense |
| GET, POST | `/budgets` | List / create budget categories |
| PATCH, DELETE | `/budgets/:id` | Update limit or delete a category |

### Security
- Session cookie (`ct_session`) is httpOnly, `SameSite=Lax`, HTTPS-only in production, 30-day expiry
- Login/register rate-limited to 20 requests per 15 minutes
- Passwords hashed with bcrypt
- All request bodies validated with Zod

## Running Locally

```bash
# Frontend (http://localhost:5173)
npm install
npm run dev
```

```bash
# Backend (http://localhost:3001) — needs a local PostgreSQL running first
cd server
cp .env.example .env     # set DATABASE_URL and JWT_SECRET (openssl rand -hex 32)
npm install
npm run db:migrate
npm run dev
```

Other useful commands:
- `npm run build`, `npm run lint` — build and lint the frontend
- `cd server && npm run typecheck` — type-check the backend
- `npm run db:studio` — open Prisma Studio to browse the database

## Deployment

| Part | Where |
|---|---|
| Frontend | Vercel — auto-deploys on every merge to `main` |
| Backend | Render (free tier, Singapore region) |
| Database | Neon (PostgreSQL) |

Environment variables set on Render: `DATABASE_URL`, `JWT_SECRET`, `ALLOW_REGISTRATION=false`, `NODE_ENV=production`.

> Note: the free Render instance sleeps after 15 minutes of inactivity — the first request after that takes 30–60 seconds to wake up.

## Known Limitations

- No automated tests yet
- No password reset flow (would need an email sending service)
- Editing trades is limited to setup/note; the entry itself can only be added or deleted

## License

MIT# Chop Tang

A personal finance web app that combines two things in one place: a **trading journal** (log trades, track P&L and stats) and an **expense & budget tracker** (log daily spending, set monthly budgets per category). Works on desktop and mobile, and can be installed as a PWA on a phone's home screen.

~3,300 lines of TypeScript · 65 commits · 30 merged PRs, built solo feature-by-feature through a branch + PR workflow.

Live app: https://chop-tang.vercel.app
API: https://chop-tang-api.onrender.com
Repo: https://github.com/Thiradej/Chop-Tang

## Features

### Trading
- Log trades with symbol, direction (Long/Short), P&L, date, setup, and notes
- Filter by direction or setup, search by symbol
- Export trades to CSV
- Analytics page: daily P&L calendar (color-coded by profit/loss), breakdown by day-of-week, by setup, and by symbol
- Stats: win rate, average win/loss, profit factor, max drawdown

### Expenses & Budget
- Log expenses with label, category, amount, and date
- Monthly summary vs. previous month, top spending category, daily average
- Set a monthly limit per category, edit it inline
- Budget status per category: On track / Spending fast / Almost full / Over limit
- Forecasted month-end spend and remaining daily budget

### Dashboard
- Net total this month (trading P&L minus expenses) vs. last month
- Budget usage ring, this month's trade stats
- Cumulative P&L chart (1M / 3M / All time)
- Auto-generated insights (category about to go over budget, fastest-spending category, best/worst trading day of week, top-performing symbol this month)
- Recent activity feed

### Account
- Email + password login (registration is currently closed to new users)
- One-time import of data that was previously stored only in the browser, from before the backend existed

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Recharts, Axios |
| PWA | vite-plugin-pwa (installable, offline font caching) |
| Backend | Node.js, Express 5, Zod (request validation) |
| Database | PostgreSQL via Prisma 7 ORM |
| Auth | bcrypt (password hashing) + JWT stored in an httpOnly cookie (`ct_session`) |
| Fonts | Inter + IBM Plex Sans Thai |

## Architecture

```
Browser / phone
      │
      ▼
Vercel (React frontend)  ──/api/*──▶  Render (Express API)  ──▶  Neon (PostgreSQL)
```

- Vercel serves the frontend and proxies every request starting with `/api` to the Render backend, so the auth cookie stays on the same domain as the site.
- Render runs `prisma migrate deploy` automatically before starting, so the database schema is always up to date with the deployed code.
- Neon is the only place data is stored permanently — if the frontend or backend redeploys, nothing is lost, because neither of them holds any data themselves.

## Project Structure

```
chop-tang/
├── src/                      # Frontend
│   ├── pages/                Dashboard, TradingLog, Analytics, Expenses, Budget, Login
│   ├── components/           AppNav (sidebar/bottom nav), Page, icons, ApiStatus, LegacyImport, PageLoading
│   ├── lib/                  api (backend calls), stats (calculations), insights, format, csv, date, ui, categoryColors
│   ├── store/                DataProvider — holds trades/expenses/budgets for the whole app
│   ├── auth/                 AuthProvider, ProtectedLayout (guards pages that require login)
│   └── index.css             Theme (navy)
├── server/                   # Backend
│   ├── src/index.ts          Express setup, CORS, error handling
│   ├── src/auth.ts           Sessions, password hashing
│   ├── src/routes/           auth, trades, expenses, budgets
│   └── prisma/               schema + migrations
├── render.yaml                Render deployment config
└── vercel.json                Vercel deployment config + /api proxy
```

## Database Schema

Every table is scoped to a `userId` — deleting a user cascades and deletes all of their data. Money amounts use `Decimal` to avoid floating-point rounding errors.

| Table | Fields |
|---|---|
| `User` | id, email (unique), passwordHash, name, createdAt |
| `Trade` | id, userId, symbol, direction (Long/Short), pnl, date, setup, note, createdAt |
| `Expense` | id, userId, label, category, amount, date, createdAt |
| `Budget` | id, userId, name (unique per user), limit, color, createdAt |

## API

All routes are prefixed with `/api`. Every route except `/auth/*` requires a valid session, and each user only ever sees their own data.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/register` | Sign up (password min 8 chars; can be disabled via `ALLOW_REGISTRATION`) |
| POST | `/auth/login`, `/auth/logout` | Log in / out |
| GET | `/auth/me` | Get the currently logged-in user |
| GET, POST | `/trades` | List / create trades |
| PATCH, DELETE | `/trades/:id` | Update setup/note or delete a trade |
| GET, POST | `/expenses` | List / create expenses |
| DELETE | `/expenses/:id` | Delete an expense |
| GET, POST | `/budgets` | List / create budget categories |
| PATCH, DELETE | `/budgets/:id` | Update limit or delete a category |

### Security
- Session cookie (`ct_session`) is httpOnly, `SameSite=Lax`, HTTPS-only in production, 30-day expiry
- Login/register rate-limited to 20 requests per 15 minutes
- Passwords hashed with bcrypt
- All request bodies validated with Zod

## Running Locally

```bash
# Frontend (http://localhost:5173)
npm install
npm run dev
```

```bash
# Backend (http://localhost:3001) — needs a local PostgreSQL running first
cd server
cp .env.example .env     # set DATABASE_URL and JWT_SECRET (openssl rand -hex 32)
npm install
npm run db:migrate
npm run dev
```

Other useful commands:
- `npm run build`, `npm run lint` — build and lint the frontend
- `cd server && npm run typecheck` — type-check the backend
- `npm run db:studio` — open Prisma Studio to browse the database

## Deployment

| Part | Where |
|---|---|
| Frontend | Vercel — auto-deploys on every merge to `main` |
| Backend | Render (free tier, Singapore region) |
| Database | Neon (PostgreSQL) |

Environment variables set on Render: `DATABASE_URL`, `JWT_SECRET`, `ALLOW_REGISTRATION=false`, `NODE_ENV=production`.

> Note: the free Render instance sleeps after 15 minutes of inactivity — the first request after that takes 30–60 seconds to wake up.

## Known Limitations

- No automated tests yet
- No password reset flow (would need an email sending service)
- Editing trades is limited to setup/note; the entry itself can only be added or deleted

## License

MIT
