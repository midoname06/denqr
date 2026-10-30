import { Buffer } from 'node:buffer';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { Resvg } from '@resvg/resvg-js';
import { PDFDocument } from 'pdf-lib';
import {
  AppError,
  DEFAULT_DESIGN,
  ErrorCode,
  QR_TYPES,
  buildMatrix,
  encodeQrContent,
  erroreSlugPagina,
  FORM_FIELD_INFO,
  IDEA_STATI,
  idealabImpostazioni,
  limitiIdeaLab,
  limitiQuiz,
  limitiLost,
  LOST_LIMITI,
  limitiVote,
  riepilogoVoti,
  statoVoto,
  opzioniDomanda,
  formCampiDaCompilare,
  getPlugin,
  normalizzaSlugPagina,
  parseDesign,
  parsePayload,
  renderSvg,
  rispostaComeTesto,
  validateDesign,
  type DenqrFormData,
  type IdeaLabData,
  type QuizData,
  type LostData,
  type VoteData,
  type RispostaCampo,
} from '@qrv/core';
import { Prisma, prisma, emitEvent } from '@qrv/db';
import { authenticate, ctx, hasRole, requireRole, requireVerified, requireVerifiedEmail } from '../lib/context.js';
import { AuditAction, audit } from '../lib/audit.js';
import { config } from '../config.js';
import { aiDisponibile } from '../services/menuAiService.js';
import { emails } from '../lib/emails.js';
import { LINGUE, type Lingua } from '../lib/lingua.js';
import { generaModuloConAi } from '../services/formAiService.js';
import { inviaEventoSenzaBloccare } from '../adapters/audience.js';
import {
  archiveQr,
  changeDestination,
  createQr,
  deleteQr,
  duplicateQr,
  invalidateQrCache,
  renderQr,
  restoreQr,
  updateDesign,
} from '../services/qrService.js';

/* DenQr Lost: limiti delle risposte protette. */
const RISPOSTE_PER_MESSAGGIO = 5;
const RISPOSTE_AL_GIORNO = 30;
/** Contatore giornaliero delle risposte (periodo "AAAA-MM-GG" in `usage_counters`). */
const METRICA_RISPOSTE_LOST = 'lost_replies';

const createSchema = z.object({
  name: z.string().trim().min(1, 'Dai un nome al QR Code').max(120),
  type: z.string().trim().min(1),
  mode: z.enum(['static', 'dynamic']),
  payload: z.unknown(),
  design: z.unknown().optional(),
  folderId: z.string().nullable().optional(),
  campaignId: z.string().nullable().optional(),
  password: z.string().min(4).max(72).nullable().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  maxScans: z.number().int().positive().nullable().optional(),
  utm: z.record(z.string()).nullable().optional(),
  rules: z.unknown().optional(),
});

const listSchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum(['active', 'paused', 'expired', 'archived', 'all']).default('all'),
  type: z.string().optional(),
  mode: z.enum(['static', 'dynamic', 'all']).default('all'),
  folderId: z.string().optional(),
  sort: z.enum(['recent', 'scans', 'name']).default('recent'),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * Rotte pubbliche: il builder sulle pagine marketing (come nella FASE 1)
 * deve poter mostrare tipi e anteprima anche a un visitatore non loggato.
 * Solo il salvataggio richiede autenticazione.
 */
export async function publicQrRoutes(app: FastifyInstance): Promise<void> {
  app.get('/types', async () =>
    QR_TYPES.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      category: t.category,
      supportsStatic: t.supportsStatic,
      supportsDynamic: t.supportsDynamic,
      hostedPage: t.hostedPage,
    })),
  );

  app.post('/preview', async (request) => {
    const input = z
      .object({
        type: z.string(),
        mode: z.enum(['static', 'dynamic']).default('static'),
        payload: z.unknown(),
        design: z.unknown().optional(),
      })
      .parse(request.body);

    const plugin = getPlugin(input.type);
    const payload = parsePayload(plugin.id, input.payload);
    const design = parseDesign({ ...DEFAULT_DESIGN, ...(input.design ?? {}) });

    const content = encodeQrContent({
      typeId: plugin.id,
      mode: input.mode,
      payload,
      // Codice fittizio: serve solo a dare la lunghezza reale all'anteprima.
      shortCode: input.mode === 'dynamic' ? 'PREVIEW' : null,
      redirectBaseUrl: process.env.REDIRECT_URL ?? 'http://localhost:4001',
    });

    const matrix = buildMatrix(content, design.errorCorrection);
    const validation = validateDesign(design, matrix);

    return {
      svg: renderSvg(matrix, design, { idPrefix: 'preview' }),
      content,
      modules: matrix.size,
      version: matrix.version,
      validation,
    };
  });
}

