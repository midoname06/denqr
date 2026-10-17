import { parsePayload, rispostaComeTesto, type DenqrFormData, type RispostaCampo } from '@qrv/core';
import { prisma } from '@qrv/db';
import { config } from '../config.js';
import { emails } from '../lib/emails.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

/** Oltre questo tempo una risposta non notificata si lascia stare (l'invio non si ritenta all'infinito). */
const ETA_MASSIMA_MS = 24 * 60 * 60 * 1000;
/** Risposte mostrate per esteso in una sola email; le altre restano in dashboard. */
const MAX_PER_EMAIL = 5;

/**
 * DenQr Form: email al proprietario a ogni risposta. Gira ogni minuto.
 * Il redirect salva la risposta con `notifiedAt = null` solo se il modulo ha
 * le notifiche attive; qui si prendono quelle da mandare, una email per
 * modulo (con più risposte arrivate nello stesso minuto: un solo messaggio).
 * Le righe si "prenotano" prima di inviare, così due istanze non mandano due volte.
 */
export async function notificaRisposteModuli(log: Log) {
  try {
    const dopo = new Date(Date.now() - ETA_MASSIMA_MS);
    /* Troppo vecchie: chiuse senza invio. */
    await prisma.formSubmission.updateMany({ where: { notifiedAt: null, createdAt: { lt: dopo } }, data: { notifiedAt: new Date() } });

    const daMandare = await prisma.formSubmission.findMany({
      where: { notifiedAt: null },
      orderBy: { createdAt: 'asc' },
      take: 200,
      select: { id: true, qrId: true, createdAt: true, answers: true, score: true, scoreMax: true },
    });
    if (daMandare.length === 0) return;

    const perModulo = new Map<string, typeof daMandare>();
    for (const r of daMandare) perModulo.set(r.qrId, [...(perModulo.get(r.qrId) ?? []), r]);

    for (const [qrId, righe] of perModulo) {
      const ids = righe.map((r) => r.id);
      const { count } = await prisma.formSubmission.updateMany({ where: { id: { in: ids }, notifiedAt: null }, data: { notifiedAt: new Date() } });
      if (count === 0) continue; // le ha prese un'altra istanza
      try {
        const qr = await prisma.qrCode.findUnique({
          where: { id: qrId },
          select: {
            id: true,
            name: true,
            organization: { select: { owner: { select: { email: true } } } },
            destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } },
          },
        });
        if (!qr) continue;
        const dati = parsePayload('denqrform', qr.destinations[0]?.payload ?? {}) as unknown as DenqrFormData;
        if (!dati.notify) continue; // spenta nel frattempo
        const a = dati.notifyTo?.trim() || qr.organization.owner.email;
        await emails.nuoveRisposteModulo(a, {
          modulo: dati.title?.trim() || qr.name,
          url: `${config.APP_URL}/dashboard/moduli/${qr.id}`,
          totale: righe.length,
          risposte: righe.slice(0, MAX_PER_EMAIL).map((r) => ({
            quando: r.createdAt,
            ...(r.score != null && r.scoreMax != null ? { punteggio: `${r.score} / ${r.scoreMax}` } : {}),
            righe: ((r.answers as unknown as RispostaCampo[]) ?? []).map((x) => ({ domanda: x.label, risposta: rispostaComeTesto(x.value) })),
          })),
        });
        log.info(`modulo ${qr.id}: email a ${a} per ${righe.length} risposte`);
      } catch (error) {
        log.error({ error, qrId }, 'notifica risposte modulo: invio fallito');
        /* Un nuovo tentativo al giro dopo, finché la risposta è recente. */
        await prisma.formSubmission.updateMany({ where: { id: { in: ids } }, data: { notifiedAt: null } }).catch(() => undefined);
      }
    }
  } catch (error) {
    log.error({ error }, 'notifica risposte modulo: controllo fallito');
  }
}
