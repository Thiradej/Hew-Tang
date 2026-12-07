import { Router } from 'express';
import { z } from 'zod';
import { prisma, fromISODate, toISODate } from '../db.js';
import type { Trade } from '../generated/prisma/client.js';

const tradeInput = z.object({
  symbol: z.string().trim().min(1).max(20).transform((s) => s.toUpperCase()),
  direction: z.enum(['Long', 'Short']),
  pnl: z.number().finite(),
  date: z.iso.date(),
});

function toJson(t: Trade) {
  return {
    id: t.id,
    symbol: t.symbol,
    direction: t.direction,
    pnl: t.pnl.toNumber(),
    date: toISODate(t.date),
  };
}

export const tradesRouter = Router();

tradesRouter.get('/', async (_req, res) => {
  const trades = await prisma.trade.findMany({ orderBy: [{ date: 'desc' }, { id: 'desc' }] });
  res.json(trades.map(toJson));
});

tradesRouter.post('/', async (req, res) => {
  const input = tradeInput.parse(req.body);
  const trade = await prisma.trade.create({ data: { ...input, date: fromISODate(input.date) } });
  res.status(201).json(toJson(trade));
});

tradesRouter.delete('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  await prisma.trade.delete({ where: { id } });
  res.status(204).end();
});
