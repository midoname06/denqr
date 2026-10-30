import { createHash, randomBytes } from 'node:crypto';
import { linguaBrowser, linguaDa, type Lingua } from './lingua.js';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import { AppError, ErrorCode, PAGE_BLOCK_INFO, PAGE_SOCIAL_INFO, denqrFormChiusoDocument, denqrFormGrazieDocument, esitoQuizHtml, LIMITI_IDEALAB_PRUDENTI, LIMITI_QUIZ_PRUDENTI, QUIZ_LIMITI, correggiQuiz, quizEntroIlPiano, quizPerVisitatore, quizTesti, type QuizData, estrattoIdea, idealabComeModulo, LIMITI_LOST_PRUDENTI, lostChiusoDocument, lostEntroIlPiano, lostPerVisitatore, lostTesti, validaMessaggioLost, type LostData, idealabEntroIlPiano, idealabImpostazioni, idealabPerVisitatore, idealabTesti, validaIdea, moduloChiuso, testiChiusura, parsePayload, validaRisposte, valutaQuiz, type DenqrFormData, type EsitoQuiz, type DenqrPageData, type IdeaLabData, type PageBlockKind, type PageSocial } from '@qrv/core';
import { prisma } from '@qrv/db';
import { recordFormSubmission, recordIdea, recordPageEvent, recordScan } from './analytics.js';
import { config } from './config.js';
import { brandingPage } from './pages/branding.js';
import { lookupGeo } from './geoip.js';
import { segnalaErrore } from './sentry.js';
import { cache, loadQrConfig, resolveQr, shortCodeDaSlug, watchInvalidations } from './resolver.js';
import { paginaVotazione, registraRotteVoto } from './votazioni.js';
import { icsText, laboratorioIdee, moduloDenqr, paginaDenqr, paginaOggetto, renderHosted, vcfText } from './pages/hosted/index.js';
import type { InfoFile } from './pages/hosted/file.js';
import { immagine } from './pages/hosted/shared.js';
import {
  expiredPage,
  fileNonDisponibilePage,
  eliminatoPage,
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

/**
 * Lingua della pagina "QR eliminato": quella del modulo o del proprietario se
 * il QR è ancora nel cestino, altrimenti quella del browser di chi scansiona.
 */
async function linguaEliminato(shortCode: string | null, acceptLanguage: string | undefined): Promise<Lingua> {
  const qr = shortCode ? await loadQrConfig(shortCode).catch(() => null) : null;
  if (!qr) return linguaBrowser(acceptLanguage);
  const linguaModulo = qr.type === 'denqrform' ? (qr.payload as { lang?: string } | null)?.lang : undefined;
  return linguaDa(linguaModulo || qr.ownerLocale);
}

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
  /* Le chiavi ripetute (caselle multiple di DenQr Form) diventano un elenco:
     `Object.fromEntries` teneva solo l'ultima. Limite alzato per i moduli. */
  app.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string', bodyLimit: 64 * 1024 },
    (_request, body, done) => {
      const out: Record<string, string | string[]> = {};
      for (const [k, v] of new URLSearchParams(body as string)) {
        const prima = out[k];
        out[k] = prima === undefined ? v : Array.isArray(prima) ? [...prima, v] : [prima, v];
      }
      done(null, out);
    },
  );

  app.get('/health', async () => ({
    status: 'ok',
    cache: cache.driver,
    timestamp: new Date().toISOString(),
  }));

  /* Paese di chi sta guardando, dall'IP: serve ai campi telefono dei builder
     (bandiera e prefisso preselezionati). Non salva nulla e non risponde
     con l'IP: solo il codice ISO, o null se il database non lo conosce. */
  app.get('/geo/paese', async (request, reply) => {
    const geo = await lookupGeo(clientIp(request));
    reply.header('Cache-Control', 'private, max-age=3600');
    return { country: geo.country };
  });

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
          .send(passwordPage(shortCode, 'Password non corretta. Riprova.', linguaDa((await loadQrConfig(shortCode).catch(() => null))?.ownerLocale)));
      }
      throw error;
    }

    if (!outcome) {
      const l = await linguaEliminato(shortCode, request.headers['accept-language']);
      return reply.status(404).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(eliminatoPage(config.APP_URL, l));
    }

    /* Pagine di stato nella lingua dell'account di chi ha creato il QR. */
    const l = linguaDa(outcome.qr.ownerLocale);
    switch (outcome.kind) {
      case 'password-required':
        return reply.type('text/html; charset=utf-8').send(passwordPage(shortCode, undefined, l));

      case 'not-started':
        return reply.status(403).type('text/html; charset=utf-8').send(notStartedPage(l));

      case 'paused':
        return reply.status(403).type('text/html; charset=utf-8').send(pausedPage(l));

      case 'scan-limit-reached':
        return reply.status(403).type('text/html; charset=utf-8').send(scanLimitPage(l));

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
        return reply.status(410).type('text/html; charset=utf-8').send(expiredPage(l));

      case 'redirect':
        // Rispondiamo SUBITO: l'evento si registra dopo, senza rallentare l'utente.
        // Piano Free: due secondi di marchio DenQr prima della destinazione.
        if (outcome.qr.planCode === 'free') {
          void reply
            .header('cache-control', 'no-store')
            .type('text/html; charset=utf-8')
            .send(brandingPage(outcome.url, config.APP_URL, l));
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
        const info = typeof idFile === 'string' && idFile && TIPI_CON_FILE.has(outcome.qr.type) ? await infoFile(idFile) : undefined;
        if (info === null) {
          return reply.status(410).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(fileNonDisponibilePage(l));
        }
        if (outcome.qr.type === 'denqrpage') {
          void recordPageEvent({ qrId: outcome.qr.id, orgId: outcome.qr.orgId, shortCode, ip, userAgent, kind: 'view', source: 'qr' });
        }
        /* DenQr Vote: la pagina ha bisogno del cookie del partecipante e di un gettone nuovo (vedi votazioni.ts). */
        if (outcome.qr.type === 'denqrvote') {
          const html = await paginaVotazione(request, reply, outcome.qr, shortCode, geo.country);
          return reply.type('text/html; charset=utf-8').header('cache-control', 'no-store').send(html);
        }
        const esito = renderHosted(outcome.qr, { shortCode, os, paese: geo.country, file: info ?? null, acceptLanguage: request.headers['accept-language'] });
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
      const l = await linguaEliminato(shortCode, request.headers['accept-language']);
      return reply.status(404).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(eliminatoPage(config.APP_URL, l));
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
      .send(paginaDenqr(dati, shortCode, `${config.APP_URL.replace(/\/$/, '')}/p/${slug}`, outcome.qr.ownerLocale));
  });

  /* DenQr Form con il nome scelto: `denqr.com/f/<nome>` (inoltrata dal sito).
     Stessa pagina del QR; l'invio delle risposte va comunque a
     `/<codice>/risposta` (il CORS del redirect lo consente già). Non è una scansione. */
  app.get<{ Params: { slug: string } }>('/f/:slug', async (request, reply) => {
    const slug = request.params.slug.toLowerCase();
    const shortCode = /^[a-z0-9-]{3,40}$/.test(slug) ? await shortCodeDaSlug(slug) : null;
    const outcome = shortCode ? await resolveQr(shortCode, {}).catch(() => null) : null;
    if (!shortCode || !outcome) {
      const l = await linguaEliminato(shortCode, request.headers['accept-language']);
      return reply.status(404).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(eliminatoPage(config.APP_URL, l));
    }
    if (outcome.kind !== 'hosted' || outcome.qr.type !== 'denqrform') {
      return reply.redirect(`${config.REDIRECT_URL.replace(/\/$/, '')}/${encodeURIComponent(shortCode)}`, 302);
    }
    const dati = parsePayload('denqrform', outcome.qr.payload) as unknown as DenqrFormData;
    return reply
      .type('text/html; charset=utf-8')
      .header('cache-control', 'no-store')
      .send(moduloDenqr(dati, shortCode, `${config.APP_URL.replace(/\/$/, '')}/f/${slug}`, (await lookupGeo(clientIp(request))).country, outcome.qr.ownerLocale));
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

  /* DenQr Form: invio delle risposte. JSON dal modulo (fetch) oppure invio
     classico senza JavaScript (`f_<id>`). Le risposte le controlla
     `validaRisposte` di @qrv/core, la stessa regola del browser. Il campo
     trappola `sito` pieno = bot: si finge un invio riuscito. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/risposta', async (request, reply) => {
    const shortCode = request.params.shortCode;
    const json = (request.headers['content-type'] ?? '').includes('application/json');
    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const errore = (status: number, messaggio: string) =>
      json
        ? reply.status(status).send({ ok: false, messaggio })
        : reply.status(status).type('text/html; charset=utf-8').send(notFoundPage(linguaBrowser(request.headers['accept-language'])));

    const qr = await loadQrConfig(shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrform') return errore(404, 'Modulo non trovato.');
    if (qr.status !== 'active') return errore(410, 'Questo modulo non accetta più risposte.');

    const ip = clientIp(request);
    if (troppiInvii(`${qr.id}:${ip}`)) return errore(429, 'Hai inviato troppe risposte. Riprova tra qualche minuto.');

    const letti = parsePayload('denqrform', qr.payload) as unknown as DenqrFormData;
    /* Messaggi d'errore e "grazie" nella lingua del modulo, o del proprietario per i moduli vecchi. */
    const dati: DenqrFormData = letti.lang ? letti : { ...letti, lang: qr.ownerLocale as DenqrFormData['lang'] };
    /* Modulo chiuso dal proprietario: chi l'aveva aperto prima della scadenza vede il messaggio di chiusura. */
    if (moduloChiuso(dati)) {
      const messaggio = testiChiusura(dati).testo;
      return json
        ? reply.status(410).send({ ok: false, messaggio })
        : reply.status(410).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(denqrFormChiusoDocument(dati, { imageUrl: immagine, firmaHref: config.APP_URL }));
    }
    const grazie = (esitoQuiz: EsitoQuiz | null = null) =>
      json
        ? reply.send({ ok: true, ...(esitoQuiz && dati.quizShowResult !== false ? { esito: esitoQuiz } : {}) })
        : reply
            .type('text/html; charset=utf-8')
            .header('cache-control', 'no-store')
            .send(denqrFormGrazieDocument(dati, { imageUrl: immagine, firmaHref: config.APP_URL, esitoHtml: esitoQuizHtml(dati, esitoQuiz) }));

    if (String(corpo.sito ?? '').trim()) return grazie();

    let input: Record<string, unknown> = {};
    if (json) {
      const r = corpo.risposte;
      input = r && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, unknown>) : {};
    } else {
      for (const [k, v] of Object.entries(corpo)) if (k.startsWith('f_')) input[k.slice(2)] = v;
    }

    const esito = validaRisposte(dati, input);
    if (!esito.ok) {
      if (json) return reply.status(422).send({ ok: false, errori: esito.errori });
      return reply
        .status(422)
        .type('text/html; charset=utf-8')
        .header('cache-control', 'no-store')
        .send(moduloDenqr(dati, shortCode, undefined, (await lookupGeo(clientIp(request))).country, qr.ownerLocale));
    }

    const quiz = valutaQuiz(dati, esito.risposte);
    try {
      await recordFormSubmission({
        score: quiz?.punti ?? null,
        scoreMax: quiz?.totale ?? null,
        notificare: Boolean(dati.notify),
        qrId: qr.id,
        orgId: qr.orgId,
        ip,
        userAgent: request.headers['user-agent'] ?? '',
        source: request.headers.referer?.includes('/f/') ? 'link' : 'qr',
        answers: esito.risposte,
      });
    } catch (error) {
      request.log.error({ error, shortCode }, 'risposta modulo non salvata');
      return errore(500, 'Invio non riuscito. Riprova tra poco.');
    }
    return grazie(quiz);
  });

  /* DenQr IdeaLab: invio di un'idea. Stesse regole dell'invio di un modulo
     (JSON o invio classico, campo trappola, 10 invii ogni 10 minuti per
     indirizzo); l'idea si salva come "nuova". Con l'invio anonimo i dati
     identificativi non arrivano nemmeno al database (li scarta `validaIdea`). */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/idea', async (request, reply) => {
    const shortCode = request.params.shortCode;
    const json = (request.headers['content-type'] ?? '').includes('application/json');
    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const errore = (status: number, messaggio: string) =>
      json
        ? reply.status(status).send({ ok: false, messaggio })
        : reply.status(status).type('text/html; charset=utf-8').send(notFoundPage(linguaBrowser(request.headers['accept-language'])));

    const qr = await loadQrConfig(shortCode).catch(() => null);
    if (!qr || qr.type !== 'idealab') return errore(404, 'Laboratorio non trovato.');
    /* Testi fissi, errori e "grazie" nella lingua di chi invia (la stessa della pagina che ha visto). */
    const ip = clientIp(request);
    const visitatore = { paese: (await lookupGeo(ip)).country, acceptLanguage: request.headers['accept-language'] };
    /* Solo ciò che il piano consente (dopo un cambio di piano le impostazioni salvate restano, ma valgono queste). */
    const limiti = qr.idealab ?? LIMITI_IDEALAB_PRUDENTI;
    const dati = idealabEntroIlPiano(idealabPerVisitatore(parsePayload('idealab', qr.payload) as unknown as IdeaLabData, visitatore), limiti);
    const t = idealabTesti(dati.lang);
    if (qr.status !== 'active') return errore(410, t.chiuso);

    if (troppiInvii(`${qr.id}:${ip}`)) return errore(429, t.troppeIdee);
    /* Anti-abuso per laboratorio, anche sui piani con idee illimitate: oltre IDEE_ORA_PER_LAB in un'ora da tutti i visitatori si aspetta. */
    if (troppiInvii(`lab:${qr.id}`, IDEE_ORA_PER_LAB, 60 * 60 * 1000)) return errore(429, t.troppeIdee);

    const grazie = () =>
      json
        ? reply.send({ ok: true })
        : reply
            .type('text/html; charset=utf-8')
            .header('cache-control', 'no-store')
            .send(denqrFormGrazieDocument(idealabComeModulo(dati), { imageUrl: immagine, firmaHref: config.APP_URL }));

    if (String(corpo.sito ?? '').trim()) return grazie();

    let input: Record<string, unknown> = {};
    if (json) {
      const r = corpo.risposte;
      input = r && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, unknown>) : {};
    } else {
      for (const [k, v] of Object.entries(corpo)) if (k.startsWith('f_')) input[k.slice(2)] = v;
    }

    const esito = validaIdea(dati, input);
    if (!esito.ok) {
      if (json) return reply.status(422).send({ ok: false, errori: esito.errori });
      return reply.status(422).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(laboratorioIdee(dati, shortCode));
    }

    /* Idee del mese per tutto l'account: oltre il limite del piano non se ne ricevono altre fino al mese dopo. */
    const periodo = periodoMese();
    if (limiti.ideeMese !== null) {
      const ricevute = await prisma.usageCounter.findUnique({ where: { orgId_metric_period: { orgId: qr.orgId, metric: METRICA_IDEE, period: periodo } }, select: { value: true } });
      if ((ricevute?.value ?? 0) >= limiti.ideeMese) return errore(429, t.pieno);
    }

    try {
      const { idea } = esito;
      /* Conferma via email solo con consenso, se il proprietario la vuole e il
         piano include le email, e non più di qualche volta al giorno per lo
         stesso indirizzo: il modulo è pubblico e non deve diventare un modo
         per tempestare qualcuno di email. */
      const confermare = limiti.emailMese !== 0 && idea.wantsUpdates && idealabImpostazioni(dati).confirmEmail && idea.email != null && !(await troppeConferme(idea.email));
      await recordIdea({ qrId: qr.id, orgId: qr.orgId, source: 'qr', ...idea, lang: dati.lang ?? null, confermare });
      await prisma.usageCounter
        .upsert({
          where: { orgId_metric_period: { orgId: qr.orgId, metric: METRICA_IDEE, period: periodo } },
          create: { orgId: qr.orgId, metric: METRICA_IDEE, period: periodo, value: 1 },
          update: { value: { increment: 1 } },
        })
        .catch((error) => request.log.error({ error, shortCode }, 'contatore idee non aggiornato'));
    } catch (error) {
      request.log.error({ error, shortCode }, 'idea non salvata');
      return errore(500, t.fallito);
    }
    return grazie();
  });

  /* DenQr Lost: chi ha trovato un oggetto scrive al proprietario. Il
     messaggio si salva sempre (anche oltre il tetto di email del piano: lì si
     ferma solo l'email, che manda l'API); chi scrive non riceve mai dati del
     proprietario. Anti-spam: campo trappola, testo controllato sul server,
     MESSAGGI_LOST_PER_IP ogni 10 minuti per indirizzo e oggetto (in memoria
     e sul database, così vale su tutte le istanze), un tetto orario per
     oggetto e lo stesso testo dalla stessa rete salvato una volta sola. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/lost/messaggio', async (request, reply) => {
    const shortCode = request.params.shortCode;
    const json = (request.headers['content-type'] ?? '').includes('application/json');
    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const ip = clientIp(request);
    const visitatore = { paese: (await lookupGeo(ip)).country, acceptLanguage: request.headers['accept-language'] };

    const qr = await loadQrConfig(shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrlost') {
      return json ? reply.status(404).send({ ok: false }) : reply.status(404).type('text/html; charset=utf-8').send(notFoundPage(linguaBrowser(request.headers['accept-language'])));
    }
    const dati = lostEntroIlPiano(lostPerVisitatore(parsePayload('denqrlost', qr.payload) as unknown as LostData, visitatore), qr.lost ?? LIMITI_LOST_PRUDENTI);
    const t = lostTesti(dati.lang);
    const html = (status: number, extra: { inviato?: boolean; errori?: Record<string, string> }) =>
      reply.status(status).type('text/html; charset=utf-8').header('cache-control', 'no-store').send(paginaOggetto(dati, shortCode, extra));
    const errore = (status: number, messaggio: string) => (json ? reply.status(status).send({ ok: false, messaggio }) : html(status, { errori: { invio: messaggio } }));
    const grazie = () => (json ? reply.send({ ok: true }) : html(200, { inviato: true }));

    if (qr.status !== 'active') {
      return json ? reply.status(410).send({ ok: false, messaggio: t.chiuso }) : reply.status(410).type('text/html; charset=utf-8').send(lostChiusoDocument(dati.lang));
    }
    /* Campo trappola compilato: un programma, non una persona. Risposta normale, nulla di salvato. */
    if (String(corpo.sito ?? '').trim()) return grazie();

    const esito = validaMessaggioLost(corpo, dati.lang);
    if (!esito.ok) return json ? reply.status(422).send({ ok: false, errori: esito.errori }) : html(422, { errori: esito.errori });

    if (troppiInvii(`lost:${qr.id}:${ip}`, MESSAGGI_LOST_PER_IP) || troppiInvii(`lost:${qr.id}`, MESSAGGI_LOST_ORA, 60 * 60 * 1000)) return errore(429, t.troppi);
    const ipHash = hashLost(ip);
    try {
      const [recentiIp, recentiOggetto, uguale] = await Promise.all([
        prisma.lostMessage.count({ where: { qrId: qr.id, ipHash, createdAt: { gt: new Date(Date.now() - FINESTRA_INVII_MS) } } }),
        prisma.lostMessage.count({ where: { qrId: qr.id, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } } }),
        prisma.lostMessage.findFirst({ where: { qrId: qr.id, ipHash, message: esito.messaggio.testo, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }, select: { id: true } }),
      ]);
      if (recentiIp >= MESSAGGI_LOST_PER_IP || recentiOggetto >= MESSAGGI_LOST_ORA) return errore(429, t.troppi);
      if (uguale) return grazie();
      await prisma.lostMessage.create({
        data: {
          qrId: qr.id,
          orgId: qr.orgId,
          name: esito.messaggio.nome,
          email: esito.messaggio.email,
          message: esito.messaggio.testo,
          lang: dati.lang ?? null,
          ipHash,
          /* Notifiche spente: niente da mandare. Il tetto mensile lo controlla l'API quando spedisce. */
          notifyStatus: dati.notify === false ? 'spenta' : 'in_coda',
        },
      });
    } catch (error) {
      request.log.error({ error, shortCode }, 'messaggio DenQr Lost non salvato');
      return errore(500, t.fallito);
    }
    return grazie();
  });

  /* DenQr IdeaLab, "Idee della community": le idee approvate e pubblicate,
     le più votate prima. Niente nomi né contatti: solo titolo, estratto,
     categoria e voti; `votata` dice se questo visitatore l'ha già votata. */
  app.get<{ Params: { shortCode: string } }>('/:shortCode/community', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'idealab' || qr.status !== 'active') return reply.status(404).send({ ok: false });
    const imp = idealabImpostazioni(idealabEntroIlPiano(parsePayload('idealab', qr.payload) as unknown as IdeaLabData, qr.idealab ?? LIMITI_IDEALAB_PRUDENTI));
    const idee = await prisma.idea.findMany({
      where: { qrId: qr.id, status: 'approvata', published: true },
      orderBy: [{ votesCount: 'desc' }, { createdAt: 'desc' }],
      take: 100,
      select: { id: true, title: true, description: true, category: true, votesCount: true },
    });
    const votante = votanteDi(request);
    const votate =
      imp.voting && votante && idee.length
        ? new Set((await prisma.ideaVote.findMany({ where: { voterKey: votante, ideaId: { in: idee.map((i) => i.id) } }, select: { ideaId: true } })).map((v) => v.ideaId))
        : new Set<string>();
    return reply.header('cache-control', 'no-store').send({
      voting: imp.voting,
      idee: idee.map((i) => ({
        id: i.id,
        titolo: i.title,
        estratto: estrattoIdea(i.description),
        categoria: imp.categoriesEnabled ? i.category : null,
        voti: Math.max(0, i.votesCount),
        votata: votate.has(i.id),
      })),
    });
  });

  /* DenQr IdeaLab: vota un'idea della community, o ritira il voto se c'era
     già. Chi vota non è registrato: lo riconosce un cookie casuale
     (HttpOnly, un anno) e il database tiene un solo voto per idea e cookie.
     Contro chi svuota i cookie per votare ancora: al massimo VOTI_PER_RETE
     voti per idea dalla stessa rete (IP con sale, mai in chiaro) e un limite
     di voti al minuto per indirizzo. Sono voti non verificati: limitano
     l'abuso, non lo rendono impossibile. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/voto', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'idealab' || qr.status !== 'active') return reply.status(404).send({ ok: false });
    /* Voti solo se il laboratorio li ha attivi e il piano li include. */
    const dati = idealabEntroIlPiano(parsePayload('idealab', qr.payload) as unknown as IdeaLabData, qr.idealab ?? LIMITI_IDEALAB_PRUDENTI);
    const t = idealabTesti(idealabPerVisitatore(dati, { paese: (await lookupGeo(clientIp(request))).country, acceptLanguage: request.headers['accept-language'] }).lang);
    if (!idealabImpostazioni(dati).voting) return reply.status(403).send({ ok: false, messaggio: t.votiChiusi });

    const ideaId = String((request.body as Record<string, unknown> | null)?.idea ?? '').slice(0, 40);
    const idea = ideaId
      ? await prisma.idea.findFirst({ where: { id: ideaId, qrId: qr.id, status: 'approvata', published: true }, select: { id: true } })
      : null;
    if (!idea) return reply.status(404).send({ ok: false, messaggio: t.votoNo });

    const ip = clientIp(request);
    if (troppiInvii(`voto:${qr.id}:${ip}`, VOTI_AL_MINUTO_PER_IP, 60 * 1000)) return reply.status(429).send({ ok: false, messaggio: t.troppiVoti });

    let votante = votanteDi(request);
    if (!votante) {
      votante = randomBytes(18).toString('base64url');
      void reply.header('set-cookie', `${COOKIE_VOTANTE}=${votante}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${config.REDIRECT_URL.startsWith('https:') ? '; Secure' : ''}`);
    }
    const conta = async () => Math.max(0, (await prisma.idea.findUnique({ where: { id: idea.id }, select: { votesCount: true } }))?.votesCount ?? 0);

    try {
      const gia = await prisma.ideaVote.findUnique({ where: { ideaId_voterKey: { ideaId: idea.id, voterKey: votante } }, select: { id: true } });
      if (gia) {
        const [, aggiornata] = await prisma.$transaction([
          prisma.ideaVote.delete({ where: { id: gia.id } }),
          prisma.idea.update({ where: { id: idea.id }, data: { votesCount: { decrement: 1 } }, select: { votesCount: true } }),
        ]);
        return reply.send({ ok: true, votata: false, voti: Math.max(0, aggiornata.votesCount) });
      }
      const ipHash = hashRete(ip);
      if ((await prisma.ideaVote.count({ where: { ideaId: idea.id, ipHash } })) >= VOTI_PER_RETE) {
        return reply.status(429).send({ ok: false, messaggio: t.troppiVoti });
      }
      const [, aggiornata] = await prisma.$transaction([
        prisma.ideaVote.create({ data: { ideaId: idea.id, qrId: qr.id, voterKey: votante, ipHash } }),
        prisma.idea.update({ where: { id: idea.id }, data: { votesCount: { increment: 1 } }, select: { votesCount: true } }),
      ]);
      return reply.send({ ok: true, votata: true, voti: aggiornata.votesCount });
    } catch (error) {
      /* Due clic quasi insieme: il vincolo unico ha già fatto il suo lavoro. */
      const codice = (error as { code?: string }).code;
      if (codice === 'P2002') return reply.send({ ok: true, votata: true, voti: await conta() });
      if (codice === 'P2025') return reply.send({ ok: true, votata: false, voti: await conta() });
      request.log.error({ error }, 'voto non registrato');
      return reply.status(500).send({ ok: false, messaggio: t.votoNo });
    }
  });

  /* DenQr Quiz, inizio di un tentativo. Il server segna l'ora d'inizio (la
     durata in classifica non arriva dal browser) e consegna un gettone
     casuale: senza quel gettone il tentativo non si può concludere, e si
     conclude una volta sola. Nome ed email sono facoltativi e, in forma
     anonima, non si salvano. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/quiz/inizio', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrquiz') return reply.status(404).send({ ok: false });
    const ip = clientIp(request);
    const visitatore = { paese: (await lookupGeo(ip)).country, acceptLanguage: request.headers['accept-language'] };
    const limiti = qr.quiz ?? LIMITI_QUIZ_PRUDENTI;
    const dati = quizEntroIlPiano(quizPerVisitatore(parsePayload('denqrquiz', qr.payload) as unknown as QuizData, visitatore), limiti);
    const t = quizTesti(dati.lang);
    if (qr.status !== 'active' || !dati.pubblicato || dati.domande.length === 0) return reply.status(409).send({ ok: false, messaggio: t.nonPubblicatoTesto });
    if (troppiInvii(`quiz:${qr.id}:${ip}`, TENTATIVI_QUIZ_PER_IP, FINESTRA_INVII_MS)) return reply.status(429).send({ ok: false, messaggio: t.troppi });
    if (await quizPieno(qr.orgId, limiti.partecipazioniMese)) return reply.status(429).send({ ok: false, messaggio: t.pieno });

    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const anonimo = corpo.anonimo === true;
    const nome = anonimo ? '' : String(corpo.nome ?? '').replace(/\s+/g, ' ').trim().slice(0, QUIZ_LIMITI.nome);
    const email = anonimo ? '' : String(corpo.email ?? '').trim().toLowerCase().slice(0, QUIZ_LIMITI.email);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply.status(422).send({ ok: false, messaggio: t.emailSbagliata });

    let partecipante = cookieDi(request, COOKIE_QUIZ);
    if (!partecipante) {
      partecipante = randomBytes(18).toString('base64url');
      void reply.header('set-cookie', `${COOKIE_QUIZ}=${partecipante}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${config.REDIRECT_URL.startsWith('https:') ? '; Secure' : ''}`);
    }
    const gettone = randomBytes(24).toString('base64url');
    try {
      const tentativo = await prisma.quizAttempt.create({
        data: {
          qrId: qr.id,
          orgId: qr.orgId,
          name: nome || null,
          email: email || null,
          anonymous: anonimo,
          showInLeaderboard: Boolean(dati.classifica) && corpo.classifica === true,
          participantKey: partecipante,
          ipHash: hashRete(ip),
          tokenHash: hashGettone(gettone),
          lang: dati.lang ?? null,
        },
        select: { id: true },
      });
      return reply.header('cache-control', 'no-store').send({ ok: true, tentativo: tentativo.id, gettone });
    } catch (error) {
      request.log.error({ error }, 'quiz: tentativo non creato');
      return reply.status(500).send({ ok: false, messaggio: t.fallito });
    }
  });

  /* DenQr Quiz, fine del tentativo: le risposte arrivano qui, il punteggio si
     calcola qui (le soluzioni non sono mai state nel browser) e solo adesso
     si restituiscono le risposte giuste. */
  app.post<{ Params: { shortCode: string } }>('/:shortCode/quiz/fine', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode).catch(() => null);
    if (!qr || qr.type !== 'denqrquiz') return reply.status(404).send({ ok: false });
    const ip = clientIp(request);
    const limiti = qr.quiz ?? LIMITI_QUIZ_PRUDENTI;
    const corpo = (request.body ?? {}) as Record<string, unknown>;
    const id = String(corpo.tentativo ?? '').slice(0, 40);
    const gettone = String(corpo.gettone ?? '').slice(0, 100);
    const tentativo = id && gettone ? await prisma.quizAttempt.findFirst({ where: { id, qrId: qr.id, tokenHash: hashGettone(gettone) } }) : null;
    /* Lingua del tentativo: quella che il partecipante ha visto all'inizio. */
    const base = parsePayload('denqrquiz', qr.payload) as unknown as QuizData;
    const dati = quizEntroIlPiano({ ...base, lang: (tentativo?.lang as QuizData['lang']) ?? base.lang }, limiti);
    const t = quizTesti(dati.lang);
    if (!tentativo) return reply.status(404).send({ ok: false, messaggio: t.fallito });
    if (tentativo.completedAt) return reply.status(409).send({ ok: false, messaggio: t.fallito });
    if (Date.now() - tentativo.createdAt.getTime() > DURATA_MAX_QUIZ_MS) return reply.status(410).send({ ok: false, messaggio: t.scaduto });
    if (troppiInvii(`quiz-fine:${qr.id}:${ip}`, TENTATIVI_QUIZ_PER_IP, FINESTRA_INVII_MS)) return reply.status(429).send({ ok: false, messaggio: t.troppi });
    if (await quizPieno(qr.orgId, limiti.partecipazioniMese)) return reply.status(429).send({ ok: false, messaggio: t.pieno });

    const esito = correggiQuiz(dati, corpo.risposte);
    const fine = new Date();
    const durata = fine.getTime() - tentativo.createdAt.getTime();
    /* Un tentativo concluso più in fretta di quanto serva a leggere le domande
       vale per il punteggio, non per la classifica. */
    const credibile = durata >= esito.totale * MS_MINIMI_PER_DOMANDA;
    const { count } = await prisma.quizAttempt.updateMany({
      where: { id: tentativo.id, completedAt: null },
      data: {
        completedAt: fine,
        durationMs: durata,
        score: esito.punti,
        maxScore: esito.totale,
        answers: esito.dettaglio.map((r) => ({ id: r.id, scelta: r.scelta, corretta: r.corretta, giusta: r.giusta })),
      },
    });
    if (count === 0) return reply.status(409).send({ ok: false, messaggio: t.fallito });
    await prisma.usageCounter
      .upsert({
        where: { orgId_metric_period: { orgId: qr.orgId, metric: METRICA_QUIZ, period: periodoMese() } },
        create: { orgId: qr.orgId, metric: METRICA_QUIZ, period: periodoMese(), value: 1 },
        update: { value: { increment: 1 } },
      })
      .catch((error) => request.log.error({ error }, 'contatore quiz non aggiornato'));

    let classifica: { voci: VoceClassifica[] } | null = null;
    if (dati.classifica) {
      if (tentativo.showInLeaderboard && credibile) await entraInClassifica(tentativo.id).catch((error) => request.log.error({ error }, 'classifica non aggiornata'));
      classifica = await classificaQuiz(qr.id, tentativo.participantKey).catch(() => null);
    }
    return reply.header('cache-control', 'no-store').send({
      ok: true,
      punti: esito.punti,
      totale: esito.totale,
      percentuale: esito.percentuale,
      dettaglio: esito.dettaglio.map((r) => ({ testo: r.testo, opzioni: r.opzioni, scelta: r.scelta, corretta: r.corretta, giusta: r.giusta })),
      classifica,
    });
  });

  registraRotteVoto(app);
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
    if (!testo) return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage(linguaBrowser(request.headers['accept-language'])));
    return reply
      .type('text/vcard; charset=utf-8')
      .header('content-disposition', 'attachment; filename="contatto.vcf"')
      .header('cache-control', 'no-store')
      .send(testo);
  });

  app.get<{ Params: { shortCode: string } }>('/:shortCode/evento.ics', async (request, reply) => {
    const qr = await loadQrConfig(request.params.shortCode);
    const testo = qr && qr.status === 'active' ? icsText(qr) : null;
    if (!testo) return reply.status(404).type('text/html; charset=utf-8').send(notFoundPage(linguaBrowser(request.headers['accept-language'])));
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
/**
 * Dati del file caricato per la pagina del QR "File" (tipo e peso).
 * `null` = il file non esiste più; `undefined` = database non raggiungibile,
 * e allora la pagina si mostra comunque, senza i dettagli.
 */
async function infoFile(id: string): Promise<InfoFile | null | undefined> {
  try {
    return await prisma.uploadedFile.findUnique({ where: { id }, select: { size: true, mimeType: true, originalName: true } });
  } catch {
    return undefined;
  }
}

/* Limite di invii per modulo e indirizzo: 10 ogni 10 minuti (i voti IdeaLab
   hanno un limite loro). In memoria: basta contro il riempimento automatico,
   senza tabelle in più. */
const INVII = new Map<string, number[]>();
const FINESTRA_INVII_MS = 10 * 60 * 1000;
function troppiInvii(chiave: string, limite = 10, finestraMs = FINESTRA_INVII_MS): boolean {
  const ora = Date.now();
  const recenti = (INVII.get(chiave) ?? []).filter((t) => ora - t < finestraMs);
  if (recenti.length >= limite) {
    INVII.set(chiave, recenti);
    return true;
  }
  recenti.push(ora);
  INVII.set(chiave, recenti);
  if (INVII.size > 50_000) INVII.clear();
  return false;
}

/* ------------------------------------------------------- DenQr IdeaLab -- */

const COOKIE_VOTANTE = 'dq_votante';
/** Voti per idea dalla stessa rete (un ufficio, una scuola): oltre, serve un'altra rete. */
const VOTI_PER_RETE = 15;
const VOTI_AL_MINUTO_PER_IP = 30;
/** Idee in un'ora per laboratorio, da tutti i visitatori: il tetto anti-abuso dei piani con idee illimitate. */
const IDEE_ORA_PER_LAB = 300;
/** Contatore mensile delle idee ricevute, lo stesso che legge l'API (`usage_counters`, periodo "AAAA-MM"). */
const METRICA_IDEE = 'idealab_ideas';
const periodoMese = (d = new Date()) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
/* ---------------------------------------------------------- DenQr Lost -- */

/** Messaggi ogni 10 minuti dallo stesso indirizzo, per oggetto. */
const MESSAGGI_LOST_PER_IP = 5;
/** Messaggi in un'ora per oggetto, da tutti i visitatori. */
const MESSAGGI_LOST_ORA = 60;

/** Rete di chi scrive: IP con il sale del servizio, mai in chiaro. */
function hashLost(ip: string): string {
  return createHash('sha256').update(`${config.ANALYTICS_SALT}:lost:${ip}`).digest('hex').slice(0, 32);
}

/* ---------------------------------------------------------- DenQr Quiz -- */

const COOKIE_QUIZ = 'dq_quiz';
/** Tentativi (inizi o conclusioni) ogni 10 minuti dallo stesso indirizzo, per quiz. */
const TENTATIVI_QUIZ_PER_IP = 20;
/** Oltre questo tempo un tentativo aperto non si può più concludere. */
const DURATA_MAX_QUIZ_MS = 3 * 60 * 60 * 1000;
/** Sotto questo tempo per domanda il tentativo non entra in classifica. */
const MS_MINIMI_PER_DOMANDA = 1500;
/** Partecipazioni concluse del mese, per account: lo stesso contatore che legge l'API. */
const METRICA_QUIZ = 'quiz_attempts';

function cookieDi(request: FastifyRequest, nome: string): string | null {
  const m = (request.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${nome}=([A-Za-z0-9_-]{16,64})(?:;|$)`));
  return m ? m[1]! : null;
}

const hashGettone = (g: string) => createHash('sha256').update(g).digest('hex');

async function quizPieno(orgId: string, limite: number | null): Promise<boolean> {
  if (limite === null) return false;
  const r = await prisma.usageCounter.findUnique({ where: { orgId_metric_period: { orgId, metric: METRICA_QUIZ, period: periodoMese() } }, select: { value: true } });
  return (r?.value ?? 0) >= limite;
}

/** Ordine della classifica: più punti, poi meno tempo, poi chi ha finito prima. */
const ORDINE_CLASSIFICA = [{ score: 'desc' as const }, { durationMs: 'asc' as const }, { completedAt: 'asc' as const }];

/**
 * Un partecipante compare in classifica una volta sola, con il suo
 * tentativo migliore: si confronta con quello che c'è già per lo stesso
 * browser o la stessa email, e resta il migliore.
 */
async function entraInClassifica(id: string): Promise<void> {
  const nuovo = await prisma.quizAttempt.findUnique({ where: { id }, select: { qrId: true, participantKey: true, email: true, score: true, durationMs: true } });
  if (!nuovo || nuovo.score === null || nuovo.durationMs === null) return;
  const stessi = await prisma.quizAttempt.findMany({
    where: { qrId: nuovo.qrId, inLeaderboard: true, OR: [{ participantKey: nuovo.participantKey }, ...(nuovo.email ? [{ email: nuovo.email }] : [])] },
    select: { id: true, score: true, durationMs: true },
  });
  const meglio = (a: { score: number | null; durationMs: number | null }, b: { score: number | null; durationMs: number | null }) =>
    (a.score ?? 0) > (b.score ?? 0) || ((a.score ?? 0) === (b.score ?? 0) && (a.durationMs ?? Infinity) < (b.durationMs ?? Infinity));
  if (stessi.some((s) => !meglio(nuovo, s))) return;
  await prisma.$transaction([
    prisma.quizAttempt.updateMany({ where: { id: { in: stessi.map((s) => s.id) } }, data: { inLeaderboard: false } }),
    prisma.quizAttempt.update({ where: { id }, data: { inLeaderboard: true } }),
  ]);
}

interface VoceClassifica {
  pos: number;
  /** Nome scelto dal partecipante; `null` per gli anonimi (la pagina scrive "Anonimo"). Mai l'email. */
  nome: string | null;
  punti: number;
  totale: number;
  /** Secondi. */
  durata: number;
  tu: boolean;
}

/** Le prime 10 posizioni e, se è più giù, la posizione di chi sta guardando. */
async function classificaQuiz(qrId: string, partecipante: string): Promise<{ voci: VoceClassifica[] }> {
  const voce = (r: { name: string | null; anonymous: boolean; score: number | null; maxScore: number | null; durationMs: number | null; participantKey: string }, pos: number): VoceClassifica => ({
    pos,
    nome: r.anonymous ? null : r.name,
    punti: r.score ?? 0,
    totale: r.maxScore ?? 0,
    durata: Math.round((r.durationMs ?? 0) / 1000),
    tu: r.participantKey === partecipante,
  });
  const scelta = { name: true, anonymous: true, score: true, maxScore: true, durationMs: true, participantKey: true } as const;
  const prime = await prisma.quizAttempt.findMany({ where: { qrId, inLeaderboard: true }, orderBy: ORDINE_CLASSIFICA, take: 10, select: scelta });
  const voci = prime.map((r, i) => voce(r, i + 1));
  if (!voci.some((v) => v.tu)) {
    const mio = await prisma.quizAttempt.findFirst({ where: { qrId, inLeaderboard: true, participantKey: partecipante }, select: scelta });
    if (mio && mio.score !== null && mio.durationMs !== null) {
      const davanti = await prisma.quizAttempt.count({
        where: { qrId, inLeaderboard: true, OR: [{ score: { gt: mio.score } }, { score: mio.score, durationMs: { lt: mio.durationMs } }] },
      });
      voci.push(voce(mio, davanti + 1));
    }
  }
  return { voci };
}

/** Conferme di ricezione allo stesso indirizzo nelle ultime 24 ore, da qualunque laboratorio. */
const CONFERME_AL_GIORNO = 5;

/** Il votante di questa richiesta (cookie), se c'è e ha la forma giusta. */
function votanteDi(request: FastifyRequest): string | null {
  const intestazione = request.headers.cookie ?? '';
  const m = intestazione.match(new RegExp(`(?:^|;\\s*)${COOKIE_VOTANTE}=([A-Za-z0-9_-]{16,64})(?:;|$)`));
  return m ? m[1]! : null;
}

/** Rete di chi vota: IP con il sale del servizio, così nel database non c'è mai l'indirizzo. */
function hashRete(ip: string): string {
  return createHash('sha256').update(`${config.ANALYTICS_SALT}:idealab-voto:${ip}`).digest('hex').slice(0, 32);
}

async function troppeConferme(email: string): Promise<boolean> {
  const n = await prisma.ideaEmail.count({
    where: { kind: 'ricevuta', createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) }, idea: { email } },
  });
  return n >= CONFERME_AL_GIORNO;
}
