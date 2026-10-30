import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Entitlements, ErrorCode, parsePlanFeatures } from '@qrv/core';
import { forOrg, prisma, type OrgRole, type StaffRole, type TenantClient } from '@qrv/db';
import { SESSION_COOKIE, hashToken, resolveSession, safeEqual } from './auth.js';
import { cache } from '../adapters/cache.js';

/**
 * Contesto della richiesta: utente, organizzazione attiva, ruolo e
 * permessi di piano. Ogni rotta protetta lavora su `db`, che è un client
 * Prisma già vincolato all'organizzazione (isolamento multi-tenant).
 */

export interface RequestContext {
  userId: string;
  email: string;
  name: string;
  emailVerified: boolean;
  /** Staff della piattaforma: può usare le rotte /admin su tutti i tenant. */
  isAdmin: boolean;
  /** Ruolo nel pannello staff; `null` se non è staff. */
  staffRole: StaffRole | null;
  orgId: string;
  orgName: string;
  role: OrgRole;
  entitlements: Entitlements;
  db: TenantClient;
  /** Presente quando la richiesta arriva con una chiave API, non con la sessione. */
  apiKey?: { id: string; name: string; scopes: string[] };
  /** Presente quando la richiesta arriva con un token OAuth di un'app di terzi. */
  oauth?: { clientId: string; appName: string; scopes: string[] };
}

/** DenQr IdeaLab: idee ricevute ed email ai partecipanti, contate per mese in `usage_counters`. */
export const METRICA_IDEE = 'idealab_ideas';
export const METRICA_EMAIL_IDEE = 'idealab_emails';
/** DenQr Quiz: partecipazioni concluse, contate per mese (le incrementa il redirect). */
export const METRICA_QUIZ = 'quiz_attempts';
/** DenQr Lost: email di notifica al proprietario, contate per mese (le incrementa notificaLostService). */
export const METRICA_EMAIL_LOST = 'lost_emails';
/** DenQr Vote: voti ricevuti, contati per mese (li incrementa il redirect, in modo atomico). */
export const METRICA_VOTI = 'vote_votes';

