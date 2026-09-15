import { prisma } from '@qrv/db';
import { config, hasStripe } from '../config.js';
import { storage } from '../adapters/storage.js';
import { emails } from '../lib/emails.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';

/**
 * System → Monitoraggio: stato dei pezzi della piattaforma e alert.
 * Tutto calcolato al momento (DB, redirect, storage, Stripe, backup) più il
 * risultato dell'ultimo giro di controllo destinazioni QR (job ogni 6 ore).
 */

const GIORNO = 86_400_000;
const ORA = 3_600_000;
const CHIAVE_QR = 'qr_errori';
const CHIAVE_ALERT = 'alert_notificati';

export type Livello = 'rosso' | 'giallo' | 'verde';
export interface Alert {
  id: string;
  livello: Livello;
  titolo: string;
  dettaglio: string;
  link?: string;
}

interface EsitoQr {
  controllatoIl: string;
  totali: number;
  errori: { qrId: string; nome: string; shortCode: string | null; url: string; stato: number | string; orgId: string }[];
}

async function ping<T>(fn: () => Promise<T>): Promise<{ ok: boolean; ms: number; errore?: string }> {
  const t0 = Date.now();
  try {
    await fn();
    return { ok: true, ms: Date.now() - t0 };
  } catch (error) {
    return { ok: false, ms: Date.now() - t0, errore: (error as Error).message.slice(0, 200) };
  }
}

