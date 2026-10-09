import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import { AppError, ErrorCode, PAGE_BLOCK_INFO, PAGE_SOCIAL_INFO, parsePayload, type DenqrPageData, type PageBlockKind, type PageSocial } from '@qrv/core';
import { prisma } from '@qrv/db';
import { recordPageEvent, recordScan } from './analytics.js';
import { config } from './config.js';
import { brandingPage } from './pages/branding.js';
import { lookupGeo } from './geoip.js';
import { segnalaErrore } from './sentry.js';
import { cache, loadQrConfig, resolveQr, shortCodeDaSlug, watchInvalidations } from './resolver.js';
import { icsText, paginaDenqr, renderHosted, vcfText } from './pages/hosted/index.js';
import {
  expiredPage,
  fileNonDisponibilePage,
  notFoundPage,
  notStartedPage,
  passwordPage,
  pausedPage,
  scanLimitPage,
} from './pages/states.js';

/**
 * Servizio di redirect: un solo compito, farlo bene e in fretta.
 *
 *   GET /:shortCode
 *     → lookup QR (cache calda: Redis/in-memory, altrimenti Postgres)
 *     → controlli (attivo, finestra, password, limite scansioni)
 *     → rules engine (Smart URL)
 *     → redirect 302, oppure pagina di stato
 *     → evento di scansione registrato in modo asincrono (non blocca la risposta)
 */