/** Periodo corrente dei contatori mensili, es. "2026-09". */
export function periodoCorrente(now = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

declare module 'fastify' {
  interface FastifyRequest {
    ctx?: RequestContext;
  }
}

const ROLE_RANK: Record<OrgRole, number> = { viewer: 0, member: 1, admin: 2, owner: 3 };

export function hasRole(role: OrgRole, minimum: OrgRole): boolean {
  return (ROLE_RANK[role] ?? 0) >= (ROLE_RANK[minimum] ?? 0);
}

/** Carica piano e consumi correnti dell'organizzazione. */
export async function loadEntitlements(orgId: string): Promise<Entitlements> {
  const [subscription, counters, dynamicCount, memberCount, storage, folderCount, moduliCount, pagineCount, laboratoriCount, quizCount, oggettiCount, votazioniAttive] = await Promise.all([
    prisma.subscription.findUnique({ where: { orgId }, include: { plan: true } }),
    prisma.usageCounter.findMany({ where: { orgId } }),
    prisma.qrCode.count({
      where: { orgId, mode: 'dynamic', status: { not: 'archived' } },
    }),
    prisma.organizationMember.count({ where: { orgId } }),
    prisma.uploadedFile.aggregate({ where: { orgId }, _sum: { size: true }, _count: { _all: true } }),
    prisma.folder.count({ where: { orgId } }),
    // I moduli archiviati non contano: archiviare libera un posto.
    prisma.qrCode.count({ where: { orgId, type: 'denqrform', status: { not: 'archived' } } }),
    // Idem per le DenQr Page.
    prisma.qrCode.count({ where: { orgId, type: 'denqrpage', status: { not: 'archived' } } }),
    // E per gli spazi DenQr IdeaLab.
    prisma.qrCode.count({ where: { orgId, type: 'idealab', status: { not: 'archived' } } }),
    // E per i DenQr Quiz.
    prisma.qrCode.count({ where: { orgId, type: 'denqrquiz', status: { not: 'archived' } } }),
    // E per gli oggetti DenQr Lost.
    prisma.qrCode.count({ where: { orgId, type: 'denqrlost', status: { not: 'archived' } } }),
    // DenQr Vote: contano solo le votazioni attive (bozze, pause e chiuse no).
    prisma.qrCode.count({
      where: { orgId, type: 'denqrvote', status: { not: 'archived' }, destinations: { some: { isActive: true, payload: { path: ['stato'], equals: 'attiva' } } } },
    }),
  ]);

  const plan =
    subscription?.plan ??
    (await prisma.plan.findUnique({ where: { code: 'free' } }));

  if (!plan) {
    throw new AppError(
      ErrorCode.INTERNAL,
      'Nessun piano configurato: esegui `pnpm db:seed`',
    );
  }

  // Una sottoscrizione scaduta o non pagata torna ai limiti del piano Free.
  const degraded =
    subscription && !['active', 'trialing'].includes(subscription.status);

  const effectivePlan = degraded
    ? ((await prisma.plan.findUnique({ where: { code: 'free' } })) ?? plan)
    : plan;

  return Entitlements.from({
    planCode: effectivePlan.code,
    planName: effectivePlan.name,
    features: parsePlanFeatures(effectivePlan.features),
    usage: {
      // I conteggi veri hanno la precedenza sui contatori, che sono solo cache.
      dynamic_qr_limit: dynamicCount,
      folder_limit: folderCount,
      denqr_form_limit: moduliCount,
      denqr_page_limit: pagineCount,
      idealab_limit: laboratoriCount,
      quiz_limit: quizCount,
      lost_limit: oggettiCount,
      vote_limit: votazioniAttive,
      team_seats: memberCount,
      storage_bytes: storage._sum.size ?? 0,
      file_count_limit: storage._count._all,
      ...Object.fromEntries(
        counters
          .filter((c) => c.period === 'all')
          .map((c) => [`${c.metric}_limit`, c.value]),
      ),
      api_requests_per_month:
        counters.find((c) => c.metric === 'api_calls' && c.period === periodoCorrente())?.value ?? 0,
      /* DenQr IdeaLab: contatori del mese (una riga per mese: il mese nuovo riparte da zero, i vecchi restano). */
      idealab_ideas_per_month: counters.find((c) => c.metric === METRICA_IDEE && c.period === periodoCorrente())?.value ?? 0,
      idealab_emails_per_month: counters.find((c) => c.metric === METRICA_EMAIL_IDEE && c.period === periodoCorrente())?.value ?? 0,
      quiz_attempts_per_month: counters.find((c) => c.metric === METRICA_QUIZ && c.period === periodoCorrente())?.value ?? 0,
      lost_emails_per_month: counters.find((c) => c.metric === METRICA_EMAIL_LOST && c.period === periodoCorrente())?.value ?? 0,
      vote_votes_per_month: counters.find((c) => c.metric === METRICA_VOTI && c.period === periodoCorrente())?.value ?? 0,
    },
  });
}

/* ------------------------------------------------------------------------ *
 * Chiavi API.
 *
 * Formato: `dq_<prefisso 12>_<segreto 32>`. Nel DB c'è solo lo SHA-256 del
 * segreto; il prefisso serve a trovare la riga. Le rotte che accettano la
 * chiave sono elencate in ROTTE_API: tutto il resto (fatturazione, pannello
 * staff, account) resta riservato alla sessione del browser.
 * ------------------------------------------------------------------------ */

export const PREFISSO_CHIAVE = 'dq_';
const ROTTE_API = ['/api/v1/qr', '/api/v1/folders', '/api/v1/files', '/api/v1/analytics', '/api/v1/developer', '/api/v1/me'];
const SCRITTURA = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function chiaveDallaRichiesta(request: FastifyRequest): string | null {
  const auth = request.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const header = request.headers['x-api-key'];
  return typeof header === 'string' ? header.trim() : null;
}

const PREFISSO_OAUTH = 'dqo_';

/** Controlli comuni a chiavi API e token OAuth: rotte ammesse, scope, piano, limiti, quota. */
async function controlliAccessoProgrammatico(
  request: FastifyRequest,
  input: { orgId: string; scopes: string[]; chiaveLimite: string },
): Promise<Entitlements> {
  const url = request.routeOptions.url ?? request.url;
  if (!ROTTE_API.some((r) => url.startsWith(r)) || url.startsWith('/api/v1/developer/keys')) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Questa rotta non è disponibile con una chiave API o un token OAuth');
  }
  if (SCRITTURA.has(request.method) && !input.scopes.includes('write')) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Accesso in sola lettura: manca lo scope "write"');
  }

  const entitlements = await loadEntitlements(input.orgId);
  entitlements.assertFeature('api');

  /* Limite al minuto (cache) e quota mensile (contatore nel DB). La quota si
     incrementa per ogni richiesta autenticata, anche se poi fallisce: è il
     comportamento standard di un'API a consumo. */
  const alMinuto = entitlements.features.api_rate_limit_per_min;
  if (alMinuto > 0) {
    const n = await cache.incr(`api:rl:${input.chiaveLimite}:${Math.floor(Date.now() / 60_000)}`, 60);
    if (n > alMinuto) {
      throw new AppError(ErrorCode.RATE_LIMITED, `Troppe richieste: massimo ${alMinuto} al minuto con il tuo piano`);
    }
  }
  entitlements.assertQuota('api_requests_per_month');
  const periodo = periodoCorrente();
  await prisma.usageCounter.upsert({
    where: { orgId_metric_period: { orgId: input.orgId, metric: 'api_calls', period: periodo } },
    create: { orgId: input.orgId, metric: 'api_calls', period: periodo, value: 1 },
    update: { value: { increment: 1 } },
  });
  return entitlements;
}

