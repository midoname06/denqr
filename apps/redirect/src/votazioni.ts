import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { LIMITI_VOTE_PRUDENTI, parsePayload, riepilogoVoti, risultatiPubblici, statoVoto, validaVoto, voteDocument, voteEntroIlPiano, votePerVisitatore, voteTesti, type RisultatiVotazione, type VoteData } from '@qrv/core';
import { prisma } from '@qrv/db';
import { config } from './config.js';
import { lookupGeo } from './geoip.js';
import { loadQrConfig, type QrRedirectConfig } from './resolver.js';

/**
 * DenQr Vote nel redirect: la pagina pubblica, il voto, i risultati e la
 * richiesta del codice per i partecipanti verificati.
 *
 * Contro gli abusi (che riducono, non rendono impossibili, i voti doppi
 * delle votazioni anonime):
 * - gettone di partecipazione firmato dal server all'apertura della pagina,
 *   valido 6 ore e usabile una volta sola (hash unico nel database);
 * - cookie casuale del browser: con "un voto per partecipante" il database
 *   accetta un solo voto per cookie (o per email verificata);
 * - al massimo VOTI_PER_RETE voti per votazione dalla stessa rete (IP con
 *   sale, mai in chiaro) e VOTI_AL_MINUTO voti al minuto per indirizzo;
 * - tetto mensile del piano incrementato in modo atomico.
 */

const COOKIE = 'dq_vote';
const GETTONE_VALIDO_MS = 6 * 60 * 60 * 1000;
/** Voti per votazione dalla stessa rete: un ufficio o una sala condividono l'IP, quindi non può essere 1. */
const VOTI_PER_RETE = 60;
const VOTI_AL_MINUTO = 20;
/** Codici di verifica: per indirizzo IP ogni 10 minuti, per email ogni 15 minuti, per votazione all'ora. */
const CODICI_PER_IP = 5;
const CODICI_PER_EMAIL = 3;
const CODICI_ORA_PER_VOTAZIONE = 300;
const CODICE_VALIDO_MS = 30 * 60 * 1000;
/** Tentativi di codice sbagliati per email e votazione, ogni 30 minuti. */
const TENTATIVI_CODICE = 6;
/** Contatore mensile dei voti, lo stesso che legge l'API (`usage_counters`, periodo "AAAA-MM"). */
export const METRICA_VOTI = 'vote_votes';

const periodoMese = (d = new Date()) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
const sha = (v: string) => createHash('sha256').update(v).digest('hex');
const hashRete = (ip: string) => sha(`${config.ANALYTICS_SALT}:vote-rete:${ip}`).slice(0, 32);
const hashEmail = (email: string) => sha(`${config.ANALYTICS_SALT}:vote-email:${email}`);

/* Limiti in memoria (per istanza): bastano contro il riempimento automatico. */
const COLPI = new Map<string, number[]>();
function troppi(chiave: string, limite: number, finestraMs: number): boolean {
  const ora = Date.now();
  const recenti = (COLPI.get(chiave) ?? []).filter((t) => ora - t < finestraMs);
  if (recenti.length >= limite) {
    COLPI.set(chiave, recenti);
    return true;
  }
  recenti.push(ora);
  COLPI.set(chiave, recenti);
  if (COLPI.size > 50_000) COLPI.clear();
  return false;
}

function clientIp(request: FastifyRequest): string {
  const inoltrato = request.headers['x-forwarded-for'];
  if (typeof inoltrato === 'string') return inoltrato.split(',')[0]!.trim();
  return request.ip;
}