export async function qrRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  /* ------------------------------------------------------------- lista -- */
  app.get('/', async (request) => {
    const context = ctx(request);
    const q = listSchema.parse(request.query);

    const where: Prisma.QrCodeWhereInput = {
      ...(q.status === 'all' ? { status: { not: 'archived' } } : { status: q.status }),
      ...(q.mode === 'all' ? {} : { mode: q.mode }),
      ...(q.type ? { type: q.type } : {}),
      ...(q.folderId ? { folderId: q.folderId } : {}),
      ...(q.search
        ? {
            OR: [
              { name: { contains: q.search, mode: 'insensitive' } },
              { shortCode: { contains: q.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.QrCodeOrderByWithRelationInput =
      q.sort === 'scans'
        ? { scanCount: 'desc' }
        : q.sort === 'name'
          ? { name: 'asc' }
          : { updatedAt: 'desc' };

    const [items, total] = await Promise.all([
      context.db.qrCode.findMany({
        where,
        orderBy,
        skip: (q.page - 1) * q.perPage,
        take: q.perPage,
        include: {
          destinations: { where: { isActive: true }, take: 1 },
          design: true,
          folder: { select: { id: true, name: true, color: true } },
        },
      }),
      context.db.qrCode.count({ where }),
    ]);

    return {
      items: items.map(serializeQr),
      pagination: {
        page: q.page,
        perPage: q.perPage,
        total,
        pages: Math.ceil(total / q.perPage),
      },
    };
  });

  /* --------------------------------------------------------- creazione -- */
  app.post('/', async (request, reply) => {
    const context = requireRole(request, 'member');
    const input = createSchema.parse(request.body);

    // Un QR dinamico richiede l'email verificata: riduce gli abusi.
    if (input.mode === 'dynamic') requireVerifiedEmail(request);

    const { qr, warnings } = await createQr(context, input as never);

    // Evento di prodotto per le Automations di Resend: distingue il primo QR
    // (attivazione) dai successivi, senza bisogno di una tabella a parte —
    // basta contare quelli che l'organizzazione ha già.
    const numeroTotale = await context.db.qrCode.count();
    inviaEventoSenzaBloccare({
      evento: 'qr.created',
      email: context.email,
      payload: {
        tipo: qr.type,
        dinamico: input.mode === 'dynamic',
        numero_totale: numeroTotale,
        primo_qr: numeroTotale === 1,
      },
    });

    // Per la mail "Lo sapevi che puoi creare anche QR dinamici?": il PRIMO QR
    // statico avvia l'attesa di 7 giorni (automazione Resend), un QR dinamico
    // creato nel frattempo la annulla. Si manda un solo `primo_statico` per
    // organizzazione, così l'email non può partire due volte, e SOLO a chi è
    // sul piano Free: chi paga i QR dinamici li conosce già.
    if (input.mode === 'dynamic') {
      inviaEventoSenzaBloccare({ evento: 'qr.dinamico_creato', email: context.email, payload: { tipo: qr.type } });
    } else {
      const statici = await context.db.qrCode.count({ where: { mode: 'static' } });
      if (statici === 1 && context.entitlements.planCode === 'free') {
        inviaEventoSenzaBloccare({ evento: 'qr.primo_statico', email: context.email, payload: { tipo: qr.type } });
      }
    }

    return reply.status(201).send({ qr: serializeQr(qr), warnings });
  });

  /* --------------------------------------------------------- dettaglio -- */
  app.get('/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);

    const qr = await context.db.qrCode.findFirst({
      where: { id },
      include: {
        destinations: { orderBy: { createdAt: 'desc' }, take: 20 },
        design: true,
        folder: { select: { id: true, name: true, color: true } },
      },
    });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

    const rendered = await renderQr(qr.id);
    return {
      qr: serializeQr(qr),
      history: qr.destinations.map((d) => ({
        id: d.id,
        payload: d.payload,
        isActive: d.isActive,
        createdAt: d.createdAt,
      })),
      svg: rendered.svg,
      content: rendered.content,
    };
  });

  /* --------------------------------------------------------- modifica -- */
  app.patch('/:id', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = z
      .object({
        name: z.string().trim().min(1).max(120).optional(),
        folderId: z.string().nullable().optional(),
        campaignId: z.string().nullable().optional(),
        status: z.enum(['active', 'paused']).optional(),
        password: z.string().min(4).max(72).nullable().optional(),
        startsAt: z.string().datetime().nullable().optional(),
        expiresAt: z.string().datetime().nullable().optional(),
        maxScans: z.number().int().positive().nullable().optional(),
        utm: z.record(z.string()).nullable().optional(),
      })
      .parse(request.body);

    const existing = await context.db.qrCode.findFirst({ where: { id } });
    if (!existing) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

    /* Scaduto per il piano (Free, 6 mesi): torna attivo solo passando a un
       piano senza limite, non con l'interruttore. */
    if (input.status !== undefined && existing.status === 'expired' && existing.pianoScadeIl && existing.pianoScadeIl <= new Date()) {
      throw new AppError(
        ErrorCode.FEATURE_NOT_AVAILABLE,
        'Sul piano Free i QR dinamici restano attivi 6 mesi. Passa a Starter o Pro per riattivarlo.',
      );
    }
    if (input.password !== undefined && input.password !== null) {
      context.entitlements.assertFeature('password_protection');
    }
    if (input.expiresAt || input.startsAt) {
      context.entitlements.assertFeature('expiration');
    }
    if (input.utm && Object.keys(input.utm).length > 0) {
      context.entitlements.assertFeature('utm');
    }
    if (input.folderId) {
      context.entitlements.assertFeature('folders');
    }

    const argon2 = await import('argon2');

    const updated = await prisma.qrCode.update({
      where: { id: existing.id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.folderId !== undefined ? { folderId: input.folderId } : {}),
        ...(input.campaignId !== undefined ? { campaignId: input.campaignId } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.startsAt !== undefined
          ? { startsAt: input.startsAt ? new Date(input.startsAt) : null }
          : {}),
        ...(input.expiresAt !== undefined
          ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null }
          : {}),
        ...(input.maxScans !== undefined ? { maxScans: input.maxScans } : {}),
        ...(input.utm !== undefined
          ? { utm: (input.utm ?? Prisma.DbNull) as Prisma.InputJsonValue }
          : {}),
        ...(input.password !== undefined
          ? { passwordHash: input.password ? await argon2.default.hash(input.password) : null }
          : {}),
      },
      include: { destinations: { where: { isActive: true } }, design: true },
    });

    await invalidateQrCache(updated.shortCode);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.QR_UPDATED,
      targetType: 'qr',
      targetId: updated.id,
      metadata: { fields: Object.keys(input) },
    });
    void emitEvent({
      orgId: context.orgId,
      type: 'qr.updated',
      payload: { id: updated.id, name: updated.name, type: updated.type, mode: updated.mode, status: updated.status, short_code: updated.shortCode, fields: Object.keys(input) },
    }).catch(() => undefined);

    return { qr: serializeQr(updated) };
  });

  /* ------------------------ DenQr Page: denqr.com/p/<nome>, DenQr Form: denqr.com/f/<nome> -- */

  /** Il nome è libero? `qrId` esclude la pagina che lo usa già (la propria). */
  app.get('/page-slug/available', async (request) => {
    ctx(request); // solo utenti autenticati
    const q = z.object({ slug: z.string().max(120), qrId: z.string().optional() }).parse(request.query);
    const slug = normalizzaSlugPagina(q.slug);
    const errore = erroreSlugPagina(slug);
    if (errore) return { slug, available: false, reason: errore };
    const occupato = await prisma.qrCode.findUnique({ where: { pageSlug: slug }, select: { id: true } });
    const libero = !occupato || occupato.id === q.qrId;
    return { slug, available: libero, reason: libero ? null : 'Questo nome è già usato da un’altra pagina.' };
  });

  /** Sceglie (o toglie, con `null`) il nome della pagina di un QR DenQr Page. */
  app.put('/:id/page-slug', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { slug: grezzo } = z.object({ slug: z.string().max(120).nullable() }).parse(request.body);

    const qr = await context.db.qrCode.findFirst({ where: { id } });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');
    if (qr.type !== 'denqrpage' && qr.type !== 'denqrform') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Solo una DenQr Page o un DenQr Form può avere un nome nel link.');
    context.entitlements.assertFeature(qr.type === 'denqrform' ? 'denqr_form' : 'denqr_page');

    const slug = grezzo === null ? null : normalizzaSlugPagina(grezzo);
    if (slug !== null) {
      const errore = erroreSlugPagina(slug);
      if (errore) throw new AppError(ErrorCode.VALIDATION_FAILED, errore);
    }
    try {
      const aggiornato = await prisma.qrCode.update({
        where: { id: qr.id },
        data: { pageSlug: slug },
        include: { destinations: { where: { isActive: true } }, design: true, folder: { select: { id: true, name: true, color: true } } },
      });
      await invalidateQrCache(qr.shortCode);
      await audit({
        orgId: context.orgId,
        userId: context.userId,
        action: AuditAction.QR_UPDATED,
        targetType: 'qr',
        targetId: qr.id,
        metadata: { pageSlug: slug, previous: qr.pageSlug },
      });
      return { qr: serializeQr(aggiornato) };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(ErrorCode.CONFLICT, 'Questo nome è già usato da un’altra pagina: scegline un altro.');
      }
      throw error;
    }
  });

  /* ------------------------------------------ DenQr Page: statistiche -- */

  /**
   * Visite, scansioni, click e CTR di una DenQr Page sul periodo scelto,
   * con link più cliccati, dispositivi, paesi e andamento giorno per giorno.
   * Il periodo non va oltre lo storico incluso nel piano.
   */
  /* DenQr Form: crea un modulo (o un quiz) dall'AI partendo da una descrizione.
     Serve per sapere subito se la funzione è attiva, senza consumare una richiesta. */
  app.get('/forms/ai', async (request) => {
    ctx(request);
    return { disponibile: aiDisponibile() };
  });
  const richiesteAi = new Map<string, number[]>();
  app.post('/forms/ai', async (request) => {
    const context = requireRole(request, 'member');
    if (!aiDisponibile()) throw new AppError(ErrorCode.FEATURE_NOT_AVAILABLE, 'La creazione con l\u2019AI non è attiva su questo server.');
    const { descrizione } = z.object({ descrizione: z.string().trim().min(8, 'Descrivi il modulo in qualche parola in più').max(1500) }).parse(request.body);
    /* 10 richieste l'ora per organizzazione: ogni richiesta è una chiamata a pagamento. */
    const ora = Date.now();
    const recenti = (richiesteAi.get(context.orgId) ?? []).filter((t) => ora - t < 60 * 60 * 1000);
    if (recenti.length >= 10) throw new AppError(ErrorCode.RATE_LIMITED, 'Hai già creato molti moduli con l\u2019AI nell\u2019ultima ora. Riprova più tardi.');
    richiesteAi.set(context.orgId, [...recenti, ora]);
    return { modulo: await generaModuloConAi(descrizione) };
  });

  /* DenQr Form: quante risposte (e quante da leggere) per ogni modulo dell'organizzazione. */
  app.get('/forms/summary', async (request) => {
    const context = ctx(request);
    const moduli = await context.db.qrCode.findMany({ where: { type: 'denqrform' }, select: { id: true } });
    const ids = moduli.map((m) => m.id);
    if (ids.length === 0) return { moduli: [] };
    const [tutte, daLeggere] = await Promise.all([
      prisma.formSubmission.groupBy({ by: ['qrId'], where: { qrId: { in: ids } }, _count: { _all: true }, _max: { createdAt: true } }),
      prisma.formSubmission.groupBy({ by: ['qrId'], where: { qrId: { in: ids }, readAt: null }, _count: { _all: true } }),
    ]);
    const nuove = new Map(daLeggere.map((r) => [r.qrId, r._count._all]));
    return {
      moduli: tutte.map((r) => ({ qrId: r.qrId, totale: r._count._all, nonLette: nuove.get(r.qrId) ?? 0, ultima: r._max.createdAt })),
    };
  });

  /* DenQr IdeaLab: quante idee (e quante nuove) per ogni laboratorio dell'organizzazione (quelli nel Cestino no, come nell'elenco). */
  app.get('/idealab/summary', async (request) => {
    const context = ctx(request);
    const lab = await context.db.qrCode.findMany({ where: { type: 'idealab', status: { not: 'archived' } }, select: { id: true } });
    const ids = lab.map((l) => l.id);
    if (ids.length === 0) return { laboratori: [] };
    const [tutte, nuove] = await Promise.all([
      prisma.idea.groupBy({ by: ['qrId'], where: { qrId: { in: ids } }, _count: { _all: true } }),
      prisma.idea.groupBy({ by: ['qrId'], where: { qrId: { in: ids }, status: 'nuova' }, _count: { _all: true } }),
    ]);
    const daVedere = new Map(nuove.map((r) => [r.qrId, r._count._all]));
    return { laboratori: tutte.map((r) => ({ qrId: r.qrId, totale: r._count._all, nuove: daVedere.get(r.qrId) ?? 0 })) };
  });

  /* DenQr IdeaLab: cosa consente il piano e quanto se n'è usato (spazi
     attivi, idee ed email di questo mese). Lo legge la dashboard per i
     contatori "2 di 3 spazi" e gli inviti all'upgrade; i limiti veri si
     controllano dove si crea, si salva, si invia e si vota. */
  app.get('/idealab/plan', async (request) => {
    const { entitlements, db } = ctx(request);
    /* Spazi archiviati dal cambio di piano (senza data: non si eliminano da soli). */
    const archiviatiPerPiano = await db.qrCode.count({ where: { type: 'idealab', status: 'archived', archivedAt: null } });
    const quota = (k: 'idealab_limit' | 'idealab_ideas_per_month' | 'idealab_emails_per_month') => {
      const q = entitlements.quota(k);
      return { usati: q.used, limite: q.limit };
    };
    const limiti = limitiIdeaLab(entitlements.features);
    return {
      piano: { codice: entitlements.planCode, nome: entitlements.planName },
      spazi: quota('idealab_limit'),
      idee: quota('idealab_ideas_per_month'),
      email: quota('idealab_emails_per_month'),
      categorie: limiti.categorie,
      voti: limiti.voti,
      csv: limiti.csv,
      senzaMarchio: limiti.senzaMarchio,
      archiviatiPerPiano,
    };
  });

  /* ------------------------------------------------------------ DenQr Quiz -- */

  /* Cosa consente il piano ai quiz e quanto se n'è usato questo mese. */
  app.get('/quiz/plan', async (request) => {
    const { entitlements, db } = ctx(request);
    const archiviatiPerPiano = await db.qrCode.count({ where: { type: 'denqrquiz', status: 'archived', archivedAt: null } });
    const q = (k: 'quiz_limit' | 'quiz_attempts_per_month') => {
      const x = entitlements.quota(k);
      return { usati: x.used, limite: x.limit };
    };
    const limiti = limitiQuiz(entitlements.features);
    return {
      piano: { codice: entitlements.planCode, nome: entitlements.planName },
      quiz: q('quiz_limit'),
      partecipazioni: q('quiz_attempts_per_month'),
      domande: limiti.domande,
      statisticheComplete: limiti.statisticheComplete,
      senzaMarchio: limiti.senzaMarchio,
      archiviatiPerPiano,
    };
  });

  /* Partecipanti e quiz conclusi per ogni quiz dell'organizzazione (la lista in dashboard). */
  app.get('/quiz/summary', async (request) => {
    const context = ctx(request);
    const ids = (await context.db.qrCode.findMany({ where: { type: 'denqrquiz' }, select: { id: true } })).map((q) => q.id);
    if (ids.length === 0) return { quiz: [] };
    const [tutti, conclusi] = await Promise.all([
      prisma.quizAttempt.groupBy({ by: ['qrId'], where: { qrId: { in: ids } }, _count: { _all: true } }),
      prisma.quizAttempt.groupBy({ by: ['qrId'], where: { qrId: { in: ids }, completedAt: { not: null } }, _count: { _all: true } }),
    ]);
    const c = new Map(conclusi.map((r) => [r.qrId, r._count._all]));
    return { quiz: tutti.map((r) => ({ qrId: r.qrId, partecipanti: r._count._all, completati: c.get(r.qrId) ?? 0 })) };
  });

  /* Risultati di un quiz: numeri sempre; classifica e risposte per domanda
     sui piani con le statistiche complete. Il quiz deve essere
     dell'organizzazione di chi chiede (`context.db`). */
  app.get('/:id/quiz/results', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const qr = await context.db.qrCode.findFirst({
      where: { id },
      select: { id: true, type: true, destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } } },
    });
    if (!qr || qr.type !== 'denqrquiz') throw new AppError(ErrorCode.QR_NOT_FOUND, 'Quiz non trovato');
    const dati = parsePayload('denqrquiz', qr.destinations[0]?.payload ?? {}) as unknown as QuizData;
    const completi = context.entitlements.can('quiz_full_stats');

    const [partecipanti, media, completati, ultimi] = await Promise.all([
      prisma.quizAttempt.count({ where: { qrId: qr.id } }),
      prisma.quizAttempt.aggregate({ where: { qrId: qr.id, completedAt: { not: null } }, _avg: { score: true, maxScore: true, durationMs: true } }),
      prisma.quizAttempt.count({ where: { qrId: qr.id, completedAt: { not: null } } }),
      /* Come sono andati (fasce di punteggio), dai tentativi conclusi più recenti. */
      prisma.quizAttempt.findMany({ where: { qrId: qr.id, completedAt: { not: null } }, orderBy: { completedAt: 'desc' }, take: 5000, select: { score: true, maxScore: true } }),
    ]);
    const mediaPunti = media._avg.score ?? 0;
    const mediaTotale = media._avg.maxScore ?? 0;
    /* Fasce: meno della metà, metà o più, almeno l'80%, tutto giusto. */
    const fasce = { bassa: 0, media: 0, alta: 0, piena: 0 };
    for (const t of ultimi) {
      const p = t.maxScore ? (t.score ?? 0) / t.maxScore : 0;
      if (p >= 1) fasce.piena++;
      else if (p >= 0.8) fasce.alta++;
      else if (p >= 0.5) fasce.media++;
      else fasce.bassa++;
    }
    const base = {
      partecipanti,
      completati,
      mediaPunti: Math.round(mediaPunti * 10) / 10,
      mediaPercentuale: mediaTotale ? Math.round((mediaPunti / mediaTotale) * 100) : 0,
      tempoMedio: Math.round((media._avg.durationMs ?? 0) / 1000),
      fasce,
      completi,
    };
    if (!completi) return base;

    const classifica = await prisma.quizAttempt.findMany({
      where: { qrId: qr.id, inLeaderboard: true },
      orderBy: [{ score: 'desc' }, { durationMs: 'asc' }, { completedAt: 'asc' }],
      take: 50,
      select: { name: true, anonymous: true, score: true, maxScore: true, durationMs: true, completedAt: true },
    });
    /* Risposte per domanda dai tentativi conclusi (gli ultimi 5000). */
    const tentativi = await prisma.quizAttempt.findMany({
      where: { qrId: qr.id, completedAt: { not: null } },
      orderBy: { completedAt: 'desc' },
      take: 5000,
      select: { answers: true },
    });
    const perDomanda = new Map<string, { scelte: Map<number, number>; giuste: number; sbagliate: number; vuote: number }>();
    for (const t of tentativi) {
      for (const r of (Array.isArray(t.answers) ? t.answers : []) as { id?: string; scelta?: number | null; giusta?: boolean }[]) {
        if (!r?.id) continue;
        const s = perDomanda.get(r.id) ?? { scelte: new Map(), giuste: 0, sbagliate: 0, vuote: 0 };
        if (r.scelta === null || r.scelta === undefined) s.vuote++;
        else s.scelte.set(r.scelta, (s.scelte.get(r.scelta) ?? 0) + 1);
        if (r.giusta) s.giuste++;
        else s.sbagliate++;
        perDomanda.set(r.id, s);
      }
    }
    return {
      ...base,
      classifica: classifica.map((r, i) => ({
        pos: i + 1,
        nome: r.anonymous ? null : r.name,
        punti: r.score ?? 0,
        totale: r.maxScore ?? 0,
        durata: Math.round((r.durationMs ?? 0) / 1000),
        quando: r.completedAt,
      })),
      domande: dati.domande.map((q) => {
        const s = perDomanda.get(q.id);
        const opzioni = opzioniDomanda(q, dati.lang);
        return {
          id: q.id,
          testo: q.testo,
          opzioni: opzioni.map((testo, k) => ({ testo, scelte: s?.scelte.get(k) ?? 0, giusta: k === q.corretta })),
          giuste: s?.giuste ?? 0,
          sbagliate: s?.sbagliate ?? 0,
        };
      }),
    };
  });

  /* ------------------------------------------------------- DenQr Vote -- */

  /* Consumi del piano per la sezione DenQr Vote. */
  app.get('/vote/plan', async (request) => {
    const { entitlements } = ctx(request);
    const q = (k: 'vote_limit' | 'vote_votes_per_month') => {
      const x = entitlements.quota(k);
      return { usati: x.used, limite: x.limit };
    };
    const l = limitiVote(entitlements.features);
    return {
      piano: { codice: entitlements.planCode, nome: entitlements.planName },
      votazioni: q('vote_limit'),
      voti: q('vote_votes_per_month'),
      opzioni: l.opzioni,
      schermoIntero: l.schermoIntero,
      csv: l.csv,
      senzaMarchio: l.senzaMarchio,
    };
  });

  /* Voti ricevuti per ogni votazione dell'organizzazione (la lista in dashboard). */
  app.get('/vote/summary', async (request) => {
    const context = ctx(request);
    const ids = (await context.db.qrCode.findMany({ where: { type: 'denqrvote' }, select: { id: true } })).map((q) => q.id);
    if (ids.length === 0) return { votazioni: [] };
    const righe = await prisma.voteBallot.groupBy({ by: ['qrId'], where: { qrId: { in: ids } }, _count: { _all: true }, _max: { createdAt: true } });
    return { votazioni: righe.map((r) => ({ qrId: r.qrId, voti: r._count._all, ultimo: r._max.createdAt })) };
  });

  /* La votazione deve essere dell'organizzazione di chi chiede (`context.db`). */
  async function votazioneDellOrg(context: ReturnType<typeof ctx>, id: string) {
    const qr = await context.db.qrCode.findFirst({
      where: { id },
      select: { id: true, type: true, name: true, destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } } },
    });
    if (!qr || qr.type !== 'denqrvote') throw new AppError(ErrorCode.QR_NOT_FOUND, 'Votazione non trovata');
    return { id: qr.id, name: qr.name, dati: parsePayload('denqrvote', qr.destinations[0]?.payload ?? {}) as unknown as VoteData };
  }

  /* Risultati dal vivo (la dashboard li chiede ogni 3 secondi): sempre visibili al proprietario. */
  app.get('/:id/vote/results', async (request, reply) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const v = await votazioneDellOrg(context, id);
    const [righe, ultimo, ultimiMinuti, verificati] = await Promise.all([
      prisma.voteBallot.groupBy({ by: ['optionId'], where: { qrId: v.id }, _count: { _all: true } }),
      prisma.voteBallot.findFirst({ where: { qrId: v.id }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
      prisma.voteBallot.count({ where: { qrId: v.id, createdAt: { gt: new Date(Date.now() - 5 * 60 * 1000) } } }),
      prisma.voteBallot.count({ where: { qrId: v.id, verified: true } }),
    ]);
    const risultati = riepilogoVoti(v.dati.opzioni, Object.fromEntries(righe.map((r) => [r.optionId, r._count._all])));
    return reply.header('cache-control', 'no-store').send({ ...risultati, stato: statoVoto(v.dati), ultimoVoto: ultimo?.createdAt ?? null, ultimiCinqueMinuti: ultimiMinuti, verificati });
  });

  /* Esportazione CSV dei voti (piani che la includono). Nome ed email solo nelle votazioni non anonime e solo a chi gestisce. */
  app.get('/:id/vote/export.csv', async (request, reply) => {
    const context = ctx(request);
    context.entitlements.assertFeature('vote_csv_export');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const v = await votazioneDellOrg(context, id);
    const contatti = hasRole(context.role, 'member') && v.dati.anonimo === false;
    const testi = new Map(v.dati.opzioni.map((o) => [o.id, o.testo]));
    const voti = await prisma.voteBallot.findMany({ where: { qrId: v.id }, orderBy: { createdAt: 'asc' }, select: { createdAt: true, optionId: true, name: true, email: true, verified: true } });
    const cella = (x: unknown) => {
      let t = x == null ? '' : String(x);
      if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
      return `"${t.replace(/"/g, '""')}"`;
    };
    const righe = [
      ['Data', 'Risposta', 'Verificato', ...(contatti ? ['Nome', 'Email'] : [])],
      ...voti.map((b) => [b.createdAt.toISOString(), testi.get(b.optionId) ?? b.optionId, b.verified ? 'sì' : 'no', ...(contatti ? [b.name ?? '', b.email ?? ''] : [])]),
    ];
    const csv = '\uFEFF' + righe.map((r) => r.map(cella).join(';')).join('\r\n');
    return reply
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', `attachment; filename="voti-${v.id}.csv"`)
      .send(csv);
  });

  /* ------------------------------------------------------- DenQr Lost -- */

  /* Consumi del piano per la sezione DenQr Lost. */
  app.get('/lost/plan', async (request) => {
    const { entitlements, db } = ctx(request);
    const archiviatiPerPiano = await db.qrCode.count({ where: { type: 'denqrlost', status: 'archived', archivedAt: null } });
    const q = (k: 'lost_limit' | 'lost_emails_per_month') => {
      const x = entitlements.quota(k);
      return { usati: x.used, limite: x.limit };
    };
    return {
      piano: { codice: entitlements.planCode, nome: entitlements.planName },
      oggetti: q('lost_limit'),
      email: q('lost_emails_per_month'),
      senzaMarchio: limitiLost(entitlements.features).senzaMarchio,
      archiviatiPerPiano,
    };
  });

  /* Messaggi ricevuti e non letti per ogni oggetto dell'organizzazione (la lista in dashboard). */
  app.get('/lost/summary', async (request) => {
    const context = ctx(request);
    const ids = (await context.db.qrCode.findMany({ where: { type: 'denqrlost' }, select: { id: true } })).map((q) => q.id);
    if (ids.length === 0) return { oggetti: [] };
    const [tutti, nonLetti] = await Promise.all([
      prisma.lostMessage.groupBy({ by: ['qrId'], where: { qrId: { in: ids } }, _count: { _all: true }, _max: { createdAt: true } }),
      prisma.lostMessage.groupBy({ by: ['qrId'], where: { qrId: { in: ids }, readAt: null }, _count: { _all: true } }),
    ]);
    const n = new Map(nonLetti.map((r) => [r.qrId, r._count._all]));
    return { oggetti: tutti.map((r) => ({ qrId: r.qrId, messaggi: r._count._all, nonLetti: n.get(r.qrId) ?? 0, ultimo: r._max.createdAt })) };
  });

  /* L'oggetto deve essere dell'organizzazione di chi chiede (`context.db`): nessuno legge i messaggi di un altro. */
  async function oggettoDellOrg(context: ReturnType<typeof ctx>, id: string) {
    const qr = await context.db.qrCode.findFirst({
      where: { id },
      select: { id: true, type: true, name: true, shortCode: true, destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } } },
    });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'Oggetto non trovato');
    if (qr.type !== 'denqrlost') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Messaggi disponibili solo per gli oggetti DenQr Lost.');
    const dati = (qr.destinations[0]?.payload ?? {}) as Partial<LostData>;
    return { id: qr.id, nome: dati.nome?.trim() || qr.name, shortCode: qr.shortCode };
  }

  /* I messaggi di un oggetto, dal più recente. Email di chi scrive solo a chi
     gestisce l'oggetto (membri e oltre): chi ha accesso in sola lettura legge
     i messaggi, non i contatti. */
  app.get('/:id/lost/messages', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const qr = await oggettoDellOrg(context, id);
    const contatti = hasRole(context.role, 'member');
    const messaggi = await prisma.lostMessage.findMany({
      where: { qrId: qr.id },
      orderBy: { createdAt: 'desc' },
      take: 500,
      select: { id: true, createdAt: true, name: true, email: true, message: true, readAt: true, notifyStatus: true, replies: true },
    });
    return {
      messaggi: messaggi.map((m) => ({
        id: m.id,
        quando: m.createdAt,
        nome: m.name,
        email: contatti ? m.email : null,
        haEmail: Boolean(m.email),
        testo: m.message,
        letto: m.readAt != null,
        notifica: m.notifyStatus,
        risposte: Array.isArray(m.replies) ? (m.replies as { testo: string; at: string }[]) : [],
      })),
    };
  });

  /* Segna come letti tutti i messaggi dell'oggetto (aprendo la scheda Messaggi). */
  app.post('/:id/lost/messages/read', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const qr = await oggettoDellOrg(context, id);
    const { count } = await prisma.lostMessage.updateMany({ where: { qrId: qr.id, readAt: null }, data: { readAt: new Date() } });
    return { ok: true, letti: count };
  });

  /* Risposta protetta: il proprietario scrive qui e DenQr manda l'email a chi
     ha trovato l'oggetto dal proprio indirizzo, senza quello del proprietario.
     Al massimo RISPOSTE_PER_MESSAGGIO per messaggio e RISPOSTE_AL_GIORNO al
     giorno per organizzazione, perché non diventi un modo per mandare email. */
  app.post('/:id/lost/messages/:mid/reply', async (request) => {
    const context = requireRole(request, 'member');
    const { id, mid } = z.object({ id: z.string(), mid: z.string() }).parse(request.params);
    const { testo } = z.object({ testo: z.string().trim().min(1, 'Scrivi la risposta.').max(LOST_LIMITI.risposta) }).parse(request.body);
    const qr = await oggettoDellOrg(context, id);
    const m = await prisma.lostMessage.findFirst({ where: { id: mid, qrId: qr.id }, select: { id: true, email: true, lang: true, replies: true } });
    if (!m) throw new AppError(ErrorCode.NOT_FOUND, 'Messaggio non trovato');
    if (!m.email) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Chi ha scritto non ha lasciato un’email: non è possibile rispondere.');
    const risposte = Array.isArray(m.replies) ? (m.replies as { testo: string; at: string }[]) : [];
    if (risposte.length >= RISPOSTE_PER_MESSAGGIO) throw new AppError(ErrorCode.QUOTA_EXCEEDED, `Puoi mandare al massimo ${RISPOSTE_PER_MESSAGGIO} risposte allo stesso messaggio.`);
    const oggi = new Date().toISOString().slice(0, 10);
    const chiave = { orgId_metric_period: { orgId: context.orgId, metric: METRICA_RISPOSTE_LOST, period: oggi } };
    const giaOggi = (await prisma.usageCounter.findUnique({ where: chiave, select: { value: true } }))?.value ?? 0;
    if (giaOggi >= RISPOSTE_AL_GIORNO) throw new AppError(ErrorCode.QUOTA_EXCEEDED, 'Hai mandato molte risposte oggi: riprova domani.');
    if (!qr.shortCode) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Questo oggetto non ha un link pubblico.');

    const lingua: Lingua = (LINGUE as readonly string[]).includes(m.lang ?? '') ? (m.lang as Lingua) : 'it';
    try {
      await emails.lostRisposta(m.email, { oggetto: qr.nome, testo, lingua, link: `${config.REDIRECT_URL.replace(/\/$/, '')}/${qr.shortCode}` });
    } catch (error) {
      request.log.error({ error, messaggio: m.id }, 'lost: risposta non inviata');
      throw new AppError(ErrorCode.INTERNAL, 'Invio della risposta non riuscito. Riprova tra poco.');
    }
    const nuove = [...risposte, { testo, at: new Date().toISOString() }];
    await prisma.lostMessage.update({ where: { id: m.id }, data: { replies: nuove, readAt: new Date() } });
    await prisma.usageCounter.upsert({ where: chiave, create: { orgId: context.orgId, metric: METRICA_RISPOSTE_LOST, period: oggi, value: 1 }, update: { value: { increment: 1 } } });
    return { ok: true, risposte: nuove };
  });

  app.delete('/:id/lost/messages/:mid', async (request) => {
    const context = requireRole(request, 'member');
    const { id, mid } = z.object({ id: z.string(), mid: z.string() }).parse(request.params);
    const qr = await oggettoDellOrg(context, id);
    const { count } = await prisma.lostMessage.deleteMany({ where: { id: mid, qrId: qr.id } });
    if (!count) throw new AppError(ErrorCode.NOT_FOUND, 'Messaggio non trovato');
    return { ok: true };
  });

  /* Il laboratorio deve essere dell'organizzazione di chi chiede (`context.db`):
     così nessuno legge o cambia le idee di un altro. Con il laboratorio
     arrivano le sue impostazioni (payload della destinazione attiva). */
  async function laboratorioDellOrg(context: ReturnType<typeof ctx>, id: string) {
    const qr = await context.db.qrCode.findFirst({
      where: { id },
      select: { id: true, type: true, destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } } },
    });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'Laboratorio non trovato');
    if (qr.type !== 'idealab') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Idee disponibili solo per i DenQr IdeaLab.');
    const impostazioni = idealabImpostazioni((qr.destinations[0]?.payload ?? {}) as Partial<IdeaLabData>);
    return { id: qr.id, impostazioni };
  }

  /* Le idee di un laboratorio, dalla più recente; `stato` filtra. Email e
     telefono dei partecipanti solo a chi gestisce il laboratorio (membri e
     oltre): chi ha accesso in sola lettura vede le idee, non i contatti. */
  app.get('/:id/ideas', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { stato } = z.object({ stato: z.enum(IDEA_STATI).optional() }).parse(request.query);
    const qr = await laboratorioDellOrg(context, id);
    const contatti = hasRole(context.role, 'member');
    const [idee, perStato] = await Promise.all([
      prisma.idea.findMany({
        where: { qrId: qr.id, ...(stato ? { status: stato } : {}) },
        orderBy: { createdAt: 'desc' },
        take: 500,
        select: {
          id: true,
          createdAt: true,
          name: true,
          email: true,
          phone: true,
          category: true,
          anonymous: true,
          wantsUpdates: true,
          title: true,
          description: true,
          status: true,
          published: true,
          votesCount: true,
          emails: { select: { kind: true, status: true, sentAt: true } },
        },
      }),
      prisma.idea.groupBy({ by: ['status'], where: { qrId: qr.id }, _count: { _all: true } }),
    ]);
    const conti = Object.fromEntries(IDEA_STATI.map((s) => [s, perStato.find((r) => r.status === s)?._count._all ?? 0]));
    return {
      idee: idee.map((i) => ({ ...i, votesCount: Math.max(0, i.votesCount), email: contatti ? i.email : null, phone: contatti ? i.phone : null })),
      conti,
    };
  });

  /* Approva, rifiuta o riporta a "nuova". Approvando, l'idea entra in "Idee
     della community" se il laboratorio pubblica in automatico; uscendo da
     "approvata" ne esce sempre. Se il partecipante ha dato il consenso, si
     accoda l'email di approvazione (o di rifiuto, se attiva): una sola per
     idea e tipo, anche cambiando idea più volte. La manda notificaIdeeService. */
  app.patch('/:id/ideas/:iid', async (request) => {
    const context = requireRole(request, 'member');
    const { id, iid } = z.object({ id: z.string(), iid: z.string() }).parse(request.params);
    const { status } = z.object({ status: z.enum(IDEA_STATI) }).parse(request.body);
    const qr = await laboratorioDellOrg(context, id);
    const idea = await prisma.idea.findFirst({
      where: { id: iid, qrId: qr.id },
      select: { id: true, status: true, published: true, email: true, wantsUpdates: true, anonymous: true },
    });
    if (!idea) throw new AppError(ErrorCode.NOT_FOUND, 'Idea non trovata');
    const published = status === 'approvata' ? (idea.status === 'approvata' ? idea.published : qr.impostazioni.autoPublish) : false;
    await prisma.idea.update({ where: { id: idea.id }, data: { status, published } });

    const tipo = status === 'approvata' && qr.impostazioni.approvalEmail ? 'approvata' : status === 'rifiutata' && qr.impostazioni.rejectionEmail ? 'rifiutata' : null;
    /* Sui piani senza email ai partecipanti (Free) non si accoda nulla; il tetto mensile lo controlla chi le spedisce. */
    const emailNelPiano = context.entitlements.limit('idealab_emails_per_month') !== 0;
    if (tipo && emailNelPiano && idea.status !== status && idea.wantsUpdates && idea.email && !idea.anonymous) {
      await prisma.ideaEmail.createMany({ data: [{ ideaId: idea.id, kind: tipo }], skipDuplicates: true });
    }
    return { ok: true, status, published };
  });

  /* Esportazione delle idee in CSV (piani che la includono). Stesse regole
     della lista: email e telefono solo a chi gestisce il laboratorio. */
  app.get('/:id/ideas/export', async (request, reply) => {
    const context = ctx(request);
    context.entitlements.assertFeature('idealab_csv_export');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const qr = await laboratorioDellOrg(context, id);
    const contatti = hasRole(context.role, 'member');
    const idee = await prisma.idea.findMany({
      where: { qrId: qr.id },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, status: true, published: true, title: true, description: true, category: true, name: true, email: true, phone: true, anonymous: true, votesCount: true },
    });
    /* Celle tra virgolette; un valore che inizia con = + - @ viene preceduto da ' perché i fogli di calcolo non lo eseguano come formula. */
    const cella = (v: unknown) => {
      let t = v == null ? '' : String(v);
      if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
      return `"${t.replace(/"/g, '""')}"`;
    };
    const righe = [
      ['Data', 'Stato', 'Nella community', 'Titolo', 'Descrizione', 'Categoria', 'Autore', 'Email', 'Telefono', 'Voti'],
      ...idee.map((i) => [
        i.createdAt.toISOString(),
        i.status,
        i.published && i.status === 'approvata' ? 'sì' : 'no',
        i.title,
        i.description,
        i.category ?? '',
        i.anonymous ? 'Anonimo' : (i.name ?? ''),
        contatti ? (i.email ?? '') : '',
        contatti ? (i.phone ?? '') : '',
        Math.max(0, i.votesCount),
      ]),
    ];
    const csv = '\uFEFF' + righe.map((r) => r.map(cella).join(';')).join('\r\n');
    return reply
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', `attachment; filename="idee-${qr.id}.csv"`)
      .send(csv);
  });

  /* Mostra o toglie un'idea approvata da "Idee della community" (i voti restano). */
  app.patch('/:id/ideas/:iid/published', async (request) => {
    const context = requireRole(request, 'member');
    const { id, iid } = z.object({ id: z.string(), iid: z.string() }).parse(request.params);
    const { published } = z.object({ published: z.boolean() }).parse(request.body);
    const qr = await laboratorioDellOrg(context, id);
    const { count } = await prisma.idea.updateMany({ where: { id: iid, qrId: qr.id, status: 'approvata' }, data: { published } });
    if (!count) throw new AppError(ErrorCode.NOT_FOUND, 'Solo le idee approvate si possono pubblicare.');
    return { ok: true, published };
  });

  app.delete('/:id/ideas/:iid', async (request) => {
    const context = requireRole(request, 'member');
    const { id, iid } = z.object({ id: z.string(), iid: z.string() }).parse(request.params);
    const qr = await laboratorioDellOrg(context, id);
    const { count } = await prisma.idea.deleteMany({ where: { id: iid, qrId: qr.id } });
    if (!count) throw new AppError(ErrorCode.NOT_FOUND, 'Idea non trovata');
    return { ok: true };
  });

  /* DenQr Form: risposte del modulo, dalla più recente. */
  async function moduloDellOrg(context: ReturnType<typeof ctx>, id: string) {
    const qr = await context.db.qrCode.findFirst({
      where: { id },
      select: {
        id: true,
        type: true,
        name: true,
        destinations: { where: { isActive: true }, orderBy: { priority: 'asc' }, take: 1, select: { payload: true } },
      },
    });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');
    if (qr.type !== 'denqrform') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Risposte disponibili solo per i DenQr Form.');
    return { id: qr.id, type: qr.type, name: qr.name, payload: qr.destinations[0]?.payload ?? {} };
  }

  app.get('/:id/form-responses', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { page, limit } = z
      .object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(25) })
      .parse(request.query);
    const qr = await moduloDellOrg(context, id);
    const where = { qrId: qr.id };
    const [totale, nonLette, righe, ultimi7] = await Promise.all([
      prisma.formSubmission.count({ where }),
      prisma.formSubmission.count({ where: { ...where, readAt: null } }),
      prisma.formSubmission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: { id: true, createdAt: true, answers: true, source: true, countryName: true, deviceType: true, readAt: true, score: true, scoreMax: true },
      }),
      prisma.formSubmission.count({ where: { ...where, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
    ]);
    return { totale, nonLette, ultimi7, page, limit, risposte: righe };
  });

  /* Segna come lette (una, o tutte con `tutte: true`). */
  app.post('/:id/form-responses/read', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const body = z.object({ ids: z.array(z.string()).max(200).optional(), tutte: z.boolean().optional() }).parse(request.body ?? {});
    const qr = await moduloDellOrg(context, id);
    const { count } = await prisma.formSubmission.updateMany({
      where: { qrId: qr.id, readAt: null, ...(body.tutte ? {} : { id: { in: body.ids ?? [] } }) },
      data: { readAt: new Date() },
    });
    return { aggiornate: count };
  });

  app.delete('/:id/form-responses/:rid', async (request) => {
    const context = requireRole(request, 'member');
    const { id, rid } = z.object({ id: z.string(), rid: z.string() }).parse(request.params);
    const qr = await moduloDellOrg(context, id);
    const { count } = await prisma.formSubmission.deleteMany({ where: { id: rid, qrId: qr.id } });
    if (!count) throw new AppError(ErrorCode.NOT_FOUND, 'Risposta non trovata');
    return { ok: true };
  });

  /* Esportazione CSV: una colonna per campo del modulo attuale, più quelle
     dei campi tolti nel frattempo (le risposte salvate se le portano dietro). */
  app.get('/:id/form-responses.csv', async (request, reply) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const qr = await moduloDellOrg(context, id);
    const righe = await prisma.formSubmission.findMany({
      where: { qrId: qr.id },
      orderBy: { createdAt: 'asc' },
      take: 50_000,
      select: { createdAt: true, answers: true, countryName: true, deviceType: true, score: true, scoreMax: true },
    });
    const dati = parsePayload('denqrform', qr.payload) as unknown as DenqrFormData;
    const colonne = new Map<string, string>();
    for (const f of formCampiDaCompilare(dati)) colonne.set(f.id, f.label?.trim() || FORM_FIELD_INFO[f.kind].etichetta);
    for (const r of righe) for (const a of (r.answers as unknown as RispostaCampo[]) ?? []) if (!colonne.has(a.id)) colonne.set(a.id, a.label);

    const cella = (v: string) => {
      /* Niente formule eseguite da Excel/Fogli (=, +, -, @ all'inizio). */
      const sicuro = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
      return /[",;\n\r]/.test(sicuro) ? `"${sicuro.replace(/"/g, '""')}"` : sicuro;
    };
    const conPunteggio = righe.some((r) => r.score != null);
    const intestazione = ['Data', ...colonne.values(), ...(conPunteggio ? ['Punteggio', 'Punti totali'] : []), 'Paese', 'Dispositivo'];
    const linee = [intestazione.map(cella).join(';')];
    for (const r of righe) {
      const perId = new Map(((r.answers as unknown as RispostaCampo[]) ?? []).map((a) => [a.id, a.value]));
      const data = r.createdAt.toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
      linee.push(
        [data, ...[...colonne.keys()].map((k) => rispostaComeTesto(perId.get(k))), ...(conPunteggio ? [r.score ?? '', r.scoreMax ?? ''] : []), r.countryName ?? '', r.deviceType ?? '']
          .map((v) => cella(String(v)))
          .join(';'),
      );
    }
    const nome = (qr.name || 'risposte').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'risposte';
    /* BOM: Excel apre l'UTF-8 con gli accenti giusti; `;` è il separatore che Excel italiano si aspetta. */
    return reply
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', `attachment; filename="${nome}-risposte.csv"`)
      .send(`\uFEFF${linee.join('\r\n')}`);
  });

  app.get('/:id/page-stats', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { days: richiesti } = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) }).parse(request.query);

    const qr = await context.db.qrCode.findFirst({ where: { id }, select: { id: true, type: true } });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');
    if (qr.type !== 'denqrpage') throw new AppError(ErrorCode.VALIDATION_FAILED, 'Statistiche disponibili solo per le DenQr Page.');

    const days = Math.min(richiesti, context.entitlements.features.analytics_retention_days || richiesti);
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - (days - 1));

    const base = { qrId: qr.id, ts: { gte: since } };
    const [views, viewsDaLink, clicks, scans, perLink, dispositivi, paesi, serieEventi, serieScansioni, visitatori] = await Promise.all([
      prisma.pageEvent.count({ where: { ...base, kind: 'view' } }),
      prisma.pageEvent.count({ where: { ...base, kind: 'view', source: 'link' } }),
      prisma.pageEvent.count({ where: { ...base, kind: 'click' } }),
      prisma.qrScanEvent.count({ where: { qrId: qr.id, ts: { gte: since } } }),
      prisma.pageEvent.groupBy({
        by: ['blockId', 'blockLabel', 'blockKind'],
        where: { ...base, kind: 'click' },
        _count: { _all: true },
        orderBy: { _count: { blockId: 'desc' } },
        take: 10,
      }),
      prisma.pageEvent.groupBy({ by: ['deviceType'], where: { ...base, kind: 'view' }, _count: { _all: true } }),
      prisma.pageEvent.groupBy({
        by: ['country', 'countryName'],
        where: { ...base, kind: 'view' },
        _count: { _all: true },
        orderBy: { _count: { country: 'desc' } },
        take: 8,
      }),
      prisma.$queryRaw<{ giorno: Date; kind: string; n: bigint }[]>`
        SELECT date_trunc('day', "ts") AS giorno, "kind", COUNT(*) AS n
        FROM "page_events" WHERE "qrId" = ${qr.id} AND "ts" >= ${since}
        GROUP BY 1, 2`,
      prisma.$queryRaw<{ giorno: Date; n: bigint }[]>`
        SELECT date_trunc('day', "ts") AS giorno, COUNT(*) AS n
        FROM "qr_scan_events" WHERE "qrId" = ${qr.id} AND "ts" >= ${since}
        GROUP BY 1`,
      /* CTR = quanti visitatori toccano almeno un link, su quanti aprono la
         pagina. Contare i click totali lo farebbe superare il 100% (una
         persona può toccare tre pulsanti). */
      prisma.$queryRaw<{ kind: string; n: bigint }[]>`
        SELECT "kind", COUNT(DISTINCT "visitorHash") AS n
        FROM "page_events" WHERE "qrId" = ${qr.id} AND "ts" >= ${since}
        GROUP BY 1`,
    ]);
    const unici = (k: string) => Number(visitatori.find((v) => v.kind === k)?.n ?? 0);

    const chiave = (d: Date) => d.toISOString().slice(0, 10);
    const serie = new Map<string, { day: string; views: number; scans: number; clicks: number }>();
    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      serie.set(chiave(d), { day: chiave(d), views: 0, scans: 0, clicks: 0 });
    }
    for (const r of serieEventi) {
      const v = serie.get(chiave(r.giorno));
      if (v) v[r.kind === 'click' ? 'clicks' : 'views'] += Number(r.n);
    }
    for (const r of serieScansioni) {
      const v = serie.get(chiave(r.giorno));
      if (v) v.scans += Number(r.n);
    }

    return {
      days,
      totals: {
        views,
        viewsFromLink: viewsDaLink,
        viewsFromQr: views - viewsDaLink,
        scans,
        clicks,
        ctr: unici('view') > 0 ? Math.min(1, unici('click') / unici('view')) : 0,
      },
      links: perLink.map((l) => ({ id: l.blockId, label: l.blockLabel ?? 'Link', kind: l.blockKind, clicks: l._count._all })),
      devices: dispositivi.map((d) => ({ device: d.deviceType ?? 'altro', count: d._count._all })).sort((a, b) => b.count - a.count),
      countries: paesi.map((p) => ({ country: p.country, name: p.countryName ?? p.country ?? 'Sconosciuto', count: p._count._all })),
      series: [...serie.values()],
    };
  });

  /* ------------------------------------------------ cambio destinazione -- */
  app.post('/:id/destination', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { payload, rules } = z
      .object({ payload: z.unknown(), rules: z.unknown().optional() })
      .parse(request.body);

    const qr = await changeDestination(context, id, payload, rules);
    return { qr: serializeQr(qr) };
  });

  /* ------------------------------------------------------------ design -- */
  app.patch('/:id/design', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const result = await updateDesign(context, id, request.body);
    return result;
  });

  /* ------------------------------------------------- azioni sul record -- */
  app.post('/:id/duplicate', async (request, reply) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const copy = await duplicateQr(context, id);
    return reply.status(201).send({ qr: serializeQr(copy) });
  });

  app.post('/:id/archive', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    await archiveQr(context, id);
    return { ok: true };
  });

  app.post('/:id/restore', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    await restoreQr(context, id);
    return { ok: true };
  });

  app.delete('/:id', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    await deleteQr(context, id);
    return { ok: true };
  });

  /* ------------------------------------------------------------ export -- */
  app.get('/:id/export', async (request, reply) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { format, size } = z
      .object({
        format: z.enum(['svg', 'png', 'pdf']).default('png'),
        size: z.coerce.number().int().min(128).max(4096).default(1024),
      })
      .parse(request.query);

    context.entitlements.assertFormat(format);

    const qr = await context.db.qrCode.findFirst({ where: { id } });
    if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

    const { svg } = await renderQr(qr.id);
    const fileName = slugify(qr.name) || 'qr-code';

    if (format === 'svg') {
      return reply
        .header('content-type', 'image/svg+xml; charset=utf-8')
        .header('content-disposition', `attachment; filename="${fileName}.svg"`)
        .send(svg);
    }

    const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } })
      .render()
      .asPng();

    if (format === 'png') {
      return reply
        .header('content-type', 'image/png')
        .header('content-disposition', `attachment; filename="${fileName}.png"`)
        .send(Buffer.from(png));
    }

    // PDF: il PNG viene centrato su una pagina A4.
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595.28, 841.89]);
    const image = await pdf.embedPng(png);
    const side = 300;
    page.drawImage(image, {
      x: (page.getWidth() - side) / 2,
      y: (page.getHeight() - side) / 2,
      width: side,
      height: side,
    });
    const bytes = await pdf.save();

    return reply
      .header('content-type', 'application/pdf')
      .header('content-disposition', `attachment; filename="${fileName}.pdf"`)
      .send(Buffer.from(bytes));
  });
}

/* ------------------------------------------------------------ helpers -- */

/**
 * Forma minima richiesta dal serializzatore: le rotte fanno `select`
 * diversi (la lista non carica tutte le colonne della cartella), quindi qui
 * dichiariamo solo i campi effettivamente letti.
 */
interface SerializableQr {
  id: string;
  name: string;
  type: string;
  mode: string;
  status: string;
  shortCode: string | null;
  pageSlug?: string | null;
  scanCount: number;
  uniqueCount: number;
  passwordHash: string | null;
  startsAt: Date | null;
  expiresAt: Date | null;
  pianoScadeIl?: Date | null;
  archivedAt?: Date | null;
  maxScans: number | null;
  utm: unknown;
  createdAt: Date;
  updatedAt: Date;
  destinations?: { payload: unknown; rules?: unknown }[];
  design?: { design: unknown } | null;
  folder?: { id: string; name: string; color: string } | null;
}

function serializeQr(qr: SerializableQr) {
  const destination = qr.destinations?.[0];
  return {
    id: qr.id,
    name: qr.name,
    type: qr.type,
    mode: qr.mode,
    status: qr.status,
    shortCode: qr.shortCode,
    shortUrl: qr.shortCode
      ? `${process.env.REDIRECT_URL ?? 'http://localhost:4001'}/${qr.shortCode}`
      : null,
    pageSlug: qr.pageSlug ?? null,
    pageUrl: qr.pageSlug ? `${config.APP_URL.replace(/\/$/, '')}/${qr.type === 'denqrform' ? 'f' : 'p'}/${qr.pageSlug}` : null,
    payload: destination?.payload ?? null,
    /* Regole Smart URL della destinazione attiva: servono alla dashboard per riaprirle nel form. */
    rules: (destination?.rules as unknown[] | null | undefined) ?? null,
    design: qr.design?.design ?? DEFAULT_DESIGN,
    folder: qr.folder ?? null,
    scans: qr.scanCount,
    uniqueScans: qr.uniqueCount,
    hasPassword: Boolean(qr.passwordHash),
    startsAt: qr.startsAt,
    expiresAt: qr.expiresAt,
    /* Piano Free: data in cui il QR dinamico smette di funzionare (6 mesi). */
    planExpiresAt: qr.pianoScadeIl ?? null,
    /* Nel cestino: da quando (si elimina per sempre dopo 30 giorni). */
    archivedAt: qr.archivedAt ?? null,
    maxScans: qr.maxScans,
    utm: qr.utm ?? null,
    createdAt: qr.createdAt,
    updatedAt: qr.updatedAt,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
