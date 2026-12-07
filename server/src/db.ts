import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });

// --- Helpers to turn database rows into the JSON shape the frontend uses ---

// Date column -> 'YYYY-MM-DD'
export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// 'YYYY-MM-DD' -> Date at UTC midnight, matching how Postgres DATE values come back
export function fromISODate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}
