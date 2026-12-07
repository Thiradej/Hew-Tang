import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../db.js';
import {
  checkPassword,
  currentUserId,
  endSession,
  hashPassword,
  requireAuth,
  startSession,
} from '../auth.js';
import type { User } from '../generated/prisma/client.js';

const email = z.string().trim().toLowerCase().pipe(z.email());

// bcrypt only uses the first 72 bytes (Thai characters take 3 bytes each)
const password = z
  .string()
  .min(8)
  .refine((p) => new TextEncoder().encode(p).length <= 72, 'Password is too long');

const registerInput = z.object({
  email,
  password,
  name: z.string().trim().max(50).optional(),
});

const loginInput = z.object({
  email,
  password: z.string().min(1),
});

function toJson(u: User) {
  return { id: u.id, email: u.email, name: u.name };
}

// Slow down password guessing: 20 attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts, try again later' },
});

export const authRouter = Router();

authRouter.post('/register', authLimiter, async (req, res) => {
  // Set ALLOW_REGISTRATION=false after creating your own account to close sign-ups
  if (process.env.ALLOW_REGISTRATION === 'false') {
    res.status(403).json({ error: 'Registration is closed' });
    return;
  }
  const input = registerInput.parse(req.body);
  const user = await prisma.user.create({
    data: { email: input.email, name: input.name || null, passwordHash: await hashPassword(input.password) },
  });
  await startSession(res, user.id);
  res.status(201).json(toJson(user));
});

authRouter.post('/login', authLimiter, async (req, res) => {
  const input = loginInput.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!(await checkPassword(input.password, user?.passwordHash))) {
    res.status(401).json({ error: 'Wrong email or password' });
    return;
  }
  await startSession(res, user!.id);
  res.json(toJson(user!));
});

authRouter.post('/logout', (_req, res) => {
  endSession(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, async (_req, res) => {
  const user = await prisma.user.findUnique({ where: { id: currentUserId(res) } });
  if (!user) {
    endSession(res);
    res.status(401).json({ error: 'Not logged in' });
    return;
  }
  res.json(toJson(user));
});
