import { createHash } from 'node:crypto';
import { UAParser } from 'ua-parser-js';
import { emitEvent, prisma } from '@qrv/db';
import { config } from './config.js';
import { lookupGeo } from './geoip.js';

/**
 * Registrazione dell'evento di scansione.
 *
 * Non blocca mai il redirect: viene chiamata dopo aver già risposto al
 * client (fire-and-forget dal punto di vista dell'utente). Nessun IP
 * grezzo viene salvato: solo un hash pseudonimo con rotazione giornaliera.
 */

/** Cambia ogni giorno: rende il collegamento fra scansioni non permanente. */
function dailySalt(): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${config.ANALYTICS_SALT}:${day}`).digest('hex');
}

function visitorHash(ip: string, userAgent: string, shortCode: string): string {
  return createHash('sha256')
    .update(`${dailySalt()}:${ip}:${userAgent}:${shortCode}`)
    .digest('hex')
    .slice(0, 32);
}

export interface ScanInput {
  qrId: string;
  orgId: string;
  shortCode: string;
  ip: string;
  userAgent: string;
  referrer?: string;
  utm?: Record<string, string> | null;
}

export async function recordScan(input: ScanInput): Promise<void> {
  try {
    const [geo, hash] = await Promise.all([
      lookupGeo(input.ip),
      Promise.resolve(visitorHash(input.ip, input.userAgent, input.shortCode)),
    ]);

    const parsed = UAParser(input.userAgent);
    const deviceType = tipoDispositivo(parsed);

    // "Unico" = non era già stato visto oggi per questo QR.
    const seenToday = await prisma.qrScanEvent.findFirst({
      where: {
        qrId: input.qrId,
        visitorHash: hash,
        ts: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
      select: { id: true },
    });
    const isUnique = !seenToday;

    await prisma.$transaction([
      prisma.qrScanEvent.create({
        data: {
          qrId: input.qrId,
          orgId: input.orgId,
          country: geo.country,
          countryName: geo.countryName,
          city: geo.city,
          latitude: geo.latitude,
          longitude: geo.longitude,
          deviceType,
          os: parsed.os.name ?? null,
          browser: parsed.browser.name ?? null,
          language: null,
          referrer: input.referrer ?? null,
          utm: input.utm ?? undefined,
          visitorHash: hash,
          isUnique,
        },
      }),
      prisma.qrCode.update({
        where: { id: input.qrId },
        data: {
          scanCount: { increment: 1 },
          ...(isUnique ? { uniqueCount: { increment: 1 } } : {}),
        },
      }),
      prisma.qrScanDaily.upsert({
        where: { qrId_day: { qrId: input.qrId, day: startOfDay(new Date()) } },
        create: {
          qrId: input.qrId,
          orgId: input.orgId,
          day: startOfDay(new Date()),
          scans: 1,
          uniques: isUnique ? 1 : 0,
        },
        update: {
          scans: { increment: 1 },
          ...(isUnique ? { uniques: { increment: 1 } } : {}),
        },
      }),
    ]);

    // Evento per i webhook del cliente: nessun dato personale, solo il
    // contesto aggregato della scansione (paese, città, dispositivo).
    void emitEvent({
      orgId: input.orgId,
      type: 'qr.scanned',
      payload: {
        qr_id: input.qrId,
        short_code: input.shortCode,
        scanned_at: new Date().toISOString(),
        unique: isUnique,
        country: geo.country,
        city: geo.city,
        device: deviceType,
        os: parsed.os.name ?? null,
        browser: parsed.browser.name ?? null,
        referrer: input.referrer ?? null,
        utm: input.utm ?? null,
      },
    }).catch(() => undefined);
  } catch (error) {
    // Un errore di analytics non deve mai far fallire il redirect: era
    // già stato servito al client prima di questa chiamata.
    console.error('[analytics] registrazione scansione fallita:', (error as Error).message);
  }
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/* -------------------------------------------------------- DenQr Page -- */

export interface PageEventInput {
  qrId: string;
  orgId: string;
  shortCode: string;
  ip: string;
  userAgent: string;
  kind: 'view' | 'click';
  source?: 'qr' | 'link' | null;
  blockId?: string | null;
  blockLabel?: string | null;
  blockKind?: string | null;
}

/** Bot e anteprime dei link nelle chat: non sono persone che guardano la pagina. */
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|embedly|curl|wget|python-requests|headless/i;

/**
 * Visita o click su una DenQr Page. Come le scansioni: dopo la risposta,
 * nessun IP grezzo, e un errore qui non tocca mai chi sta visitando.
 */
export async function recordPageEvent(input: PageEventInput): Promise<void> {
  try {
    if (BOT.test(input.userAgent)) return;
    const geo = await lookupGeo(input.ip);
    const parsed = UAParser(input.userAgent);
    await prisma.pageEvent.create({
      data: {
        qrId: input.qrId,
        orgId: input.orgId,
        kind: input.kind,
        source: input.source ?? null,
        blockId: input.blockId?.slice(0, 60) ?? null,
        blockLabel: input.blockLabel?.slice(0, 80) ?? null,
        blockKind: input.blockKind?.slice(0, 30) ?? null,
        country: geo.country,
        countryName: geo.countryName,
        deviceType: tipoDispositivo(parsed),
        os: parsed.os.name ?? null,
        visitorHash: visitorHash(input.ip, input.userAgent, input.shortCode),
      },
    });
  } catch (error) {
    console.error('[analytics] evento pagina non registrato:', (error as Error).message);
  }
}

/**
 * Telefono, tablet o computer. `ua-parser` dà un tipo solo ai dispositivi
 * mobili: un Mac ha il modello ("Macintosh") ma nessun tipo, e prima
 * "ha un modello" valeva "è un telefono", così i computer Apple finivano tra
 * i telefoni.
 */
function tipoDispositivo(parsed: ReturnType<typeof UAParser>): string {
  const tipo = parsed.device.type;
  if (tipo === 'mobile' || tipo === 'wearable') return 'mobile';
  if (tipo === 'tablet') return 'tablet';
  if (tipo) return tipo;
  return /android|iphone|mobi/i.test(parsed.ua) ? 'mobile' : 'desktop';
}

export interface FormSubmissionInput {
  qrId: string;
  orgId: string;
  ip: string;
  userAgent: string;
  source: 'qr' | 'link';
  answers: unknown[];
  score?: number | null;
  scoreMax?: number | null;
  notificare?: boolean;
}

/**
 * DenQr Form: salva una risposta. Paese e dispositivo come le statistiche
 * di DenQr Page; nessun IP salvato. A differenza degli eventi qui l'errore
 * risale: chi compila deve sapere se l'invio non è andato a buon fine.
 */
export async function recordFormSubmission(input: FormSubmissionInput): Promise<void> {
  const geo = await lookupGeo(input.ip).catch(() => ({ country: null, countryName: null }));
  const parsed = UAParser(input.userAgent);
  await prisma.formSubmission.create({
    data: {
      qrId: input.qrId,
      orgId: input.orgId,
      answers: input.answers as object[],
      source: input.source,
      country: geo.country,
      countryName: geo.countryName,
      deviceType: tipoDispositivo(parsed),
      score: input.score ?? null,
      scoreMax: input.scoreMax ?? null,
      /* Senza notifica attiva non c'è nulla da mandare: l'API guarda solo i null. */
      notifiedAt: input.notificare ? null : new Date(),
    },
  });
}

export interface IdeaInput {
  qrId: string;
  orgId: string;
  source: 'qr' | 'link';
  name: string | null;
  email: string | null;
  phone: string | null;
  category: string | null;
  anonymous: boolean;
  wantsUpdates: boolean;
  title: string;
  description: string;
  /** Lingua della pagina che il partecipante ha visto: le sue email partono in questa. */
  lang: string | null;
  /** Accoda la conferma di ricezione al partecipante (la manda l'API). */
  confermare: boolean;
}

/**
 * DenQr IdeaLab: salva un'idea come "nuova". Come le risposte dei moduli,
 * l'errore risale a chi invia. La conferma via email si accoda nella stessa
 * scrittura: una riga per idea e tipo, quindi mai due conferme.
 */
export async function recordIdea({ confermare, ...input }: IdeaInput): Promise<void> {
  await prisma.idea.create({
    data: { ...input, status: 'nuova', ...(confermare ? { emails: { create: { kind: 'ricevuta' } } } : {}) },
  });
}
