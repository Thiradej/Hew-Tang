import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import type { CookieOptions, RequestHandler, Response } from 'express';

// The session is a signed token in an httpOnly cookie, so page scripts can't read it.
// The frontend reaches the API on the same origin (Vite proxy in dev, a rewrite in
// production), which keeps the cookie first-party and lets SameSite=Lax block CSRF.
const COOKIE_NAME = 'ct_session';
const SESSION_DAYS = 30;
const BCRYPT_ROUNDS = 12;

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to a random string of at least 32 characters');
  }
  return new TextEncoder().encode(secret);
}

// Fail at startup instead of on the first login
export function assertAuthConfig(): void {
  secretKey();
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

// --- Passwords ---

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// Compared against when the email doesn't exist, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

export function checkPassword(password: string, hash: string | undefined): Promise<boolean> {
  return bcrypt.compare(password, hash ?? DUMMY_HASH).then((ok) => ok && hash !== undefined);
}

// --- Sessions ---

export async function startSession(res: Response, userId: number): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function endSession(res: Response): void {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

// Rejects requests without a valid session; stores the user id for the route
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[COOKIE_NAME];
  if (typeof token !== 'string') {
    res.status(401).json({ error: 'Not logged in' });
    return;
  }
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] });
    res.locals.userId = Number(payload.sub);
    next();
  } catch {
    endSession(res);
    res.status(401).json({ error: 'Not logged in' });
  }
};

export function currentUserId(res: Response): number {
  return res.locals.userId as number;
}