export async function buildRedirectServer(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: 'info' },
    trustProxy: true,
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true });

  /* La pagina di sblocco invia la password con un normale <form method="POST">,
     cioè `application/x-www-form-urlencoded`. Fastify di suo legge solo JSON:
     senza questo parser la richiesta veniva rifiutata (415) prima ancora di
     controllare la password, e l'utente vedeva "errore interno". */
  app.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string', bodyLimit: 4096 },
    (_request, body, done) => {
      done(null, Object.fromEntries(new URLSearchParams(body as string)));
    },
  );

  app.get('/health', async () => ({
    status: 'ok',
    cache: cache.driver,
    timestamp: new Date().toISOString(),
  }));

  const handler = async (
    request: FastifyRequest<{ Params: { shortCode: string }; Querystring: { password?: string }; Body?: { password?: string } }>,
    reply: FastifyReply,
  ) => {
    const shortCode = request.params.shortCode;
    const password = request.body?.password ?? request.query.password;

    const ip = clientIp(request);
    const userAgent = request.headers['user-agent'] ?? '';
    const language = (request.headers['accept-language'] ?? '').split(',')[0]?.trim() || null;
    const device = deviceKind(userAgent);
    const os = osName(userAgent);

    /* Il lookup geografico serve *prima* di decidere la destinazione, non
       solo dopo per le statistiche: le regole Smart URL su paese, città e
       geo-fencing si valutano qui. Prima passavamo `ip` (con un cast che
       zittiva il tipo sbagliato) e il motore riceveva sempre paese nullo,
       quindi nessuna regola geografica poteva scattare. Senza
       `GEOIP_MMDB_PATH` il lookup torna vuoto in un istante e le regole
       geografiche semplicemente non corrispondono. */
    const geo = await lookupGeo(ip);

    let outcome;
    try {
      outcome = await resolveQr(shortCode, {
        country: geo.country,
        region: geo.region,
        city: geo.city,
        latitude: geo.latitude,
        longitude: geo.longitude,
        language,
        device,
        os,
        password,
      });
    } catch (error) {
      if (error instanceof AppError && error.code === ErrorCode.QR_PASSWORD_INVALID) {
        return reply
          .status(401)
          .type('text/html; charset=utf-8')
          .send(passwordPage(shortCode, 'Password non corretta. Riprova.'));
      }
      throw error;
    }

    if (!outcome) {
      return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage());
    }

    switch (outcome.kind) {
      case 'password-required':
        return reply.type('text/html; charset=utf-8').send(passwordPage(shortCode));

      case 'not-started':
        return reply.status(403).type('text/html; charset=utf-8').send(notStartedPage());

      case 'paused':
        return reply.status(403).type('text/html; charset=utf-8').send(pausedPage());

      case 'scan-limit-reached':
        return reply.status(403).type('text/html; charset=utf-8').send(scanLimitPage());

      case 'expired':
        if (outcome.fallbackUrl) {
          void recordScan({
            qrId: outcome.qr.id,
            orgId: outcome.qr.orgId,
            shortCode,
            ip,
            userAgent,
            utm: outcome.qr.utm,
          });
          return reply.redirect(outcome.fallbackUrl, 302);
        }
        return reply.status(410).type('text/html; charset=utf-8').send(expiredPage());

      case 'redirect':
        // Rispondiamo SUBITO: l'evento si registra dopo, senza rallentare l'utente.
        // Piano Free: due secondi di marchio DenQr prima della destinazione.
        if (outcome.qr.planCode === 'free') {
          void reply
            .header('cache-control', 'no-store')
            .type('text/html; charset=utf-8')
            .send(brandingPage(outcome.url, config.APP_URL));
        } else {
          void reply.redirect(outcome.url, 302);
        }
        void recordScan({
          qrId: outcome.qr.id,
          orgId: outcome.qr.orgId,
          shortCode,
          ip,
          userAgent,
          referrer: request.headers.referer,
          utm: outcome.qr.utm,
        });
        return;

      case 'hosted': {
        // Pagina pubblica generata dalla piattaforma: vCard, Più Links,
        // File, Evento, App Store. Per alcuni casi (download diretto,
        // negozio riconosciuto dal dispositivo) il renderer chiede un
        // redirect invece della pagina.
        void recordScan({
          qrId: outcome.qr.id,
          orgId: outcome.qr.orgId,
          shortCode,
          ip,
          userAgent,
          referrer: request.headers.referer,
          utm: outcome.qr.utm,
        });
        /* QR File/PDF/Immagine/MP3/Video: se il file è stato eliminato (piano
           Free scaduto) si dice chiaramente, invece di una pagina rotta. */
        const idFile = (outcome.qr.payload as { fileId?: unknown } | null)?.fileId;
        if (typeof idFile === 'string' && idFile && TIPI_CON_FILE.has(outcome.qr.type) && !(await fileEsiste(idFile))) {
          return reply.status(410).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(fileNonDisponibilePage());
        }
        if (outcome.qr.type === 'denqrpage') {
          void recordPageEvent({ qrId: outcome.qr.id, orgId: outcome.qr.orgId, shortCode, ip, userAgent, kind: 'view', source: 'qr' });
        }
        const esito = renderHosted(outcome.qr, { shortCode, os });
        if ('redirect' in esito) return reply.redirect(esito.redirect, 302);
        return reply
          .type('text/html; charset=utf-8')
          .header('cache-control', 'no-store')
          .send(esito.html);
      }
    }
  };

  /* DenQr Page con il nome scelto dall'utente: `denqr.com/p/<nome>` arriva
     qui (il sito la inoltra) e mostra la stessa pagina del QR. Non è una
     scansione: chi apre il link non ha inquadrato il codice, quindi non si
     registra niente. Se la pagina non è visibile così com'è (in pausa,
     scaduta, con password…) si passa dal link del QR, che sa mostrare lo
     stato giusto. */
  app.get<{ Params: { slug: string } }>('/p/:slug', async (request, reply) => {
    const slug = request.params.slug.toLowerCase();
    const shortCode = /^[a-z0-9-]{3,40}$/.test(slug) ? await shortCodeDaSlug(slug) : null;
    const outcome = shortCode ? await resolveQr(shortCode, {}).catch(() => null) : null;
    if (!shortCode || !outcome) {
      return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage());
    }
    if (outcome.kind !== 'hosted' || outcome.qr.type !== 'denqrpage') {
      return reply.redirect(`${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}`, 302);
    }
    const dati = parsePayload('denqrpage', outcome.qr.payload) as unknown as DenqrPageData;
    void recordPageEvent({
      qrId: outcome.qr.id,
      orgId: outcome.qr.orgId,
      shortCode,
      ip: ipVisitatorePagina(request),
      userAgent: request.headers['user-agent'] ?? '',
      kind: 'view',
      source: 'link',
    });
    return reply
      .type('text/html; charset=utf-8')
      .header('cache-control', 'no-store')
      .send(paginaDenqr(dati, shortCode, `${config.APP_URL.replace(/\/$/, '')}/p/${slug}`));
  });

  /* Tocco su un pulsante di una DenQr Page (`sendBeacon` dalla pagina).
     L'etichetta non si prende da chi chiama ma dal contenuto salvato: così
     nelle statistiche compare solo quello che c'è davvero sulla pagina. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/clic', async (request, reply) => {
    reply.status(204);
    let blocco = '';
    try {
      const corpo = typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
      blocco = String((corpo as { b?: unknown } | null)?.b ?? '').slice(0, 60);
    } catch {
      return reply.send();
    }
    const qr = blocco ? await loadQrConfig(request.params.shortCode).catch(() => null) : null;
    if (!qr || qr.type !== 'denqrpage' || qr.status !== 'active') return reply.send();
    const dati = parsePayload('denqrpage', qr.payload) as unknown as DenqrPageData;
    const voce = descriviBlocco(dati, blocco);
    if (!voce) return reply.send();
    void recordPageEvent({
      qrId: qr.id,
      orgId: qr.orgId,
      shortCode: request.params.shortCode,
      ip: clientIp(request),
      userAgent: request.headers['user-agent'] ?? '',
      kind: 'click',
      blockId: blocco,
      blockLabel: voce.label,
      blockKind: voce.kind,
    });
    return reply.send();
  });

  app.get('/:shortCode', handler);
  app.post('/:shortCode', handler); // submit del form password

  /* File scaricabili dalle pagine ospitate. Passano dalla stessa cache del
     redirect e non contano come scansione: sono un secondo tocco sulla
     pagina già aperta, non una nuova inquadratura del codice. Un data URI
     non basterebbe: iOS Safari non apre i .vcf/.ics inline, vuole una
     risposta HTTP col content-type giusto. */
  app.get<{ Params: { shortCode: string } }>('/:shortCode/contatto.vcf', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode);
    const testo = qr && qr.status === 'active' ? vcfText(qr) : null;
    if (!testo) return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage());
    return reply
      .type('text/vcard; charset=utf-8')
      .header('content-disposition', 'attachment; filename="contatto.vcf"')
      .header('cache-control', 'no-store')
      .send(testo);
  });

  app.get<{ Params: { shortCode: string } }>('/:shortCode/evento.ics', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode);
    const testo = qr && qr.status === 'active' ? icsText(qr) : null;
    if (!testo) return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage());
    return reply
      .type('text/calendar; charset=utf-8')
      .header('content-disposition', 'attachment; filename="evento.ics"')
      .header('cache-control', 'no-store')
      .send(testo);
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      request.log.warn({ err: error }, error.message);
      return reply.status(error.status).send({ error: { code: error.code, message: error.message } });
    }
    // Errori del client segnalati da Fastify (formato non supportato, corpo
    // troppo grande, JSON rotto…): si rispondono col loro codice, non come 500.
    const status = (error as { statusCode?: number }).statusCode;
    if (status && status >= 400 && status < 500) {
      request.log.warn({ err: error }, 'richiesta non valida');
      return reply.status(status).send({ error: { code: 'BAD_REQUEST', message: 'Richiesta non valida' } });
    }
    request.log.error({ err: error }, 'errore non gestito nel redirect');
    segnalaErrore(error, { url: request.url, method: request.method });
    return reply.status(500).send({ error: { code: 'INTERNAL', message: 'Errore interno' } });
  });

  await watchInvalidations();

  return app;
}

