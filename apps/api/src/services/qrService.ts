import argon2 from 'argon2';
import {
  AppError,
  DEFAULT_DESIGN,
  ErrorCode,
  assertModeSupported,
  buildMatrix,
  encodeQrContent,
  generateShortCode,
  getPlugin,
  idealabFuoriPiano,
  limitiIdeaLab,
  limitiQuiz,
  quizFuoriPiano,
  limitiLost,
  lostFuoriPiano,
  limitiVote,
  voteFuoriPiano,
  statoVoto,
  stesseOpzioni,
  parseDesign,
  parsePayload,
  renderSvg,
  rulesSchema,
  validateDesign,
  type IdeaLabData,
  type QrDesign,
  type QuizData,
  type LostData,
  type VoteData,
} from '@qrv/core';
import { prisma, type Prisma, emitEvent } from '@qrv/db';
import { config } from '../config.js';
import { QR_INVALIDATE_CHANNEL, cache, qrCacheKey } from '../adapters/cache.js';
import type { RequestContext } from '../lib/context.js';
import { AuditAction, audit } from '../lib/audit.js';
import { adottaFileEsterni } from './fileEsterniService.js';

/**
 * Logica di dominio dei QR Code. Le rotte restano sottili: qui stanno le
 * regole (quote, modalità supportate, storico delle destinazioni, cache).
 */

export interface CreateQrInput {
  name: string;
  type: string;
  mode: 'static' | 'dynamic';
  payload: unknown;
  design?: unknown;
  folderId?: string | null;
  campaignId?: string | null;
  password?: string | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  maxScans?: number | null;
  utm?: Record<string, string> | null;
  rules?: unknown;
}

/** Genera uno short code garantito univoco. */
async function allocateShortCode(): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const code = generateShortCode(attempt < 8 ? 7 : 9);
    const taken = await prisma.qrCode.findUnique({ where: { shortCode: code } });
    if (!taken) return code;
  }
  throw new AppError(ErrorCode.INTERNAL, 'Impossibile generare uno short code univoco');
}

/** Rimuove la configurazione dalla cache dei nodi di redirect. */
export async function invalidateQrCache(shortCode: string | null): Promise<void> {
  if (!shortCode) return;
  await cache.del(qrCacheKey(shortCode));
  await cache.publish(QR_INVALIDATE_CHANNEL, shortCode);
  // Senza Redis il publish qui sopra resta in questo processo: il redirect
  // riceve l'avviso da Postgres (apps/redirect/src/invalidazioniPg.ts).
  if (cache.driver === 'memory') {
    await prisma.$executeRaw`SELECT pg_notify('qr_invalidate', ${shortCode})`.catch((error: unknown) => {
      console.warn('[cache] pg_notify non riuscito:', (error as Error).message);
    });
  }
}

/**
 * Verifica che le funzioni richieste siano incluse nel piano.
 * Tutto passa dall'EntitlementService: nessun controllo sul codice del piano.
 */
function assertOptionsAllowed(context: RequestContext, input: Partial<CreateQrInput>): void {
  const { entitlements } = context;
  if (input.password) entitlements.assertFeature('password_protection');
  if (input.expiresAt || input.startsAt) entitlements.assertFeature('expiration');
  if (input.utm && Object.keys(input.utm).length > 0) entitlements.assertFeature('utm');
  if (Array.isArray(input.rules) && input.rules.length > 0) {
    entitlements.assertFeature('smart_url');
  }
}


/** Payload compatto del QR negli eventi webhook. */
export function qrPerEvento(qr: { id: string; name: string; type: string; mode: string; status: string; shortCode: string | null }) {
  return { id: qr.id, name: qr.name, type: qr.type, mode: qr.mode, status: qr.status, short_code: qr.shortCode };
}

