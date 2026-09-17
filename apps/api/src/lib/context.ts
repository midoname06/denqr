import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Entitlements, ErrorCode, parsePlanFeatures } from '@qrv/core';
import { forOrg, prisma, type OrgRole, type StaffRole, type TenantClient } from '@qrv/db';
import { SESSION_COOKIE, resolveSession } from './auth.js';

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
  const [subscription, counters, dynamicCount, memberCount, storage, folderCount] = await Promise.all([
    prisma.subscription.findUnique({ where: { orgId }, include: { plan: true } }),
    prisma.usageCounter.findMany({ where: { orgId } }),
    prisma.qrCode.count({
      where: { orgId, mode: 'dynamic', status: { not: 'archived' } },
    }),
    prisma.organizationMember.count({ where: { orgId } }),
    prisma.uploadedFile.aggregate({ where: { orgId }, _sum: { size: true } }),
    prisma.folder.count({ where: { orgId } }),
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
      team_seats: memberCount,
      storage_bytes: storage._sum.size ?? 0,
      ...Object.fromEntries(
        counters
          .filter((c) => c.period === 'all')
          .map((c) => [`${c.metric}_limit`, c.value]),
      ),
    },
  });
}

/**
 * Hook di autenticazione. `orgId` può essere forzato dall'header
 * `x-organization-id` per chi appartiene a più organizzazioni.
 */
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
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