async function authenticateOauth(request: FastifyRequest, token: string): Promise<void> {
  const riga = await prisma.oauthToken.findUnique({
    where: { accessTokenHash: hashToken(token) },
    include: { client: { select: { id: true, name: true, revokedAt: true } } },
  });
  if (!riga || riga.revokedAt || riga.client.revokedAt || riga.accessExpiresAt < new Date()) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Token OAuth non valido o scaduto');
  }
  const [utente, org] = await Promise.all([
    prisma.user.findUnique({ where: { id: riga.userId }, select: { email: true, name: true, suspendedAt: true } }),
    prisma.organization.findUnique({ where: { id: riga.orgId }, select: { name: true } }),
  ]);
  if (!utente || utente.suspendedAt || !org) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Token OAuth non più valido');
  }

  const entitlements = await controlliAccessoProgrammatico(request, {
    orgId: riga.orgId,
    scopes: riga.scopes,
    chiaveLimite: `oauth:${riga.clientId}:${riga.orgId}`,
  });
  if (!riga.lastUsedAt || Date.now() - riga.lastUsedAt.getTime() > 60_000) {
    void prisma.oauthToken.update({ where: { id: riga.id }, data: { lastUsedAt: new Date() } }).catch(() => undefined);
  }

  request.ctx = {
    userId: riga.userId,
    email: utente.email,
    name: utente.name,
    emailVerified: true,
    isAdmin: false,
    staffRole: null,
    orgId: riga.orgId,
    orgName: org.name,
    role: riga.scopes.includes('write') ? 'admin' : 'viewer',
    entitlements,
    db: forOrg(riga.orgId),
    oauth: { clientId: riga.client.id, appName: riga.client.name, scopes: riga.scopes },
  };
}