export async function createQr(context: RequestContext, inputOriginale: CreateQrInput) {
  // File di un'altra organizzazione: copiati in questa prima di salvare.
  const input = {
    ...inputOriginale,
    payload: await adottaFileEsterni(context, inputOriginale.payload),
    design: await adottaFileEsterni(context, inputOriginale.design),
  };
  const plugin = getPlugin(input.type);
  assertModeSupported(plugin.id, input.mode);

  // Il payload viene validato dallo schema del tipo prima di toccare il DB.
  const payload = parsePayload(plugin.id, input.payload);

  if (input.mode === 'dynamic') {
    context.entitlements.assertQuota('dynamic_qr_limit');
  }
  // Il menu digitale è una funzione dei piani a pagamento.
  if (plugin.id === 'menu') context.entitlements.assertFeature('menu');
  if (plugin.id === 'denqrpage') {
    context.entitlements.assertFeature('denqr_page');
    context.entitlements.assertQuota('denqr_page_limit');
  }
  if (plugin.id === 'denqrform') {
    context.entitlements.assertFeature('denqr_form');
    context.entitlements.assertQuota('denqr_form_limit');
  }
  if (plugin.id === 'idealab') {
    context.entitlements.assertQuota('idealab_limit');
    assertIdeaLabNelPiano(context, payload);
  }
  if (plugin.id === 'denqrquiz') {
    context.entitlements.assertQuota('quiz_limit');
    assertQuizNelPiano(context, payload);
  }
  if (plugin.id === 'denqrlost') {
    context.entitlements.assertQuota('lost_limit');
    assertLostNelPiano(context, payload);
  }
  if (plugin.id === 'denqrvote') {
    assertVoteNelPiano(context, payload);
    if (statoVoto(payload as Partial<VoteData>) === 'attiva') context.entitlements.assertQuota('vote_limit');
  }
  assertOptionsAllowed(context, input);

  const design = parseDesign({ ...DEFAULT_DESIGN, ...(input.design ?? {}) });
  const rules = input.rules ? rulesSchema.parse(input.rules) : null;

  const shortCode = input.mode === 'dynamic' ? await allocateShortCode() : null;

  // Prima di salvare verifichiamo che il codice sia davvero generabile.
  const content = encodeQrContent({
    typeId: plugin.id,
    mode: input.mode,
    payload,
    shortCode,
    redirectBaseUrl: config.REDIRECT_URL,
  });
  const matrix = buildMatrix(content, design.errorCorrection);
  const check = validateDesign(design, matrix);
  if (!check.ok) {
    throw new AppError(
      ErrorCode.QR_UNREADABLE_DESIGN,
      'Il design scelto rende il QR Code illeggibile',
      { details: { issues: check.issues } },
    );
  }

  const qr = await prisma.qrCode.create({
    data: {
      orgId: context.orgId,
      name: input.name.trim(),
      type: plugin.id,
      mode: input.mode,
      shortCode,
      folderId: input.folderId ?? null,
      campaignId: input.campaignId ?? null,
      passwordHash: input.password ? await argon2.hash(input.password) : null,
      startsAt: input.startsAt ? new Date(input.startsAt) : null,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      maxScans: input.maxScans ?? null,
      utm: (input.utm ?? undefined) as Prisma.InputJsonValue | undefined,
      createdBy: context.userId,
      destinations: {
        create: {
          orgId: context.orgId,
          payload: payload as Prisma.InputJsonValue,
          rules: (rules ?? undefined) as Prisma.InputJsonValue | undefined,
          isActive: true,
          createdBy: context.userId,
        },
      },
      design: {
        create: { orgId: context.orgId, design: design as unknown as Prisma.InputJsonValue },
      },
    },
    include: { destinations: { where: { isActive: true } }, design: true },
  });

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_CREATED,
    targetType: 'qr',
    targetId: qr.id,
    metadata: { type: plugin.id, mode: input.mode },
  });
  void emitEvent({ orgId: context.orgId, type: 'qr.created', payload: qrPerEvento(qr) }).catch(() => undefined);

  return { qr, warnings: check.issues };
}

/**
 * Cambia la destinazione di un QR dinamico.
 * Non sovrascrive: disattiva la riga corrente e ne crea una nuova, così lo
 * storico resta completo e l'audit è verificabile.
 */
/**
 * DenQr IdeaLab: le impostazioni del laboratorio devono stare nel piano
 * (voti, numero di categorie, pagina senza marchio). Controllo sul server:
 * la dashboard le disattiva già, ma qui passa anche chi usa l'API.
 */
function assertIdeaLabNelPiano(context: RequestContext, payload: unknown) {
  const limiti = limitiIdeaLab(context.entitlements.features);
  const fuori = idealabFuoriPiano(payload as Partial<IdeaLabData>, limiti);
  if (!fuori) return;
  if (fuori.motivo === 'voti') context.entitlements.assertFeature('idealab_voting');
  if (fuori.motivo === 'marchio') context.entitlements.assertFeature('idealab_hide_branding');
  throw new AppError(
    ErrorCode.QUOTA_EXCEEDED,
    `Il piano ${context.entitlements.planName} consente al massimo ${fuori.limite} categorie per spazio IdeaLab.`,
    { details: { feature: 'idealab_categories_limit', limit: fuori.limite, planCode: context.entitlements.planCode } },
  );
}

