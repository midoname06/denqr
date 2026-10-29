import { parsePayload, type LostData } from '@qrv/core';
import { prisma } from '@qrv/db';
import { config } from '../config.js';
import { emails } from '../lib/emails.js';
import { METRICA_EMAIL_LOST, loadEntitlements, periodoCorrente } from '../lib/context.js';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

/** Oltre questo tempo un messaggio non notificato si lascia stare: l'email arriverebbe fuori tempo. */
const ETA_MASSIMA_MS = 24 * 60 * 60 * 1000;
/** I messaggi si conservano 12 mesi (lo dice la pagina pubblica), poi si eliminano. */
export const CONSERVAZIONE_LOST_GIORNI = 365;

/**
 * DenQr Lost: email al proprietario per ogni messaggio ricevuto. Gira ogni
 * minuto. Il redirect salva il messaggio con `notifyStatus = 'in_coda'`; qui
 * si "prenota" la riga (`invio`, così due istanze non mandano due volte), si
 * controlla il tetto mensile del piano e si manda. Oltre il tetto il
 * messaggio resta in dashboard, solo l'email non parte (`limite`).
 */
export async function notificaMessaggiLost(log: Log) {
  try {
    const ora = Date.now();
    /* Rimasti in coda troppo a lungo, o a metà invio (istanza riavviata: forse è partita, non si ritenta). */
    await prisma.lostMessage.updateMany({
      where: { notifyStatus: { in: ['in_coda', 'invio'] }, createdAt: { lt: new Date(ora - ETA_MASSIMA_MS) } },
      data: { notifyStatus: 'errore' },
    });

    const daMandare = await prisma.lostMessage.findMany({
      where: { notifyStatus: 'in_coda' },
      orderBy: { createdAt: 'asc' },
      take: 50,
      select: {
        id: true,
        orgId: true,
        name: true,
        email: true,
        message: true,
        qrCode: {
          select: {
            id: true,
            name: true,
            organization: { select: { owner: { select: { email: true } } } },
            destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } },
          },
        },
      },
    });
    if (daMandare.length === 0) return;

    /* Email del mese per organizzazione, con il limite del piano (letto una volta per giro). */
    const periodo = periodoCorrente();
    const quote = new Map<string, { limite: number | null; usate: number }>();
    const quotaDi = async (orgId: string) => {
      let q = quote.get(orgId);
      if (!q) {
        const e = await loadEntitlements(orgId);
        q = { limite: e.limit('lost_emails_per_month'), usate: e.used('lost_emails_per_month') };
        quote.set(orgId, q);
      }
      return q;
    };

    for (const m of daMandare) {
      const { count } = await prisma.lostMessage.updateMany({ where: { id: m.id, notifyStatus: 'in_coda' }, data: { notifyStatus: 'invio' } });
      if (count === 0) continue; // l'ha preso un'altra istanza
      const dati = parsePayload('denqrlost', m.qrCode.destinations[0]?.payload ?? {}) as unknown as LostData;
      if (dati.notify === false) {
        await prisma.lostMessage.update({ where: { id: m.id }, data: { notifyStatus: 'spenta' } });
        continue;
      }
      const quota = await quotaDi(m.orgId);
      if (quota.limite !== null && quota.usate >= quota.limite) {
        await prisma.lostMessage.update({ where: { id: m.id }, data: { notifyStatus: 'limite' } });
        continue;
      }
      const a = dati.notifyTo?.trim() || m.qrCode.organization.owner.email;
      try {
        await emails.lostMessaggio(a, {
          oggetto: dati.nome?.trim() || m.qrCode.name,
          nome: m.name,
          haEmail: Boolean(m.email),
          testo: m.message,
          smarrito: dati.stato === 'smarrito',
          url: `${config.APP_URL}/dashboard/lost/${m.qrCode.id}?scheda=messaggi`,
        });
        await prisma.lostMessage.update({ where: { id: m.id }, data: { notifyStatus: 'inviata', notifiedAt: new Date() } });
        quota.usate += 1;
        await prisma.usageCounter.upsert({
          where: { orgId_metric_period: { orgId: m.orgId, metric: METRICA_EMAIL_LOST, period: periodo } },
          create: { orgId: m.orgId, metric: METRICA_EMAIL_LOST, period: periodo, value: 1 },
          update: { value: { increment: 1 } },
        });
        log.info(`lost: email al proprietario per il messaggio ${m.id}`);
      } catch (error) {
        log.error({ error, messaggio: m.id }, 'lost: email al proprietario non inviata');
        /* Un nuovo tentativo al giro dopo, finché il messaggio è recente. */
        await prisma.lostMessage.update({ where: { id: m.id }, data: { notifyStatus: 'in_coda' } }).catch(() => undefined);
      }
    }
  } catch (error) {
    log.error({ error }, 'lost: controllo delle notifiche fallito');
  }
}

/** DenQr Lost: elimina i messaggi più vecchi di 12 mesi. Gira una volta al giorno. */
export async function pulisciMessaggiLost(log: Log) {
  try {
    const { count } = await prisma.lostMessage.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - CONSERVAZIONE_LOST_GIORNI * 24 * 60 * 60 * 1000) } } });
    if (count) log.info(`lost: ${count} messaggi più vecchi di 12 mesi eliminati`);
  } catch (error) {
    log.error({ error }, 'lost: pulizia dei messaggi vecchi fallita');
  }
}
