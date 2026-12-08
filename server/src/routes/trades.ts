import { Router } from 'express';
import { z } from 'zod';
import { prisma, fromISODate, toISODate } from '../db.js';
import { currentUserId } from '../auth.js';
import type { Trade } from '../generated/prisma/client.js';

// Blank text is stored as null so "no setup" and "no note" look the same everywhere
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((s) => (s ? s : null));

const tradeInput = z.object({
  symbol: z.string().trim().min(1).max(20).transform((s) => s.toUpperCase()),
  direction: z.enum(['Long', 'Short']),
  pnl: z.number().finite(),
  date: z.iso.date(),
  setup: optionalText(40),
  note: optionalText(2000),
});

// Journal fields can be edited after the trade is logged
const journalInput = z
  .object({ setup: optionalText(40), note: optionalText(2000) })
  .partial();

function toJson(t: Trade) {
  return {
    id: t.id,
    symbol: t.symbol,
    direction: t.direction,
    pnl: t.pnl.toNumber(),
    date: toISODate(t.date),
    setup: t.setup,
    note: t.note,
  };
}

export const tradesRouter = Router();

tradesRouter.get('/', async (_req, res) => {
  const trades = await prisma.trade.findMany({
    where: { userId: currentUserId(res) },
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
  });
  res.json(trades.map(toJson));
});

tradesRouter.post('/', async (req, res) => {
  const input = tradeInput.parse(req.body);
  const trade = await prisma.trade.create({
    data: { ...input, date: fromISODate(input.date), userId: currentUserId(res) },
  });
  res.status(201).json(toJson(trade));
});

tradesRouter.patch('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  const data = journalInput.parse(req.body);
  const where = { id, userId: currentUserId(res) };
  const { count } = await prisma.trade.updateMany({ where, data });
  if (count === 0) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(toJson(await prisma.trade.findFirstOrThrow({ where })));
});

tradesRouter.delete('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  const { count } = await prisma.trade.deleteMany({ where: { id, userId: currentUserId(res) } });
  if (count === 0) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.status(204).end();
});