/** DenQr Quiz: numero di domande, classifica e marchio entro il piano (anche per chi passa dall'API). */
function assertQuizNelPiano(context: RequestContext, payload: unknown) {
  const fuori = quizFuoriPiano(payload as Partial<QuizData>, limitiQuiz(context.entitlements.features));
  if (!fuori) return;
  if (fuori.motivo === 'classifica') context.entitlements.assertFeature('quiz_full_stats');
  if (fuori.motivo === 'marchio') context.entitlements.assertFeature('quiz_hide_branding');
  throw new AppError(
    ErrorCode.QUOTA_EXCEEDED,
    `Il piano ${context.entitlements.planName} consente al massimo ${fuori.limite} domande per quiz.`,
    { details: { feature: 'quiz_questions_limit', limit: fuori.limite, planCode: context.entitlements.planCode } },
  );
}

/** DenQr Lost: marchio nascosto solo sui piani che lo includono (anche per chi passa dall'API). */
function assertLostNelPiano(context: RequestContext, payload: unknown) {
  if (lostFuoriPiano(payload as Partial<LostData>, limitiLost(context.entitlements.features))) context.entitlements.assertFeature('lost_hide_branding');
}

/** DenQr Vote: risposte entro il piano e marchio nascosto solo dove è incluso (anche per chi passa dall'API). */
function assertVoteNelPiano(context: RequestContext, payload: unknown) {
  const fuori = voteFuoriPiano(payload as Partial<VoteData>, limitiVote(context.entitlements.features));
  if (!fuori) return;
  if (fuori.motivo === 'marchio') context.entitlements.assertFeature('vote_hide_branding');
  throw new AppError(
    ErrorCode.QUOTA_EXCEEDED,
    `Il piano ${context.entitlements.planName} consente al massimo ${fuori.limite} risposte per votazione.`,
    { details: { feature: 'vote_options_limit', limit: fuori.limite, planCode: context.entitlements.planCode } },
  );
}

/**
 * DenQr Vote, al salvataggio: dopo il primo voto le risposte non cambiano
 * (i risultati diventerebbero incoerenti: si duplica la votazione); avviare
 * o riprendere una votazione occupa un posto tra le attive del piano.
 */
async function assertVotazioneModificabile(context: RequestContext, qrId: string, prima: unknown, dopo: unknown) {
  const vecchia = (prima ?? {}) as Partial<VoteData>;
  const nuova = dopo as Partial<VoteData>;
  if (!stesseOpzioni(vecchia.opzioni, nuova.opzioni) && (await prisma.voteBallot.count({ where: { qrId } })) > 0) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Le risposte non si possono cambiare dopo il primo voto: duplica la votazione per una nuova sessione.');
  }
  if (statoVoto(nuova) === 'attiva' && statoVoto(vecchia) !== 'attiva') context.entitlements.assertQuota('vote_limit');
}

export async function changeDestination(
  context: RequestContext,
  qrId: string,
  payloadOriginale: unknown,
  rules?: unknown,
) {
  const payload = await adottaFileEsterni(context, payloadOriginale);
  const qr = await context.db.qrCode.findFirst({
    where: { id: qrId },
    include: { destinations: { where: { isActive: true } } },
  });
  if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

  if (qr.mode === 'static') {
    throw new AppError(
      ErrorCode.QR_STATIC_NOT_EDITABLE,
      'Un QR statico contiene i dati nel codice stesso: per cambiarli devi generarne uno nuovo.',
    );
  }

  const parsed = parsePayload(qr.type, payload);
  if (qr.type === 'menu') context.entitlements.assertFeature('menu');
  if (qr.type === 'denqrpage') context.entitlements.assertFeature('denqr_page');
  if (qr.type === 'denqrform') context.entitlements.assertFeature('denqr_form');
  if (qr.type === 'idealab') assertIdeaLabNelPiano(context, parsed);
  if (qr.type === 'denqrquiz') assertQuizNelPiano(context, parsed);
  if (qr.type === 'denqrlost') assertLostNelPiano(context, parsed);
  if (qr.type === 'denqrvote') {
    assertVoteNelPiano(context, parsed);
    await assertVotazioneModificabile(context, qr.id, qr.destinations[0]?.payload, parsed);
  }
  const parsedRules = rules ? rulesSchema.parse(rules) : null;
  if (parsedRules && parsedRules.length > 0) {
    context.entitlements.assertFeature('smart_url');
  }

  await prisma.$transaction([
    prisma.qrDestination.updateMany({
      where: { qrId: qr.id, orgId: context.orgId, isActive: true },
      data: { isActive: false },
    }),
    prisma.qrDestination.create({
      data: {
        qrId: qr.id,
        orgId: context.orgId,
        payload: parsed as Prisma.InputJsonValue,
        rules: (parsedRules ?? undefined) as Prisma.InputJsonValue | undefined,
        isActive: true,
        createdBy: context.userId,
      },
    }),
    prisma.qrCode.update({ where: { id: qr.id }, data: { updatedAt: new Date() } }),
  ]);

  await invalidateQrCache(qr.shortCode);

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_DESTINATION_CHANGED,
    targetType: 'qr',
    targetId: qr.id,
    metadata: { previous: qr.destinations[0]?.payload ?? null },
  });
  void emitEvent({
    orgId: context.orgId,
    type: 'qr.destination_changed',
    payload: { ...qrPerEvento(qr), destination: parsed as Prisma.InputJsonValue },
  }).catch(() => undefined);

  return prisma.qrCode.findUniqueOrThrow({
    where: { id: qr.id },
    include: { destinations: { where: { isActive: true } }, design: true },
  });
}

