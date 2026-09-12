import type { FastifyRequest } from 'fastify';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { SESSION_COOKIE, resolveSession } from './auth.js';

/**
 * Modalità manutenzione: ferma sito e dashboard per i clienti, ma NON i QR.
 *
 * `qr.denqr.com` legge il database per conto suo e non passa di qui; le
 * pagine ospitate scaricano i file da `GET /files/:id`, che resta aperto.
 * Lo staff (`user.isAdmin`) continua a usare tutto, così può lavorare.
 */
export interface StatoManutenzione {
  attiva: boolean;
  messaggio: string;
  dal: string | null;
}

export const MESSAGGIO_DEFAULT = 'Stiamo facendo un po’ di manutenzione: torniamo tra poco.';

const CHIAVE = 'manutenzione';
const TTL_MS = 10_000;

let cache: { stato: StatoManutenzione; letto: number } | null = null;

export async function leggiManutenzione(): Promise<StatoManutenzione> {
  if (cache && Date.now() - cache.letto < TTL_MS) return cache.stato;
  const riga = await prisma.platformSetting.findUnique({ where: { key: CHIAVE } });
  const v = (riga?.value ?? {}) as Partial<StatoManutenzione>;
  const stato: StatoManutenzione = {
    attiva: v.attiva === true,
    messaggio: typeof v.messaggio === 'string' && v.messaggio.trim() ? v.messaggio : MESSAGGIO_DEFAULT,
    dal: typeof v.dal === 'string' ? v.dal : null,
  };
  cache = { stato, letto: Date.now() };
  return stato;
}

export async function impostaManutenzione(input: {
  attiva: boolean;
  messaggio?: string;
}): Promise<StatoManutenzione> {
  const attuale = await leggiManutenzione();
  const stato: StatoManutenzione = {
    attiva: input.attiva,
    messaggio: input.messaggio?.trim() || attuale.messaggio,
    dal: input.attiva ? (attuale.attiva ? attuale.dal : new Date().toISOString()) : null,
  };
  await prisma.platformSetting.upsert({
    where: { key: CHIAVE },
    create: { key: CHIAVE, value: { ...stato } },
    update: { value: { ...stato } },
  });
  cache = { stato, letto: Date.now() };
  return stato;
}

/** Rotte che restano aperte anche in manutenzione (prefisso dopo `/api/v1`). */
const APERTE: { metodo?: string; prefisso: string }[] = [
  { prefisso: '/webhooks' },
  { prefisso: '/admin' },
  { prefisso: '/auth' },
  { prefisso: '/me' },
  { prefisso: '/stato' },
  { metodo: 'GET', prefisso: '/files/' },
  { metodo: 'GET', prefisso: '/qr/types' },
  { metodo: 'GET', prefisso: '/billing/plans' },
];

/** Hook `onRequest` per lo scope `/api/v1`. */
export async function bloccoManutenzione(request: FastifyRequest): Promise<void> {
  const stato = await leggiManutenzione();
  if (!stato.attiva) return;

  const percorso = request.url.replace(/^\/api\/v1/, '').split('?')[0] ?? '';
  const aperta = APERTE.some(
    (r) => percorso.startsWith(r.prefisso) && (!r.metodo || r.metodo === request.method),
  );
  if (aperta) return;

  const token = request.cookies?.[SESSION_COOKIE];
  if (token) {
    const sessione = await resolveSession(token).catch(() => null);
    if (sessione?.user.isAdmin) return;
  }

  throw new AppError(ErrorCode.MAINTENANCE, stato.messaggio);
}
