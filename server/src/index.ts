import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { z } from 'zod';
import { Prisma } from './generated/prisma/client.js';
import { assertAuthConfig, requireAuth } from './auth.js';
import { authRouter } from './routes/auth.js';
import { tradesRouter } from './routes/trades.js';
import { expensesRouter } from './routes/expenses.js';
import { budgetsRouter } from './routes/budgets.js';

assertAuthConfig();

const app = express();
const port = Number(process.env.PORT ?? 3001);
const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim());

// Behind a hosting proxy (Render, Railway…): trust it for client IPs and HTTPS
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/trades', requireAuth, tradesRouter);
app.use('/api/expenses', requireAuth, expensesRouter);
app.use('/api/budgets', requireAuth, budgetsRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Express 5 forwards errors thrown in async handlers here
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: 'Invalid input', issues: z.flattenError(err).fieldErrors });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'Already exists' });
      return;
    }
    // Session points at a user that no longer exists
    if (err.code === 'P2003') {
      res.status(401).json({ error: 'Not logged in' });
      return;
    }
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
};
app.use(errorHandler);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