function clientIp(request: { headers: Record<string, unknown>; ip: string }): string {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0]!.trim();
  return request.ip;
}

function deviceKind(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobi|iphone|android/.test(ua)) return 'mobile';
  return 'desktop';
}

function osName(userAgent: string): string | null {
  const ua = userAgent.toLowerCase();
  if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS';
  if (ua.includes('android')) return 'Android';
  if (ua.includes('mac os')) return 'macOS';
  if (ua.includes('windows')) return 'Windows';
  if (ua.includes('linux')) return 'Linux';
  return null;
}

const ETICHETTA_CONTATTO: Record<string, string> = {
  phone: 'Telefono', whatsapp: 'WhatsApp', email: 'Email', website: 'Sito web', address: 'Indirizzo',
};

/** Nome leggibile del pulsante toccato, `null` se non esiste sulla pagina. */
function descriviBlocco(d: DenqrPageData, id: string): { label: string; kind: string } | null {
  if (id === 'salva') return { label: 'Salva contatto', kind: 'salva' };
  if (id.startsWith('social:')) {
    const rete = id.slice(7) as PageSocial;
    return d.socials?.[rete] ? { label: PAGE_SOCIAL_INFO[rete]?.nome ?? rete, kind: 'social' } : null;
  }
  if (id.startsWith('contatto:')) {
    const campo = id.slice(9);
    const etichetta = ETICHETTA_CONTATTO[campo];
    return etichetta && (d as unknown as Record<string, string | undefined>)[campo] ? { label: etichetta, kind: 'contatto' } : null;
  }
  const attivi = (d.blocks ?? []).filter((b) => b && b.enabled !== false && (b.value ?? '').trim());
  const b = attivi.find((x, i) => (x.id ?? String(i)) === id);
  if (!b) return null;
  const info = PAGE_BLOCK_INFO[b.kind as PageBlockKind];
  return { label: b.label?.trim() || info?.etichetta || 'Link', kind: b.kind };
}

/**
 * Su `/p/<nome>` la richiesta arriva dal sito, non dal visitatore: il sito
 * mette l'indirizzo vero in `x-denqr-ip`. Vale solo per le statistiche della
 * pagina (paese), quindi basta controllare che sia un indirizzo plausibile.
 */
function ipVisitatorePagina(request: { headers: Record<string, unknown>; ip: string }): string {
  const dichiarato = request.headers['x-denqr-ip'];
  if (typeof dichiarato === 'string' && /^[0-9a-f.:]{3,45}$/i.test(dichiarato.trim())) return dichiarato.trim();
  return clientIp(request);
}

const TIPI_CON_FILE = new Set(['file', 'pdf', 'image', 'mp3', 'video']);

/** Il file esiste ancora? In dubbio (database lento o giù) si risponde sì. */
async function fileEsiste(id: string): Promise<boolean> {
  try {
    return Boolean(await prisma.uploadedFile.findUnique({ where: { id }, select: { id: true } }));
  } catch {
    return true;
  }
}
