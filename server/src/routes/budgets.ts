import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import type { Budget } from '../generated/prisma/client.js';

const budgetInput = z.object({
  name: z.string().trim().min(1).max(50),
  limit: z.number().finite().nonnegative(),
  color: z.string().trim().max(50).optional(),
});

const limitInput = z.object({
  limit: z.number().finite().nonnegative(),
});

// "spent" is not stored: the frontend calculates it from this month's expenses
function toJson(b: Budget) {
  return {
    id: b.id,
    name: b.name,
    limit: b.limit.toNumber(),
    color: b.color,
  };
}

export const budgetsRouter = Router();

budgetsRouter.get('/', async (_req, res) => {
  const budgets = await prisma.budget.findMany({ orderBy: { id: 'asc' } });
  res.json(budgets.map(toJson));
});

budgetsRouter.post('/', async (req, res) => {
  const input = budgetInput.parse(req.body);
  const budget = await prisma.budget.create({ data: input });
  res.status(201).json(toJson(budget));
});

budgetsRouter.patch('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  const { limit } = limitInput.parse(req.body);
  const budget = await prisma.budget.update({ where: { id }, data: { limit } });
  res.json(toJson(budget));
});

budgetsRouter.delete('/:id', async (req, res) => {
  const id = z.coerce.number().int().parse(req.params.id);
  await prisma.budget.delete({ where: { id } });
  res.status(204).end();
});