export async function updateDesign(
  context: RequestContext,
  qrId: string,
  designOriginale: unknown,
) {
  const qr = await context.db.qrCode.findFirst({ where: { id: qrId } });
  if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

  const design = parseDesign(await adottaFileEsterni(context, designOriginale));
  const content = await buildContentFor(qr.id);
  const matrix = buildMatrix(content, design.errorCorrection);
  const check = validateDesign(design, matrix);
  if (!check.ok) {
    throw new AppError(
      ErrorCode.QR_UNREADABLE_DESIGN,
      'Il design scelto rende il QR Code illeggibile',
      { details: { issues: check.issues } },
    );
  }

  await prisma.qrDesign.upsert({
    where: { qrId: qr.id },
    create: {
      qrId: qr.id,
      orgId: context.orgId,
      design: design as unknown as Prisma.InputJsonValue,
    },
    update: { design: design as unknown as Prisma.InputJsonValue },
  });

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_DESIGN_CHANGED,
    targetType: 'qr',
    targetId: qr.id,
  });

  return { design, warnings: check.issues };
}

/** Contenuto codificato nel QR (short URL per i dinamici). */
export async function buildContentFor(qrId: string): Promise<string> {
  const qr = await prisma.qrCode.findUniqueOrThrow({
    where: { id: qrId },
    include: { destinations: { where: { isActive: true }, take: 1 } },
  });

  return encodeQrContent({
    typeId: qr.type,
    mode: qr.mode,
    payload: qr.destinations[0]?.payload ?? {},
    shortCode: qr.shortCode,
    redirectBaseUrl: config.REDIRECT_URL,
  });
}

/** SVG pronto per l'export o l'anteprima. */
export async function renderQr(qrId: string, overrides?: Partial<QrDesign>) {
  const [content, record] = await Promise.all([
    buildContentFor(qrId),
    prisma.qrDesign.findUnique({ where: { qrId } }),
  ]);

  const design = parseDesign({ ...(record?.design as object | undefined), ...overrides });
  const matrix = buildMatrix(content, design.errorCorrection);
  return {
    svg: renderSvg(matrix, design, { idPrefix: qrId.slice(-8) }),
    design,
    matrix,
    content,
  };
}

export async function archiveQr(context: RequestContext, qrId: string) {
  const qr = await context.db.qrCode.findFirst({ where: { id: qrId } });
  if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

  await prisma.qrCode.update({
    where: { id: qr.id },
    data: { status: 'archived', archivedAt: new Date() },
  });
  await invalidateQrCache(qr.shortCode);

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_ARCHIVED,
    targetType: 'qr',
    targetId: qr.id,
  });
  void emitEvent({ orgId: context.orgId, type: 'qr.archived', payload: qrPerEvento({ ...qr, status: 'archived' }) }).catch(() => undefined);
}

/**
 * Riporta un QR dal cestino: torna attivo con lo stesso shortCode, quindi le
 * copie stampate ricominciano a funzionare senza ristampare nulla.
 */