async function authenticateApiKey(request: FastifyRequest, chiave: string): Promise<void> {
  // `dq_` + 12 caratteri di prefisso + `_` + segreto. Il segreto è base64url e
  // può contenere `_`: si taglia a lunghezza fissa, non sul separatore.
  const m = /^dq_([A-Za-z0-9_-]{12})_[A-Za-z0-9_-]{20,}$/.exec(chiave);
  if (!m) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Chiave API non valida');
  }
  const prefix = `${PREFISSO_CHIAVE}${m[1]}`;
  const riga = await prisma.apiKey.findUnique({
    where: { prefix },
    include: { organization: { select: { id: true, name: true, ownerId: true, owner: { select: { email: true, name: true } } } } },
  });
  if (!riga || riga.revokedAt || !safeEqual(riga.keyHash, hashToken(chiave))) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Chiave API non valida o revocata');
  }

  const entitlements = await controlliAccessoProgrammatico(request, {
    orgId: riga.orgId,
    scopes: riga.scopes,
    chiaveLimite: `key:${riga.id}`,
  });
  // `lastUsedAt` al massimo una volta al minuto: non vale una scrittura a richiesta.
  if (!riga.lastUsedAt || Date.now() - riga.lastUsedAt.getTime() > 60_000) {
    void prisma.apiKey.update({ where: { id: riga.id }, data: { lastUsedAt: new Date() } }).catch(() => undefined);
  }

  request.ctx = {
    userId: riga.createdBy,
    email: riga.organization.owner.email,
    name: riga.organization.owner.name,
    emailVerified: true,
    isAdmin: false,
    staffRole: null,
    orgId: riga.orgId,
    orgName: riga.organization.name,
    role: riga.scopes.includes('write') ? 'admin' : 'viewer',
    entitlements,
    db: forOrg(riga.orgId),
    apiKey: { id: riga.id, name: riga.name, scopes: riga.scopes },
  };
}

/**
 * Hook di autenticazione. `orgId` può essere forzato dall'header
 * `x-organization-id` per chi appartiene a più organizzazioni.
 */
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  const chiaveApi = chiaveDallaRichiesta(request);
  if (chiaveApi?.startsWith(PREFISSO_CHIAVE)) {
    await authenticateApiKey(request, chiaveApi);
    return;
  }
  if (chiaveApi?.startsWith(PREFISSO_OAUTH)) {
    await authenticateOauth(request, chiaveApi);
    return;
  }

  const token = request.cookies[SESSION_COOKIE];
  if (!token) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Devi effettuare l’accesso');
  }

  const session = await resolveSession(token);
  if (!session) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Sessione scaduta: accedi di nuovo');
  }

  if (session.user.suspendedAt) {
    throw new AppError(
      ErrorCode.FORBIDDEN,
      'Questo account è stato sospeso. Contatta l’assistenza.',
    );
  }

  const memberships = session.user.memberships;
  if (memberships.length === 0) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Nessuna organizzazione associata all’account');
  }

  const requested =
    (request.headers['x-organization-id'] as string | undefined) ?? session.orgId ?? undefined;

  const membership =
    memberships.find((m) => m.orgId === requested) ?? memberships[0]!;

  request.ctx = {
    userId: session.userId,
    email: session.user.email,
    name: session.user.name,
    emailVerified: Boolean(session.user.emailVerifiedAt),
    isAdmin: session.user.isAdmin || session.user.staffRole != null,
    staffRole: session.user.staffRole ?? (session.user.isAdmin ? 'super_admin' : null),
    orgId: membership.orgId,
    orgName: membership.organization.name,
    role: membership.role,
    entitlements: await loadEntitlements(membership.orgId),
    db: forOrg(membership.orgId),
  };
}

/** Recupera il contesto già verificato. */
export function ctx(request: FastifyRequest): RequestContext {
  if (!request.ctx) {
    throw new AppError(ErrorCode.UNAUTHENTICATED, 'Devi effettuare l’accesso');
  }
  return request.ctx;
}

/** Richiede un ruolo minimo nell'organizzazione. */
export function requireRole(request: FastifyRequest, minimum: OrgRole): RequestContext {
  const context = ctx(request);
  if (!hasRole(context.role, minimum)) {
    throw new AppError(
      ErrorCode.FORBIDDEN,
      'Non hai i permessi necessari per questa operazione',
      { details: { required: minimum, actual: context.role } },
    );
  }
  return context;
}

