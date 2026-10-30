import { createHash, randomInt } from 'node:crypto';
import { parsePayload, statoVoto, type VoteData } from '@qrv/core';
import { prisma, type Prisma } from '@qrv/db';
import { emails } from '../lib/emails.js';
import { loadEntitlements } from '../lib/context.js';
import { LINGUE, type Lingua } from '../lib/lingua.js';
import { invalidateQrCache } from './qrService.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const TENTATIVI_MAX = 3;

/**
 * DenQr Vote, partecipante verificato: manda i codici richiesti dalla
 * pagina pubblica. Gira ogni 5 secondi (chi vota sta aspettando). Il codice
 * nasce qui e nel database resta solo il suo hash, legato all'id della riga
 * (lo stesso calcolo che fa il redirect quando arriva il voto).
 */
export async function inviaCodiciVoto(log: Log) {
  try {
    const ora = new Date();
    await prisma.voteCode.updateMany({ where: { status: { in: ['in_coda', 'invio'] }, expiresAt: { lt: ora } }, data: { status: 'errore' } });
    const daMandare = await prisma.voteCode.findMany({
      where: { status: 'in_coda' },
      orderBy: { createdAt: 'asc' },
      take: 50,
      select: { id: true, email: true, lang: true, attempts: true, qrCode: { select: { name: true, destinations: { where: { isActive: true }, take: 1, select: { payload: true } } } } },
    });
    for (const c of daMandare) {
      const { count } = await prisma.voteCode.updateMany({ where: { id: c.id, status: 'in_coda' }, data: { status: 'invio', attempts: { increment: 1 } } });
      if (count === 0) continue; // l'ha preso un'altra istanza
      const codice = String(randomInt(0, 1_000_000)).padStart(6, '0');
      const dati = (c.qrCode.destinations[0]?.payload ?? {}) as Partial<VoteData>;
      const lingua: Lingua = (LINGUE as readonly string[]).includes(c.lang ?? '') ? (c.lang as Lingua) : 'it';
      try {
        await prisma.voteCode.update({ where: { id: c.id }, data: { codeHash: createHash('sha256').update(`${c.id}:${codice}`).digest('hex') } });
        await emails.codiceVoto(c.email, { codice, titolo: dati.titolo?.trim() || c.qrCode.name, lingua });
        await prisma.voteCode.update({ where: { id: c.id }, data: { status: 'inviata' } });
      } catch (error) {
        log.error({ error, codice: c.id }, 'vote: codice di verifica non inviato');
        await prisma.voteCode.update({ where: { id: c.id }, data: { status: c.attempts + 1 < TENTATIVI_MAX ? 'in_coda' : 'errore', codeHash: null } }).catch(() => undefined);
      }
    }
  } catch (error) {
    log.error({ error }, 'vote: controllo dei codici fallito');
  }
}

/** Cambia lo stato nel payload della destinazione attiva (senza una nuova versione: è il sistema, non l'utente). */
async function impostaStato(qr: { id: string; shortCode: string | null; destinazione: { id: string; payload: Prisma.JsonValue } }, stato: 'chiusa' | 'pausa') {
  await prisma.qrDestination.update({ where: { id: qr.destinazione.id }, data: { payload: { ...(qr.destinazione.payload as object), stato } as Prisma.InputJsonValue } });
  await invalidateQrCache(qr.shortCode);
}

/**
 * DenQr Vote, ogni 5 minuti:
 * - le votazioni oltre la data di chiusura diventano "chiuse" (anche la
 *   pagina pubblica le tratta già così: qui si libera il posto nel piano);
 * - dopo un passaggio a un piano inferiore, le votazioni attive oltre il
 *   limite (le più recenti) vanno in pausa. Nessun voto si perde: il
 *   proprietario le riprende quando ha di nuovo posto.
 * Poi, una volta al giorno, i codici di verifica più vecchi di un giorno si eliminano (non servono più).
 */
export async function allineaVotazioni(log: Log) {
  try {
    const attive = await prisma.qrCode.findMany({
      where: { type: 'denqrvote', status: { not: 'archived' }, OR: [{ destinations: { some: { isActive: true, payload: { path: ['stato'], equals: 'attiva' } } } }, { destinations: { some: { isActive: true, payload: { path: ['stato'], equals: 'pausa' } } } }] },
      orderBy: { createdAt: 'asc' },
      select: { id: true, orgId: true, shortCode: true, updatedAt: true, destinations: { where: { isActive: true }, take: 1, select: { id: true, payload: true } } },
    });
    const perOrg = new Map<string, typeof attive>();
    for (const qr of attive) {
      const destinazione = qr.destinations[0];
      if (!destinazione) continue;
      const d = parsePayload('denqrvote', destinazione.payload) as unknown as VoteData;
      if (statoVoto(d) === 'chiusa') {
        await impostaStato({ id: qr.id, shortCode: qr.shortCode, destinazione }, 'chiusa');
        log.info(`vote: votazione ${qr.id} chiusa alla data prevista`);
        continue;
      }
      if (d.stato === 'attiva') perOrg.set(qr.orgId, [...(perOrg.get(qr.orgId) ?? []), qr]);
    }
    for (const [orgId, lista] of perOrg) {
      const limite = (await loadEntitlements(orgId)).limit('vote_limit');
      if (limite === null || lista.length <= limite) continue;
      const inPiu = [...lista].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, lista.length - limite);
      for (const qr of inPiu) await impostaStato({ id: qr.id, shortCode: qr.shortCode, destinazione: qr.destinations[0]! }, 'pausa');
      log.info(`vote: ${inPiu.length} votazioni in pausa per il piano (org ${orgId}, limite ${limite})`);
    }
  } catch (error) {
    log.error({ error }, 'vote: allineamento delle votazioni fallito');
  }
}

export async function pulisciCodiciVoto(log: Log) {
  try {
    const { count } = await prisma.voteCode.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
    if (count) log.info(`vote: ${count} codici di verifica scaduti eliminati`);
  } catch (error) {
    log.error({ error }, 'vote: pulizia dei codici fallita');
  }
}
