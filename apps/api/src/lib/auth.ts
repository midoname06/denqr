import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import argon2 from 'argon2';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { config, isProduction } from '../config.js';

/**
 * Autenticazione a sessioni opache.
 *
 * Il token vive solo nel cookie httpOnly; nel database salviamo il suo
 * SHA-256. Un dump del DB non permette quindi di impersonare nessuno.
 */

export const SESSION_COOKIE = 'qrv_session';

const ARGON_OPTIONS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 19_456, // 19 MiB — raccomandazione OWASP
  timeCost: 2,
  parallelism: 1,
};

export function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, ARGON_OPTIONS);
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Confronto a tempo costante fra due hash esadecimali. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export interface CreatedSession {
  token: string;
  expiresAt: Date;
}

export async function createSession(input: {
  userId: string;
  orgId?: string | null;
  ip?: string;
  userAgent?: string;
}): Promise<CreatedSession> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + config.SESSION_TTL_HOURS * 3_600_000);

  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId: input.userId,
      orgId: input.orgId ?? null,
      expiresAt,
      ip: input.ip ?? null,
      userAgent: input.userAgent?.slice(0, 400) ?? null,
    },
  });

  return { token, expiresAt };
}

export async function resolveSession(token: string) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        include: {
          memberships: { include: { organization: true } },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return session;
}

export async function destroySession(token: string): Promise<void> {
  await prisma.session
    .deleteMany({ where: { tokenHash: hashToken(token) } })
    .catch(() => undefined);
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProduction,
  path: '/',
};

/* ------------------------------------------------- token monouso (email) -- */

export async function issueVerificationToken(input: {
  userId: string;
  purpose: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'TOTP_LOGIN';
  ttlMinutes: number;
}): Promise<string> {
  // Un solo token attivo per scopo: emetterne uno nuovo invalida i precedenti.
  await prisma.verificationToken.deleteMany({
    where: { userId: input.userId, purpose: input.purpose, usedAt: null },
  });

  const token = generateToken();
  await prisma.verificationToken.create({
    data: {
      tokenHash: hashToken(token),
      userId: input.userId,
      purpose: input.purpose,
      expiresAt: new Date(Date.now() + input.ttlMinutes * 60_000),
    },
  });
  return token;
}

export async function consumeVerificationToken(
  token: string,
  purpose: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'TOTP_LOGIN',
): Promise<string> {
  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });

  if (!record || record.purpose !== purpose || record.usedAt || record.expiresAt < new Date()) {
    throw new AppError(ErrorCode.TOKEN_INVALID, 'Link non valido o scaduto');
  }

  await prisma.verificationToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  return record.userId;
}

/* --------------------------------------------------------------- password -- */

export const passwordPolicy = {
  minLength: 8,
  check(password: string): string | null {
    if (password.length < 8) return 'La password deve contenere almeno 8 caratteri';
    if (!/[a-z]/.test(password)) return 'Aggiungi almeno una lettera minuscola';
    if (!/[A-Z]/.test(password)) return 'Aggiungi almeno una lettera maiuscola';
    if (!/[0-9]/.test(password)) return 'Aggiungi almeno un numero';
    return null;
  },
};