function partecipanteDi(request: FastifyRequest): string | null {
  const m = (request.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{16,64})(?:;|$)`));
  return m ? m[1]! : null;
}

/** Il cookie del partecipante (lo crea se manca): HttpOnly, un anno. */
function assicuraPartecipante(request: FastifyRequest, reply: FastifyReply): string {
  const esistente = partecipanteDi(request);
  if (esistente) return esistente;
  const nuovo = randomBytes(18).toString('base64url');
  void reply.header('set-cookie', `${COOKIE}=${nuovo}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${config.REDIRECT_URL.startsWith('https:') ? '; Secure' : ''}`);
  return nuovo;
}

/* Gettone "istante.casuale.firma": firmato col sale del servizio, legato alla votazione. */
function firma(qrId: string, istante: string, casuale: string): string {
  return createHmac('sha256', config.ANALYTICS_SALT).update(`vote:${qrId}:${istante}:${casuale}`).digest('base64url');
}
function nuovoGettone(qrId: string): string {
  const istante = Date.now().toString(36);
  const casuale = randomBytes(12).toString('base64url');
  return `${istante}.${casuale}.${firma(qrId, istante, casuale)}`;
}
/** Hash del gettone se è valido (firma giusta, non scaduto), altrimenti null. */
function verificaGettone(qrId: string, gettone: unknown): string | null {
  const parti = String(gettone ?? '').split('.');
  if (parti.length !== 3) return null;
  const [istante, casuale, f] = parti as [string, string, string];
  const atteso = Buffer.from(firma(qrId, istante, casuale));
  const dato = Buffer.from(f);
  if (atteso.length !== dato.length || !timingSafeEqual(atteso, dato)) return null;
  const quando = parseInt(istante, 36);
  if (!Number.isFinite(quando) || Date.now() - quando > GETTONE_VALIDO_MS || quando - Date.now() > 60_000) return null;
  return sha(String(gettone));
}

const leggi = (qr: QrRedirectConfig, visitatore: { paese?: string | null; acceptLanguage?: string | null }) =>
  voteEntroIlPiano(votePerVisitatore(parsePayload('denqrvote', qr.payload) as unknown as VoteData, visitatore), qr.vote ?? LIMITI_VOTE_PRUDENTI);

async function votiDelMese(orgId: string): Promise<number> {
  const r = await prisma.usageCounter.findUnique({ where: { orgId_metric_period: { orgId, metric: METRICA_VOTI, period: periodoMese() } }, select: { value: true } });
  return r?.value ?? 0;
}

/* Risultati per votazione, tenuti 2 secondi: durante un evento centinaia di telefoni li chiedono ogni 5 secondi. */
const RISULTATI = new Map<string, { quando: number; r: RisultatiVotazione }>();
async function risultatiDi(qrId: string, d: VoteData, fresco = false): Promise<RisultatiVotazione> {
  const c = RISULTATI.get(qrId);
  if (!fresco && c && Date.now() - c.quando < 2000) return c.r;
  const righe = await prisma.voteBallot.groupBy({ by: ['optionId'], where: { qrId }, _count: { _all: true } });
  const r = riepilogoVoti(d.opzioni, Object.fromEntries(righe.map((x) => [x.optionId, x._count._all])));
  RISULTATI.set(qrId, { quando: Date.now(), r });
  if (RISULTATI.size > 5000) RISULTATI.clear();
  return r;
}

/** Pagina pubblica: gettone nuovo a ogni apertura, cookie del partecipante, "hai già votato" e tetto mensile. */
export async function paginaVotazione(request: FastifyRequest, reply: FastifyReply, qr: QrRedirectConfig, shortCode: string, paese: string | null): Promise<string> {
  const d = leggi(qr, { paese, acceptLanguage: request.headers['accept-language'] });
  const partecipante = assicuraPartecipante(request, reply);
  const giaVotato = d.votoUnico !== false && !d.verificato ? Boolean(await prisma.voteBallot.findUnique({ where: { uniqueKey: `${qr.id}:p:${partecipante}` }, select: { id: true } })) : false;
  const limite = (qr.vote ?? LIMITI_VOTE_PRUDENTI).votiMese;
  const piena = limite !== null && (await votiDelMese(qr.orgId)) >= limite;
  const base = `${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}/vote`;
  return voteDocument(d, { votaUrl: base, risultatiUrl: `${base}/risultati`, codiceUrl: `${base}/codice`, gettone: nuovoGettone(qr.id), giaVotato, piena, firmaHref: config.APP_URL });
}

export function registraRotteVoto(app: FastifyInstance) {
  /* Il voto. Ordine dei controlli: votazione aperta, voto valido, gettone,
     limiti per rete, codice (verificati), tetto mensile (atomico), poi una
     riga nel database; il vincolo unico ferma i voti doppi anche se due
     richieste arrivano insieme. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/vote', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrvote') return reply.status(404).send({ ok: false });
    const ip = clientIp(request);
    const d = leggi(qr, { paese: (await lookupGeo(ip)).country, acceptLanguage: request.headers['accept-language'] });
    const t = voteTesti(d.lang);
    if (qr.status !== 'active' || statoVoto(d) !== 'attiva') return reply.status(409).send({ ok: false, messaggio: t.nonAttiva });

    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const esito = validaVoto(d, corpo);
    if (!esito.ok) return reply.status(422).send({ ok: false, errori: esito.errori });
    const gettone = verificaGettone(qr.id, corpo.gettone);
    if (!gettone) return reply.status(403).send({ ok: false, messaggio: t.scaduto });

    if (troppi(`v:${qr.id}:${ip}`, VOTI_AL_MINUTO, 60_000)) return reply.status(429).send({ ok: false, messaggio: t.troppi });
    const ipHash = hashRete(ip);
    if ((await prisma.voteBallot.count({ where: { qrId: qr.id, ipHash } })) >= VOTI_PER_RETE) return reply.status(429).send({ ok: false, messaggio: t.troppi });

    const { voto } = esito;
    let emailHash: string | null = null;
    let codiceId: string | null = null;
    if (d.verificato && voto.email && voto.codice) {
      emailHash = hashEmail(voto.email);
      if (troppi(`c:${qr.id}:${emailHash}`, TENTATIVI_CODICE, 30 * 60_000)) return reply.status(429).send({ ok: false, messaggio: t.troppiCodici });
      const codici = await prisma.voteCode.findMany({
        where: { qrId: qr.id, emailHash, usedAt: null, status: 'inviata', expiresAt: { gt: new Date() }, codeHash: { not: null } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, codeHash: true },
      });
      const giusto = codici.find((c) => c.codeHash === sha(`${c.id}:${voto.codice}`));
      if (!giusto) return reply.status(422).send({ ok: false, errori: { codice: t.codiceSbagliato } });
      codiceId = giusto.id;
    }

    const partecipante = assicuraPartecipante(request, reply);
    const uniqueKey = emailHash ? `${qr.id}:e:${emailHash}` : d.votoUnico !== false ? `${qr.id}:p:${partecipante}` : null;

    /* Tetto mensile dell'account: si incrementa solo se sotto il limite, in un'unica istruzione. */
    const limite = (qr.vote ?? LIMITI_VOTE_PRUDENTI).votiMese;
    const chiave = { orgId_metric_period: { orgId: qr.orgId, metric: METRICA_VOTI, period: periodoMese() } };
    await prisma.usageCounter.upsert({ where: chiave, create: { orgId: qr.orgId, metric: METRICA_VOTI, period: periodoMese(), value: 0 }, update: {} });
    const { count } = await prisma.usageCounter.updateMany({
      where: { orgId: qr.orgId, metric: METRICA_VOTI, period: periodoMese(), ...(limite !== null ? { value: { lt: limite } } : {}) },
      data: { value: { increment: 1 } },
    });
    if (count === 0) return reply.status(429).send({ ok: false, messaggio: t.piena });

    try {
      await prisma.voteBallot.create({
        data: {
          qrId: qr.id,
          orgId: qr.orgId,
          optionId: voto.opzione,
          participantKey: partecipante,
          ipHash,
          tokenHash: gettone,
          uniqueKey,
          name: voto.nome,
          email: d.anonimo === false ? voto.email : null,
          emailHash,
          verified: Boolean(emailHash),
          lang: d.lang ?? null,
        },
      });
    } catch (error) {
      /* Voto non salvato: il posto nel tetto mensile torna libero. */
      await prisma.usageCounter.updateMany({ where: { orgId: qr.orgId, metric: METRICA_VOTI, period: periodoMese(), value: { gt: 0 } }, data: { value: { decrement: 1 } } }).catch(() => undefined);
      if ((error as { code?: string }).code === 'P2002') {
        const doppio = String((error as { meta?: { target?: unknown } }).meta?.target ?? '').includes('uniqueKey');
        return reply.status(409).send({ ok: false, messaggio: doppio ? (emailHash ? t.giaVotatoEmail : t.giaVotatoTesto) : t.scaduto });
      }
      request.log.error({ error }, 'voto DenQr Vote non registrato');
      return reply.status(500).send({ ok: false, messaggio: t.fallito });
    }
    if (codiceId) await prisma.voteCode.update({ where: { id: codiceId }, data: { usedAt: new Date() } }).catch(() => undefined);
    return reply.header('cache-control', 'no-store').send({ ok: true, risultati: risultatiPubblici(d) ? await risultatiDi(qr.id, d, true) : null });
  });

  /* Risultati per chi ha votato o per chi guarda una votazione chiusa: solo se il proprietario li rende pubblici. */
  app.get<{ Params: { shortCode: string } }>('/:shortCode/vote/risultati', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrvote' || qr.status !== 'active') return reply.status(404).send({ ok: false });
    const d = leggi(qr, {});
    if (!risultatiPubblici(d)) return reply.status(403).send({ ok: false });
    return reply.header('cache-control', 'no-store').send({ ok: true, risultati: await risultatiDi(qr.id, d) });
  });

  /* Partecipante verificato: accoda la richiesta del codice (lo genera e lo manda l'API in pochi secondi). */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/vote/codice', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrvote') return reply.status(404).send({ ok: false });
    const ip = clientIp(request);
    const d = leggi(qr, { paese: (await lookupGeo(ip)).country, acceptLanguage: request.headers['accept-language'] });
    const t = voteTesti(d.lang);
    if (qr.status !== 'active' || statoVoto(d) !== 'attiva' || !d.verificato) return reply.status(409).send({ ok: false, messaggio: t.nonAttiva });
    const corpo = (request.body ?? {}) as Record<string, unknown>;
    if (!verificaGettone(qr.id, corpo.gettone)) return reply.status(403).send({ ok: false, messaggio: t.scaduto });
    const email = String(corpo.email ?? '').trim().toLowerCase().slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply.status(422).send({ ok: false, messaggio: t.emailSbagliata });

    const emailHash = hashEmail(email);
    if (troppi(`k:${ip}`, CODICI_PER_IP, 10 * 60_000)) return reply.status(429).send({ ok: false, messaggio: t.troppiCodici });
    const [giaVotato, perEmail, perVotazione] = await Promise.all([
      prisma.voteBallot.findUnique({ where: { uniqueKey: `${qr.id}:e:${emailHash}` }, select: { id: true } }),
      prisma.voteCode.count({ where: { qrId: qr.id, emailHash, createdAt: { gt: new Date(Date.now() - 15 * 60_000) } } }),
      prisma.voteCode.count({ where: { qrId: qr.id, createdAt: { gt: new Date(Date.now() - 60 * 60_000) } } }),
    ]);
    if (giaVotato) return reply.status(409).send({ ok: false, messaggio: t.giaVotatoEmail });
    if (perEmail >= CODICI_PER_EMAIL || perVotazione >= CODICI_ORA_PER_VOTAZIONE) return reply.status(429).send({ ok: false, messaggio: t.troppiCodici });

    await prisma.voteCode.create({
      data: { qrId: qr.id, email, emailHash, lang: d.lang ?? null, expiresAt: new Date(Date.now() + CODICE_VALIDO_MS), ipHash: hashRete(ip) },
    });
    return reply.send({ ok: true });
  });
}