export async function restoreQr(context: RequestContext, qrId: string) {
  const qr = await context.db.qrCode.findFirst({ where: { id: qrId } });
  if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');
  if (qr.status !== 'archived') return;

  // Un dinamico ripristinato conta di nuovo nella quota del piano.
  if (qr.mode === 'dynamic') context.entitlements.assertQuota('dynamic_qr_limit');
  if (qr.type === 'denqrform') {
    context.entitlements.assertFeature('denqr_form');
    context.entitlements.assertQuota('denqr_form_limit');
  }
  if (qr.type === 'denqrpage') {
    context.entitlements.assertFeature('denqr_page');
    context.entitlements.assertQuota('denqr_page_limit');
  }
  if (qr.type === 'idealab') context.entitlements.assertQuota('idealab_limit');
  if (qr.type === 'denqrquiz') context.entitlements.assertQuota('quiz_limit');
  if (qr.type === 'denqrlost') context.entitlements.assertQuota('lost_limit');
  if (qr.type === 'denqrvote') {
    const attuale = await prisma.qrDestination.findFirst({ where: { qrId: qr.id, isActive: true }, select: { payload: true } });
    if (statoVoto((attuale?.payload ?? {}) as Partial<VoteData>) === 'attiva') context.entitlements.assertQuota('vote_limit');
  }

  await prisma.qrCode.update({
    where: { id: qr.id },
    data: { status: 'active', archivedAt: null },
  });
  await invalidateQrCache(qr.shortCode);

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_UPDATED,
    targetType: 'qr',
    targetId: qr.id,
    metadata: { restored: true },
  });
  void emitEvent({ orgId: context.orgId, type: 'qr.updated', payload: { ...qrPerEvento({ ...qr, status: 'active' }), restored: true } }).catch(() => undefined);
}

export async function deleteQr(context: RequestContext, qrId: string) {
  const qr = await context.db.qrCode.findFirst({ where: { id: qrId } });
  if (!qr) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

  // La cancellazione elimina anche eventi e destinazioni (onDelete: Cascade).
  await prisma.qrCode.delete({ where: { id: qr.id } });
  await invalidateQrCache(qr.shortCode);

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_DELETED,
    targetType: 'qr',
    targetId: qr.id,
    metadata: { name: qr.name, type: qr.type },
  });
  void emitEvent({ orgId: context.orgId, type: 'qr.deleted', payload: qrPerEvento(qr) }).catch(() => undefined);
}

export async function duplicateQr(context: RequestContext, qrId: string) {
  const source = await context.db.qrCode.findFirst({
    where: { id: qrId },
    include: { destinations: { where: { isActive: true }, take: 1 }, design: true },
  });
  if (!source) throw new AppError(ErrorCode.QR_NOT_FOUND, 'QR Code non trovato');

  if (source.mode === 'dynamic') {
    context.entitlements.assertQuota('dynamic_qr_limit');
  }
  if (source.type === 'denqrform') context.entitlements.assertQuota('denqr_form_limit');
  if (source.type === 'denqrpage') context.entitlements.assertQuota('denqr_page_limit');
  if (source.type === 'idealab') context.entitlements.assertQuota('idealab_limit');
  if (source.type === 'denqrquiz') context.entitlements.assertQuota('quiz_limit');
  if (source.type === 'denqrlost') context.entitlements.assertQuota('lost_limit');

  const copy = await prisma.qrCode.create({
    data: {
      orgId: context.orgId,
      name: `${source.name} (copia)`,
      type: source.type,
      mode: source.mode,
      shortCode: source.mode === 'dynamic' ? await allocateShortCode() : null,
      folderId: source.folderId,
      campaignId: source.campaignId,
      utm: (source.utm ?? undefined) as Prisma.InputJsonValue | undefined,
      createdBy: context.userId,
      destinations: {
        create: {
          orgId: context.orgId,
          /* DenQr Vote: la copia è una sessione nuova, quindi parte in bozza e senza voti. */
          payload: (source.type === 'denqrvote' ? { ...((source.destinations[0]?.payload ?? {}) as object), stato: 'bozza' } : (source.destinations[0]?.payload ?? {})) as Prisma.InputJsonValue,
          rules: (source.destinations[0]?.rules ?? undefined) as Prisma.InputJsonValue | undefined,
          isActive: true,
          createdBy: context.userId,
        },
      },
      design: {
        create: {
          orgId: context.orgId,
          design: (source.design?.design ?? DEFAULT_DESIGN) as Prisma.InputJsonValue,
        },
      },
    },
    include: { destinations: { where: { isActive: true } }, design: true },
  });

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.QR_DUPLICATED,
    targetType: 'qr',
    targetId: copy.id,
    metadata: { sourceId: source.id },
  });

  return copy;
}
