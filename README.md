# Chop Tang

A personal finance web app that combines trading P&L tracking with daily expense and budget management in one place.

## ✨ Features

**Trading**
- Log daily trades with strategy tags and notes
- Automatic monthly P&L summary with an equity curve
- Stats: win rate, average win/loss, max drawdown

**Expenses & Budget**
- Log daily income/expenses by category
- Set a budget per category with over-budget alerts
- Dashboard with a full financial overview in one screen

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | Node.js + Express |
| Database | PostgreSQL (Prisma ORM) |
| Charts | Recharts |
| Design | Designed with Google Stitch |

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Backend API (`server/`)

Requires PostgreSQL running locally (e.g. `brew services start postgresql@16`).

```bash
cd server
cp .env.example .env        # then set DATABASE_URL and JWT_SECRET (openssl rand -hex 32)
createdb chop_tang
npm install
npm run db:migrate          # create tables
npm run dev                 # http://localhost:3001/api/health
```

Sessions use an httpOnly cookie, so the frontend must call the API on the same origin
(the Vite dev proxy does this; in production, rewrite `/api/*` to the API host).
All data routes require login and only return the logged-in user's records.

| Method | Path | Body |
|---|---|---|
| POST | `/api/auth/register` | `{ email, password (8+ chars), name? }` |
| POST | `/api/auth/login` | `{ email, password }` |
| POST | `/api/auth/logout` | |
| GET | `/api/auth/me` | |
| GET / POST | `/api/trades` | `{ symbol, direction: "Long" \| "Short", pnl, date: "YYYY-MM-DD" }` |
| DELETE | `/api/trades/:id` | |
| GET / POST | `/api/expenses` | `{ label, category, amount, date: "YYYY-MM-DD" }` |
| DELETE | `/api/expenses/:id` | |
| GET / POST | `/api/budgets` | `{ name, limit, color? }` |
| PATCH / DELETE | `/api/budgets/:id` | `{ limit }` (PATCH) |

## ☁️ Deploy

| Part | Host | Config |
|---|---|---|
| Database | [Neon](https://neon.tech) (PostgreSQL) | connection string → `DATABASE_URL` |
| API | [Render](https://render.com) | `render.yaml` Blueprint (root dir `server`) |
| Frontend | [Vercel](https://vercel.com) | `vercel.json` rewrites `/api/*` to the Render API |

The `/api` rewrite keeps the API on the same origin as the app, so the login cookie
works on every browser (including iOS Safari). If Render gives the service a different
URL, update the destination in `vercel.json`.

## 📍 Status

🚧 In progress

## 📄 License

MIT