export async function statoMonitoraggio() {
  const ora = Date.now();
  const impostazioni = await leggiImpostazioni();

  const [db, redirect, spazio, ultimoBackup, erroriStripe24, ultimoStripe, scansioniOra, scansioni7g, loginFalliti1h, ticketUrgenti, qrRiga] =
    await Promise.all([
      ping(() => prisma.$queryRaw`SELECT 1`),
      ping(async () => {
        const r = await fetch(`${config.REDIRECT_URL.replace(/\/$/, '')}/health`, { signal: AbortSignal.timeout(5000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
      }),
      prisma.uploadedFile.aggregate({ _sum: { size: true } }),
      prisma.platformBackup.findFirst({ orderBy: { createdAt: 'desc' } }),
      prisma.stripeEvent.count({ where: { esito: 'errore', createdAt: { gte: new Date(ora - GIORNO) } } }),
      prisma.stripeEvent.findFirst({ orderBy: { createdAt: 'desc' } }),
      prisma.qrScanEvent.count({ where: { ts: { gte: new Date(ora - ORA) } } }),
      prisma.qrScanEvent.count({ where: { ts: { gte: new Date(ora - 7 * GIORNO) } } }),
      prisma.loginAttempt.count({ where: { riuscito: false, createdAt: { gte: new Date(ora - ORA) } } }),
      prisma.supportTicket.count({ where: { priorita: 'urgente', stato: { not: 'risolto' } } }),
      prisma.platformSetting.findUnique({ where: { key: CHIAVE_QR } }),
    ]);

  const qr = (qrRiga?.value as EsitoQr | null) ?? null;
  const spazioBytes = spazio._sum.size ?? 0;
  const sogliaBytes = impostazioni.limiti.storageSogliaGb * 1024 ** 3;
  const mediaOraria = scansioni7g / (7 * 24);
  const etaBackupOre = ultimoBackup ? (ora - ultimoBackup.createdAt.getTime()) / ORA : null;

  const alert: Alert[] = [];
  if (!db.ok) alert.push({ id: 'db', livello: 'rosso', titolo: 'Database non risponde', dettaglio: db.errore ?? '' });
  else if (db.ms > 1500) alert.push({ id: 'db-lento', livello: 'giallo', titolo: 'Database lento', dettaglio: `Risposta in ${db.ms} ms` });
  if (!redirect.ok)
    alert.push({ id: 'redirect', livello: 'rosso', titolo: 'qr.denqr.com non risponde', dettaglio: `I QR dei clienti potrebbero non funzionare. ${redirect.errore ?? ''}` });
  if (spazioBytes > sogliaBytes)
    alert.push({ id: 'storage', livello: 'giallo', titolo: 'Storage quasi pieno', dettaglio: `${(spazioBytes / 1024 ** 3).toFixed(1)} GB usati su una soglia di ${impostazioni.limiti.storageSogliaGb} GB`, link: '/admin/impostazioni' });
  if (erroriStripe24 > 0)
    alert.push({ id: 'stripe', livello: 'rosso', titolo: `${erroriStripe24} webhook Stripe falliti nelle ultime 24 ore`, dettaglio: 'Un pagamento potrebbe non aver attivato il piano.', link: '/admin/pagamenti?tab=eventi' });
  if (etaBackupOre === null || etaBackupOre > 36)
    alert.push({ id: 'backup', livello: 'giallo', titolo: 'Nessun backup recente', dettaglio: etaBackupOre === null ? 'Non esiste ancora nessun backup.' : `L'ultimo ha ${Math.round(etaBackupOre)} ore.`, link: '/admin/backup' });
  if (qr && qr.errori.length > 0)
    alert.push({ id: 'qr', livello: 'giallo', titolo: `${qr.errori.length} QR con destinazione che dà errore`, dettaglio: 'La destinazione risponde 4xx/5xx o non risponde: chi scansiona vede un errore.', link: '/admin/monitoraggio#qr' });
  if (mediaOraria > 5 && scansioniOra > mediaOraria * 3)
    alert.push({ id: 'picco', livello: 'giallo', titolo: 'Picco anomalo di scansioni', dettaglio: `${scansioniOra} nell'ultima ora contro una media di ${mediaOraria.toFixed(1)}.`, link: '/admin/scansioni' });
  if (loginFalliti1h >= 20)
    alert.push({ id: 'login', livello: 'giallo', titolo: 'Molti accessi falliti', dettaglio: `${loginFalliti1h} tentativi falliti nell'ultima ora.`, link: '/admin/staff?tab=sicurezza' });
  if (ticketUrgenti > 0)
    alert.push({ id: 'ticket', livello: 'giallo', titolo: `${ticketUrgenti} ticket urgenti aperti`, dettaglio: 'Richieste marcate come urgenti in attesa.', link: '/admin/supporto?priorita=urgente' });

  return {
    controllatoIl: new Date().toISOString(),
    servizi: {
      api: { ok: true, ms: 0 },
      db,
      redirect,
      storage: { driver: storage.driver, usatoBytes: spazioBytes, sogliaBytes },
      stripe: { configurato: hasStripe, errori24h: erroriStripe24, ultimoEvento: ultimoStripe?.createdAt.toISOString() ?? null },
      backup: { ultimo: ultimoBackup?.createdAt.toISOString() ?? null, etaOre: etaBackupOre },
      scansioni: { ultimaOra: scansioniOra, mediaOraria: Number(mediaOraria.toFixed(1)) },
      login: { falliti1h: loginFalliti1h },
    },
    qr,
    alert,
  };
}

/**
 * Controllo destinazioni: HEAD (poi GET se rifiutato) sugli URL dei QR
 * dinamici attivi di tipo link. Salva il risultato in PlatformSetting.
 */
export async function controllaDestinazioniQr(log: { info: (m: string) => void; error: (o: unknown, m: string) => void }) {
  try {
    const qrs = await prisma.qrCode.findMany({
      where: { mode: 'dynamic', status: 'active' },
      select: {
        id: true,
        name: true,
        shortCode: true,
        orgId: true,
        destinations: { where: { isActive: true }, orderBy: { priority: 'desc' }, take: 1, select: { payload: true } },
      },
      take: 2000,
    });

    const errori: EsitoQr['errori'] = [];
    let totali = 0;
    const coda = qrs.slice();
    const worker = async () => {
      for (;;) {
        const q = coda.shift();
        if (!q) return;
        const payload = q.destinations[0]?.payload as { url?: string; fallback?: string } | undefined;
        const url = payload?.url ?? payload?.fallback;
        if (!url || !/^https?:\/\//i.test(url)) continue;
        totali++;
        const stato = await verificaUrl(url);
        if (stato !== 'ok') errori.push({ qrId: q.id, nome: q.name, shortCode: q.shortCode, url, stato, orgId: q.orgId });
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));

    const esito: EsitoQr = { controllatoIl: new Date().toISOString(), totali, errori };
    await prisma.platformSetting.upsert({
      where: { key: CHIAVE_QR },
      create: { key: CHIAVE_QR, value: esito as never },
      update: { value: esito as never },
    });
    log.info(`controllo QR: ${totali} destinazioni, ${errori.length} con errore`);
  } catch (error) {
    log.error({ error }, 'controllo destinazioni QR fallito');
  }
}

async function verificaUrl(url: string): Promise<'ok' | number | string> {
  const opts = { redirect: 'follow' as const, signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'DenQr-Monitor/1.0' } };
  try {
    let r = await fetch(url, { ...opts, method: 'HEAD' });
    if (r.status === 405 || r.status === 403 || r.status === 404) r = await fetch(url, { ...opts, method: 'GET' });
    return r.ok || (r.status >= 300 && r.status < 400) ? 'ok' : r.status;
  } catch (error) {
    return (error as Error).name === 'TimeoutError' ? 'timeout' : 'irraggiungibile';
  }
}

/** Manda email per gli alert rossi nuovi (una volta per alert, poi ogni 12 ore). */
export async function notificaAlertRossi(log: { info: (m: string) => void; error: (o: unknown, m: string) => void }) {
  try {
    const impostazioni = await leggiImpostazioni();
    if (!impostazioni.notifiche.attive || !impostazioni.notifiche.email) return;
    const stato = await statoMonitoraggio();
    const rossi = stato.alert.filter((a) => a.livello === 'rosso');
    if (rossi.length === 0) return;

    const riga = await prisma.platformSetting.findUnique({ where: { key: CHIAVE_ALERT } });
    const notificati = (riga?.value as Record<string, string> | null) ?? {};
    const ora = Date.now();
    const daInviare = rossi.filter((a) => !notificati[a.id] || ora - Date.parse(notificati[a.id]!) > 12 * ORA);
    if (daInviare.length === 0) return;

    await emails.alertRosso(
      impostazioni.notifiche.email,
      daInviare.length === 1 ? daInviare[0]!.titolo : `${daInviare.length} problemi da guardare`,
      daInviare.map((a) => `• ${a.titolo}\n  ${a.dettaglio}`).join('\n\n'),
    );
    for (const a of daInviare) notificati[a.id] = new Date().toISOString();
    await prisma.platformSetting.upsert({
      where: { key: CHIAVE_ALERT },
      create: { key: CHIAVE_ALERT, value: notificati },
      update: { value: notificati },
    });
    log.info(`alert inviati: ${daInviare.map((a) => a.id).join(', ')}`);
  } catch (error) {
    log.error({ error }, 'notifica alert fallita');
  }
}
