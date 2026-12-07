import { Router } from 'express';
import { z } from 'zod';
import { prisma, fromISODate, toISODate } from '../db.js';
import { currentUserId } from '../auth.js';
import type { Expense } from '../generated/prisma/client.js';

const expenseInput = z.object({
  label: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(50),
  amount: z.number().finite().nonnegative(),
  date: z.iso.date(),
});

function toJson(e: Expense) {
  return {
    id: e.id,
    label: e.label,
    category: e.category,
    amount: e.amount.toNumber(),
    date: toISODate(e.date),
  };
}

export const expensesRouter = Router();

expensesRouter.get('/', async (_req, res) => {
  const expenses = await prisma.expense.findMany({
    where: { userId: currentUserId(res) },
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
  });
  res.json(expenses.map(toJson));
});

expensesRouter.post('/', async (req, res) => {
  const input = expenseInput.parse(req.body);
  const expense = await prisma.expense.create({
    data: { ...input, date: fromISODate(input.date), userId: currentUserId(res) },
  });
  res.status(201).json(toJson(expense));
});

expensesRouter.delete('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  const { count } = await prisma.expense.deleteMany({ where: { id, userId: currentUserId(res) } });
  if (count === 0) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.status(204).end();
});
