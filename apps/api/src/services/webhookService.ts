import { createHmac } from 'node:crypto';
import { prisma } from '@qrv/db';
import { AppError, ErrorCode } from '@qrv/core';

type Log = { info: (m: string) => void; error: (o: unknown, m: string) => void };

const TIMEOUT_MS = 10_000;
/** Attese fra un tentativo e il successivo: 1 min, 5 min, 30 min, 2 h, 12 h. */
const BACKOFF_MS = [60_000, 5 * 60_000, 30 * 60_000, 2 * 3_600_000, 12 * 3_600_000];
const MAX_TENTATIVI = BACKOFF_MS.length + 1;
/** Fallimenti consecutivi oltre i quali il webhook si spegne da solo. */
const FALLIMENTI_PER_SPEGNERE = 20;
const GIORNI_RETENTION_EVENTI = 30;

/**
 * Un URL di webhook deve essere pubblico e https: niente localhost, reti
 * private o link-local, altrimenti il server farebbe richieste al posto del
 * cliente verso macchine che il cliente non dovrebbe raggiungere.
 */
export function validaUrlWebhook(url: string): void {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'URL del webhook non valido');
  }
  if (u.protocol !== 'https:') {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il webhook deve usare https');
  }
  // Gli IPv6 arrivano fra parentesi quadre (`[::1]`): vanno tolte prima di confrontare.
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const privato =
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^0\./.test(host) ||
    host === '::1' ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80');
  if (privato) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il webhook deve puntare a un indirizzo pubblico');
  }
}

/** Firma `t=<unix>,v1=<hmac-sha256(secret, "<t>.<body>")>`, come fa Stripe. */
export function firmaWebhook(secret: string, timestamp: number, body: string): string {
  const v1 = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return `t=${timestamp},v1=${v1}`;
}

interface Esito {
  ok: boolean;
  status: number | null;
  errore: string | null;
  ms: number;
}

async function spedisci(hook: { url: string; secret: string }, evento: { id: string; type: string; createdAt: Date; payload: unknown }, deliveryId: string): Promise<Esito> {
  const body = JSON.stringify({ id: evento.id, type: evento.type, created_at: evento.createdAt.toISOString(), data: evento.payload });
  const timestamp = Math.floor(Date.now() / 1000);
  const inizio = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(hook.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'DenQr-Webhooks/1.0',
        'x-denqr-event': evento.type,
        'x-denqr-delivery': deliveryId,
        'x-denqr-signature': firmaWebhook(hook.secret, timestamp, body),
      },
      body,
      signal: controller.signal,
      redirect: 'manual',
    });
    return { ok: res.status >= 200 && res.status < 300, status: res.status, errore: res.ok ? null : `HTTP ${res.status}`, ms: Date.now() - inizio };
  } catch (error) {
    const msg = error instanceof Error ? (error.name === 'AbortError' ? 'Timeout (10 s)' : error.message) : String(error);
    return { ok: false, status: null, errore: msg.slice(0, 300), ms: Date.now() - inizio };
  } finally {
    clearTimeout(timer);
  }
}

/** Job: consegna le spedizioni in attesa, con retry e backoff. Gira ogni minuto. */
export async function consegnaWebhook(log: Log) {
  try {
    const daFare = await prisma.webhookDelivery.findMany({
      where: { status: 'pending', nextAttemptAt: { lte: new Date() } },
      include: { webhook: true, event: true },
      orderBy: { nextAttemptAt: 'asc' },
      take: 100,
    });
    for (const d of daFare) {
      if (!d.webhook.active) {
        await prisma.webhookDelivery.update({ where: { id: d.id }, data: { status: 'failed', error: 'Webhook disattivato' } });
        continue;
      }
      const esito = await spedisci(d.webhook, d.event, d.id);
      const tentativi = d.attempts + 1;
      if (esito.ok) {
        await prisma.$transaction([
          prisma.webhookDelivery.update({
            where: { id: d.id },
            data: { status: 'success', attempts: tentativi, responseCode: esito.status, error: null, deliveredAt: new Date() },
          }),
          prisma.webhook.update({ where: { id: d.webhookId }, data: { failures: 0, lastDeliveryAt: new Date() } }),
        ]);
        continue;
      }
      const esaurito = tentativi >= MAX_TENTATIVI;
      const failures = d.webhook.failures + 1;
      const spegni = failures >= FALLIMENTI_PER_SPEGNERE;
      await prisma.$transaction([
        prisma.webhookDelivery.update({
          where: { id: d.id },
          data: {
            status: esaurito ? 'failed' : 'pending',
            attempts: tentativi,
            responseCode: esito.status,
            error: esito.errore,
            nextAttemptAt: esaurito ? d.nextAttemptAt : new Date(Date.now() + BACKOFF_MS[tentativi - 1]!),
          },
        }),
        prisma.webhook.update({
          where: { id: d.webhookId },
          data: { failures, lastDeliveryAt: new Date(), ...(spegni ? { active: false } : {}) },
        }),
      ]);
      if (spegni) log.info(`webhook ${d.webhookId} spento dopo ${failures} fallimenti consecutivi`);
    }
  } catch (error) {
    log.error({ error }, 'consegna webhook fallita');
  }
}

/** "Invia un test" dalla dashboard: evento `ping` spedito subito, esito immediato. */
export async function testaWebhook(hook: { url: string; secret: string }): Promise<Esito> {
  return spedisci(hook, { id: `evt_test_${Date.now()}`, type: 'ping', createdAt: new Date(), payload: { message: 'Ciao da DenQr: il webhook funziona.' } }, 'test');
}

/** Job giornaliero: gli eventi (e le consegne) più vecchi di 30 giorni vanno via. */
export async function pulisciEventiVecchi(): Promise<number> {
  const limite = new Date(Date.now() - GIORNI_RETENTION_EVENTI * 86_400_000);
  const r = await prisma.apiEvent.deleteMany({ where: { createdAt: { lt: limite } } });
  return r.count;
}