/** I QR dinamici richiedono un indirizzo email confermato (anti-abuso). */
export function requireVerifiedEmail(request: FastifyRequest): RequestContext {
  const context = ctx(request);
  if (!context.emailVerified) {
    throw new AppError(
      ErrorCode.EMAIL_NOT_VERIFIED,
      'Conferma il tuo indirizzo email per usare questa funzione',
    );
  }
  return context;
}

/**
 * Hook: blocca l'intero gruppo di rotte finché l'email non è confermata.
 * Va aggiunto DOPO `authenticate`. Non applicarlo a `/me` né alle rotte
 * `/auth/*` (verifica, reinvio, logout devono restare raggiungibili).
 */
export async function requireVerified(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  requireVerifiedEmail(request);
}

/**
 * Hook: riserva un gruppo di rotte allo staff della piattaforma.
 * Va aggiunto DOPO `authenticate`. A differenza di `requireRole` (che guarda il
 * ruolo *dentro un'organizzazione*), qui si controlla `user.isAdmin`, che vale
 * su tutti i tenant. Le rotte admin usano `prisma` diretto, non `context.db`.
 */
export async function requireAdmin(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  const context = ctx(request);
  if (!context.isAdmin) {
    // Stesso messaggio di un 403 qualsiasi: non riveliamo l'esistenza del pannello.
    throw new AppError(ErrorCode.FORBIDDEN, 'Non hai i permessi necessari per questa operazione');
  }
}

/**
 * Aree del pannello e ruoli che ci possono entrare. `super_admin` è ovunque.
 * `admin` gestisce clienti, QR e denaro ma non chi è staff né i piani;
 * `support` legge i clienti e lavora i ticket; `editor` fa newsletter e
 * legge i ticket.
 */
export type AreaStaff =
  | 'panoramica'
  | 'clienti'
  | 'clienti.scrivi'
  | 'qr'
  | 'qr.scrivi'
  | 'abbonamenti'
  | 'pagamenti'
  | 'coupon'
  | 'piani'
  | 'supporto'
  | 'supporto.scrivi'
  | 'newsletter'
  | 'audit'
  | 'monitoraggio'
  | 'backup'
  | 'manutenzione'
  | 'staff'
  | 'impostazioni';

const PERMESSI: Record<Exclude<StaffRole, 'super_admin'>, AreaStaff[]> = {
  admin: [
    'panoramica', 'clienti', 'clienti.scrivi', 'qr', 'qr.scrivi', 'abbonamenti', 'pagamenti', 'coupon',
    'supporto', 'supporto.scrivi', 'newsletter', 'audit', 'monitoraggio', 'backup', 'manutenzione',
  ],
  support: ['panoramica', 'clienti', 'qr', 'supporto', 'supporto.scrivi', 'monitoraggio'],
  editor: ['panoramica', 'newsletter', 'supporto'],
};

export function puoStaff(role: StaffRole | null, area: AreaStaff): boolean {
  if (!role) return false;
  if (role === 'super_admin') return true;
  return PERMESSI[role].includes(area);
}

/** Hook per un gruppo di rotte admin: solo i ruoli con accesso all'area. */
export function requireArea(area: AreaStaff) {
  return async (request: FastifyRequest): Promise<void> => {
    const context = ctx(request);
    if (!puoStaff(context.staffRole, area)) {
      throw new AppError(ErrorCode.FORBIDDEN, 'Il tuo ruolo staff non può fare questa operazione');
    }
  };
}

/** Controllo puntuale dentro una rotta (es. scrittura in un'area di lettura). */
export function requireStaffArea(request: FastifyRequest, area: AreaStaff): RequestContext {
  const context = ctx(request);
  if (!puoStaff(context.staffRole, area)) {
    throw new AppError(ErrorCode.FORBIDDEN, 'Il tuo ruolo staff non può fare questa operazione');
  }
  return context;
}
