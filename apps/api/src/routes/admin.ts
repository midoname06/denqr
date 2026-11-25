import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { authenticate, ctx, puoStaff, requireAdmin, requireStaffArea, type AreaStaff } from '../lib/context.js';
import { abbonamentiRoutes } from './admin/abbonamenti.js';
import { pagamentiRoutes } from './admin/pagamenti.js';
import { pianiRoutes } from './admin/piani.js';
import { couponRoutes } from './admin/coupon.js';
import { supportoRoutes } from './admin/supporto.js';
import { monitoraggioRoutes } from './admin/monitoraggio.js';
import { staffRoutes } from './admin/staff.js';
import { impostazioniRoutes } from './admin/impostazioni.js';
import { issueVerificationToken } from '../lib/auth.js';
import { emails } from '../lib/emails.js';
import { AuditAction, audit } from '../lib/audit.js';
import { clientIp } from '../lib/http.js';
import { storage } from '../adapters/storage.js';
import { regalaPiano, revocaRegalo } from '../services/regaloService.js';
import { invalidateQrCache } from '../services/qrService.js';
import { impostaManutenzione, leggiManutenzione } from '../lib/manutenzione.js';
import {
  creaBackup,
  eliminaBackup,
  listaBackup,
  urlDownloadBackup,
} from '../services/backupService.js';
import {
  disiscriviContatto,
  sincronizzaContatto,
  sincronizzazioneAttiva,
} from '../adapters/audience.js';

/**
 * Pannello di piattaforma (`/api/v1/admin`).
 *
 * A differenza di tutte le altre rotte, qui si usa `prisma` diretto e NON
 * `context.db`: lo staff deve vedere attraverso i tenant, non dentro uno solo.
 * L'accesso è chiuso da `requireAdmin` (flag `user.isAdmin`), che è una cosa
 * diversa dal ruolo `admin` dentro un'organizzazione.
 */

const GIORNO = 86_400_000;

function inizioGiorno(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function inizioMese(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

const paginazione = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(25),
});

function saltaEPrendi(q: { page: number; perPage: number }) {
  return { skip: (q.page - 1) * q.perPage, take: q.perPage };
}

/** L'invio email non deve far fallire l'azione admin: l'errore resta nei log. */
function inviaEmail(promise: Promise<void>): void {
  promise.catch((error) => console.error('[admin][email] invio fallito:', error));
}

/** Area del pannello per ciascuna rotta esistente: chi non la può usare riceve 403. */
function areaDellaRotta(url: string, method: string): AreaStaff | null {
  const p = url.replace(/^\/api\/v1\/admin/, '');
  const scrive = method !== 'GET';
  if (p.startsWith('/overview')) return 'panoramica';
  if (p.startsWith('/users') || p.startsWith('/organizations')) return scrive ? 'clienti.scrivi' : 'clienti';
  if (p.startsWith('/qr') || p.startsWith('/scans')) return scrive ? 'qr.scrivi' : 'qr';
  if (p.startsWith('/newsletter')) return 'newsletter';
  if (p.startsWith('/audit')) return 'audit';
  if (p.startsWith('/backups')) return 'backup';
  if (p.startsWith('/manutenzione')) return 'manutenzione';
  if (p.startsWith('/plans')) return 'abbonamenti';
  return null;
}

export async function adminRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireAdmin);
  app.addHook('preHandler', async (request) => {
    const area = areaDellaRotta(request.routeOptions.url ?? request.url, request.method);
    if (area) requireStaffArea(request, area);
  });

  await app.register(abbonamentiRoutes, { prefix: '/subscriptions' });
  await app.register(pagamentiRoutes, { prefix: '/payments' });
  await app.register(pianiRoutes, { prefix: '/piani' });
  await app.register(couponRoutes, { prefix: '/coupon' });
  await app.register(supportoRoutes, { prefix: '/tickets' });
  await app.register(monitoraggioRoutes, { prefix: '/monitoring' });
  await app.register(staffRoutes, { prefix: '/staff' });
  await app.register(impostazioniRoutes, { prefix: '/settings' });

  /* ---------------------------------------------------------- manutenzione -- */
  app.get('/manutenzione', async () => leggiManutenzione());

  app.put('/manutenzione', async (request) => {
    const context = ctx(request);
    const input = z
      .object({ attiva: z.boolean(), messaggio: z.string().trim().max(300).optional() })
      .parse(request.body);
    const stato = await impostaManutenzione(input);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.MAINTENANCE_CHANGED,
      metadata: { attiva: stato.attiva, messaggio: stato.messaggio },
    });
    return stato;
  });

  /* ---------------------------------------------------------------- backup -- */
  app.get('/backups', async () => ({ backups: await listaBackup() }));

  app.post('/backups', async (request) => {
    const context = ctx(request);
    const backup = await creaBackup('manuale', context.userId);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.BACKUP_CREATED,
      metadata: { id: backup.id, sizeBytes: backup.sizeBytes },
    });
    return backup;
  });

  app.get('/backups/:id/download', async (request) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    return { url: await urlDownloadBackup(id) };
  });

  app.delete('/backups/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    await eliminaBackup(id);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.BACKUP_DELETED,
      metadata: { id },
    });
    return { ok: true };
  });

  /* -------------------------------------------------------------- notifiche -- */
  /**
   * Nuovi utenti e nuovi ticket dopo le date indicate (l'ultima volta che lo
   * staff li ha visti, tenuta nel browser). Ogni parte esce solo se il ruolo
   * può vedere l'area corrispondente; il pannello lo interroga ogni 30 s.
   */
  app.get('/notifiche', async (request) => {
    const q = z
      .object({
        utentiDal: z.coerce.date().optional(),
        ticketDal: z.coerce.date().optional(),
        abbonamentiDal: z.coerce.date().optional(),
      })
      .parse(request.query);
    const { staffRole } = ctx(request);
    const minimo = new Date(Date.now() - 30 * GIORNO);
    const dal = (d: Date | undefined) => (d && d > minimo ? d : minimo);

    const utenti = puoStaff(staffRole, 'clienti')
      ? await Promise.all([
          prisma.user.count({ where: { createdAt: { gt: dal(q.utentiDal) } } }),
          prisma.user.findMany({
            where: { createdAt: { gt: dal(q.utentiDal) } },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: { id: true, name: true, email: true, createdAt: true },
          }),
        ])
      : null;

    const ticket = puoStaff(staffRole, 'supporto')
      ? await Promise.all([
          prisma.supportTicket.count({ where: { createdAt: { gt: dal(q.ticketDal) } } }),
          prisma.supportTicket.findMany({
            where: { createdAt: { gt: dal(q.ticketDal) } },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: { id: true, numero: true, oggetto: true, nome: true, priorita: true, createdAt: true },
          }),
        ])
      : null;

    const dalAbbonamenti = { action: AuditAction.SUBSCRIPTION_STARTED, createdAt: { gt: dal(q.abbonamentiDal) } };
    const abbonamenti = puoStaff(staffRole, 'abbonamenti')
      ? await Promise.all([
          prisma.auditLog.count({ where: dalAbbonamenti }),
          prisma.auditLog.findMany({
            where: dalAbbonamenti,
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
              id: true,
              metadata: true,
              createdAt: true,
              organization: { select: { id: true, name: true, owner: { select: { id: true, email: true } } } },
            },
          }),
        ])
      : null;

    return {
      ora: new Date().toISOString(),
      abbonamenti: abbonamenti && {
        nuovi: abbonamenti[0],
        ultimi: abbonamenti[1].map((a) => {
          const m = (a.metadata ?? {}) as { planName?: string; importo?: string; interval?: string | null };
          return {
            id: a.id,
            piano: m.planName ?? '',
            importo: m.importo ?? '',
            annuale: m.interval === 'year',
            org: a.organization.name,
            email: a.organization.owner.email,
            ownerId: a.organization.owner.id,
            createdAt: a.createdAt.toISOString(),
          };
        }),
      },
      utenti: utenti && {
        nuovi: utenti[0],
        ultimi: utenti[1].map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
      },
      ticket: ticket && {
        nuovi: ticket[0],
        ultimi: ticket[1].map((t) => ({ ...t, createdAt: t.createdAt.toISOString() })),
      },
    };
  });

  /* ------------------------------------------------------------ panoramica -- */
  app.get('/overview', async () => {
    const ora = new Date();
    const da7 = new Date(ora.getTime() - 7 * GIORNO);
    const da30 = new Date(ora.getTime() - 30 * GIORNO);

    const [
      utenti,
      utentiVerificati,
      utentiSospesi,
      utenti7,
      utenti30,
      organizzazioni,
      qrTotali,
      qrDinamici,
      scansioniTotali,
      scansioni7,
      scansioni30,
      perPiano,
      spazio,
      giornaliero,
      ultimiUtenti,
      scansioniOggi,
      nuoviAbbonamenti30,
      entrate30,
      entrateMese,
      erroriStripe24,
      loginFalliti24,
      ticketAperti,
      abbonamentiAttivi,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { emailVerifiedAt: { not: null } } }),
      prisma.user.count({ where: { suspendedAt: { not: null } } }),
      prisma.user.count({ where: { createdAt: { gte: da7 } } }),
      prisma.user.count({ where: { createdAt: { gte: da30 } } }),
      prisma.organization.count(),
      prisma.qrCode.count(),
      prisma.qrCode.count({ where: { mode: 'dynamic' } }),
      prisma.qrScanEvent.count(),
      prisma.qrScanEvent.count({ where: { ts: { gte: da7 } } }),
      prisma.qrScanEvent.count({ where: { ts: { gte: da30 } } }),
      prisma.subscription.groupBy({
        by: ['planId', 'status'],
        _count: { _all: true },
      }),
      prisma.uploadedFile.aggregate({ _sum: { size: true } }),
      prisma.qrScanDaily.groupBy({
        by: ['day'],
        where: { day: { gte: da30 } },
        _sum: { scans: true, uniques: true },
        orderBy: { day: 'asc' },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        select: {
          id: true,
          email: true,
          name: true,
          emailVerifiedAt: true,
          createdAt: true,
        },
      }),
      prisma.qrScanEvent.count({ where: { ts: { gte: inizioGiorno(ora) } } }),
      prisma.subscription.count({
        where: { createdAt: { gte: da30 }, status: { in: ['active', 'trialing'] }, plan: { priceMonthly: { gt: 0 } } },
      }),
      prisma.invoice.aggregate({ _sum: { amountPaid: true }, where: { status: 'paid', issuedAt: { gte: da30 } } }),
      prisma.invoice.aggregate({ _sum: { amountPaid: true }, where: { status: 'paid', issuedAt: { gte: inizioMese(ora) } } }),
      prisma.stripeEvent.count({ where: { esito: 'errore', createdAt: { gte: new Date(ora.getTime() - GIORNO) } } }),
      prisma.loginAttempt.count({ where: { riuscito: false, createdAt: { gte: new Date(ora.getTime() - GIORNO) } } }),
      prisma.supportTicket.count({ where: { stato: { in: ['aperto', 'in_lavorazione'] } } }),
      prisma.subscription.findMany({
        where: { status: { in: ['active', 'trialing'] } },
        select: { interval: true, plan: { select: { priceMonthly: true, priceYearly: true } } },
      }),
    ]);

    const mrr = abbonamentiAttivi.reduce(
      (acc, s) => acc + (s.interval === 'year' ? Math.round(s.plan.priceYearly / 12) : s.plan.priceMonthly),
      0,
    );

    const piani = await prisma.plan.findMany({
      select: { id: true, code: true, name: true, sortOrder: true },
      orderBy: { sortOrder: 'asc' },
    });
    const nomePiano = new Map(piani.map((p) => [p.id, p]));

    return {
      utenti: {
        totali: utenti,
        verificati: utentiVerificati,
        sospesi: utentiSospesi,
        ultimi7: utenti7,
        ultimi30: utenti30,
      },
      organizzazioni,
      qr: { totali: qrTotali, dinamici: qrDinamici, statici: qrTotali - qrDinamici },
      scansioni: { totali: scansioniTotali, ultimi7: scansioni7, ultimi30: scansioni30, oggi: scansioniOggi },
      spazioBytes: spazio._sum.size ?? 0,
      business: {
        nuoviAbbonamenti30,
        entrate30: entrate30._sum.amountPaid ?? 0,
        entrateMese: entrateMese._sum.amountPaid ?? 0,
        mrr,
      },
      errori: { stripe24: erroriStripe24, loginFalliti24, ticketAperti, totale: erroriStripe24 + ticketAperti },
      piani: piani.map((p) => ({
        code: p.code,
        name: p.name,
        attivi: perPiano
          .filter((s) => s.planId === p.id && ['active', 'trialing'].includes(s.status))
          .reduce((acc, s) => acc + s._count._all, 0),
        totali: perPiano
          .filter((s) => s.planId === p.id)
          .reduce((acc, s) => acc + s._count._all, 0),
      })),
      serie: giornaliero.map((g) => ({
        giorno: g.day.toISOString().slice(0, 10),
        scansioni: g._sum.scans ?? 0,
        uniche: g._sum.uniques ?? 0,
      })),
      ultimiUtenti: ultimiUtenti.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        verificato: Boolean(u.emailVerifiedAt),
        createdAt: u.createdAt.toISOString(),
      })),
      // Serve alla UI per non far sparire i piani mancanti dalla mappa.
      pianiNoti: [...nomePiano.values()].map((p) => p.code),
    };
  });

  /* ---------------------------------------------------------------- utenti -- */
  app.get('/users', async (request) => {
    const q = paginazione
      .extend({
        search: z.string().trim().max(120).optional(),
        stato: z.enum(['tutti', 'verificati', 'non_verificati', 'sospesi', 'staff']).default('tutti'),
        sort: z.enum(['recenti', 'vecchi', 'accesso']).default('recenti'),
      })
      .parse(request.query);

    const where = {
      ...(q.search
        ? {
            OR: [
              { email: { contains: q.search, mode: 'insensitive' as const } },
              { name: { contains: q.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(q.stato === 'verificati' ? { emailVerifiedAt: { not: null } } : {}),
      ...(q.stato === 'non_verificati' ? { emailVerifiedAt: null } : {}),
      ...(q.stato === 'sospesi' ? { suspendedAt: { not: null } } : {}),
      ...(q.stato === 'staff' ? { isAdmin: true } : {}),
    };

    const orderBy =
      q.sort === 'vecchi'
        ? { createdAt: 'asc' as const }
        : q.sort === 'accesso'
          ? { lastLoginAt: 'desc' as const }
          : { createdAt: 'desc' as const };

    const [totale, righe] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy,
        ...saltaEPrendi(q),
        select: {
          id: true,
          email: true,
          name: true,
          emailVerifiedAt: true,
          suspendedAt: true,
          isAdmin: true,
          lastLoginAt: true,
          createdAt: true,
          memberships: {
            select: {
              role: true,
              organization: {
                select: {
                  id: true,
                  name: true,
                  subscription: { select: { status: true, plan: { select: { code: true, name: true } } } },
                  _count: { select: { qrCodes: true } },
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((u) => {
        const principale = u.memberships[0]?.organization;
        return {
          id: u.id,
          email: u.email,
          name: u.name,
          verificato: Boolean(u.emailVerifiedAt),
          sospeso: Boolean(u.suspendedAt),
          isAdmin: u.isAdmin,
          lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
          createdAt: u.createdAt.toISOString(),
          organizzazione: principale
            ? { id: principale.id, name: principale.name, qr: principale._count.qrCodes }
            : null,
          piano: principale?.subscription
            ? {
                code: principale.subscription.plan.code,
                name: principale.subscription.plan.name,
                status: principale.subscription.status,
              }
            : null,
        };
      }),
    };
  });

  app.get('/users/:id', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);

    const utente = await prisma.user.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            organization: {
              include: {
                subscription: { include: { plan: true } },
                _count: { select: { qrCodes: true, members: true, scanEvents: true } },
              },
            },
          },
        },
        oauthAccounts: { select: { provider: true, createdAt: true } },
        _count: { select: { sessions: true, createdQrs: true } },
      },
    });
    if (!utente) throw new AppError(ErrorCode.NOT_FOUND, 'Utente non trovato');

    const orgIds = utente.memberships.map((m) => m.orgId);
    const [ultimiQr, ultimiEventi] = await Promise.all([
      orgIds.length
        ? prisma.qrCode.findMany({
            where: { orgId: { in: orgIds } },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: {
              id: true,
              name: true,
              type: true,
              mode: true,
              status: true,
              scanCount: true,
              createdAt: true,
            },
          })
        : [],
      orgIds.length
        ? prisma.auditLog.findMany({
            where: { userId: id },
            orderBy: { createdAt: 'desc' },
            take: 15,
            select: { id: true, action: true, targetType: true, ip: true, createdAt: true },
          })
        : [],
    ]);

    return {
      utente: {
        id: utente.id,
        email: utente.email,
        name: utente.name,
        locale: utente.locale,
        verificato: Boolean(utente.emailVerifiedAt),
        emailVerifiedAt: utente.emailVerifiedAt?.toISOString() ?? null,
        sospeso: Boolean(utente.suspendedAt),
        suspendedAt: utente.suspendedAt?.toISOString() ?? null,
        isAdmin: utente.isAdmin,
        haPassword: Boolean(utente.passwordHash),
        oauth: utente.oauthAccounts.map((o) => o.provider),
        lastLoginAt: utente.lastLoginAt?.toISOString() ?? null,
        createdAt: utente.createdAt.toISOString(),
        sessioniAttive: utente._count.sessions,
        qrCreati: utente._count.createdQrs,
      },
      organizzazioni: utente.memberships.map((m) => ({
        id: m.organization.id,
        name: m.organization.name,
        slug: m.organization.slug,
        ruolo: m.role,
        proprietario: m.organization.ownerId === utente.id,
        qr: m.organization._count.qrCodes,
        membri: m.organization._count.members,
        scansioni: m.organization._count.scanEvents,
        piano: m.organization.subscription
          ? {
              code: m.organization.subscription.plan.code,
              name: m.organization.subscription.plan.name,
              status: m.organization.subscription.status,
              currentPeriodEnd:
                m.organization.subscription.currentPeriodEnd?.toISOString() ?? null,
            }
          : null,
      })),
      ultimiQr: ultimiQr.map((q) => ({
        id: q.id,
        name: q.name,
        type: q.type,
        mode: q.mode,
        status: q.status,
        scans: q.scanCount,
        createdAt: q.createdAt.toISOString(),
      })),
      attivita: ultimiEventi.map((e) => ({
        id: e.id,
        action: e.action,
        targetType: e.targetType,
        ip: e.ip,
        createdAt: e.createdAt.toISOString(),
      })),
    };
  });

  app.patch('/users/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const input = z
      .object({
        name: z.string().trim().min(2).max(80).optional(),
        verificato: z.boolean().optional(),
        sospeso: z.boolean().optional(),
        isAdmin: z.boolean().optional(),
      })
      .parse(request.body);

    // Rete di sicurezza: nessuno si chiude fuori da solo.
    if (id === context.userId && (input.sospeso === true || input.isAdmin === false)) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        'Non puoi sospendere né togliere i permessi al tuo stesso account',
      );
    }

    const esistente = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, emailVerifiedAt: true, suspendedAt: true, isAdmin: true },
    });
    if (!esistente) throw new AppError(ErrorCode.NOT_FOUND, 'Utente non trovato');

    const utente = await prisma.user.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.verificato !== undefined
          ? { emailVerifiedAt: input.verificato ? new Date() : null }
          : {}),
        ...(input.sospeso !== undefined
          ? { suspendedAt: input.sospeso ? new Date() : null }
          : {}),
        ...(input.isAdmin !== undefined ? { isAdmin: input.isAdmin } : {}),
      },
    });

    // Sospendere deve avere effetto subito, non alla scadenza del cookie.
    if (input.sospeso === true) {
      await prisma.session.deleteMany({ where: { userId: id } }).catch(() => undefined);
    }

    // Nel registro solo ciò che è cambiato davvero, col valore di prima e dopo.
    const cambi: Record<string, { da: string | boolean; a: string | boolean }> = {};
    if (input.name !== undefined && input.name !== esistente.name) cambi.nome = { da: esistente.name, a: input.name };
    if (input.verificato !== undefined && input.verificato !== Boolean(esistente.emailVerifiedAt)) cambi.verificato = { da: !input.verificato, a: input.verificato };
    if (input.sospeso !== undefined && input.sospeso !== Boolean(esistente.suspendedAt)) cambi.sospeso = { da: !input.sospeso, a: input.sospeso };
    if (input.isAdmin !== undefined && input.isAdmin !== esistente.isAdmin) cambi.staff = { da: !input.isAdmin, a: input.isAdmin };
    if (Object.keys(cambi).length > 0) {
      await audit({
        orgId: context.orgId,
        userId: context.userId,
        action: AuditAction.USER_UPDATED,
        targetType: 'user',
        targetId: id,
        metadata: { email: esistente.email, cambi },
        ip: clientIp(request),
      });
    }

    return {
      utente: {
        id: utente.id,
        name: utente.name,
        verificato: Boolean(utente.emailVerifiedAt),
        sospeso: Boolean(utente.suspendedAt),
        isAdmin: utente.isAdmin,
      },
    };
  });

  app.delete('/users/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const { force } = z.object({ force: z.boolean().default(false) }).parse(request.body ?? {});

    if (id === context.userId) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Non puoi eliminare il tuo stesso account');
    }

    const utente = await prisma.user.findUnique({
      where: { id },
      include: {
        ownedOrgs: {
          select: { id: true, name: true, _count: { select: { qrCodes: true, scanEvents: true } } },
        },
      },
    });
    if (!utente) throw new AppError(ErrorCode.NOT_FOUND, 'Utente non trovato');

    // Le organizzazioni possedute non hanno cascade sul proprietario: senza
    // `force` ci fermiamo e diciamo esattamente cosa verrebbe distrutto.
    if (utente.ownedOrgs.length > 0 && !force) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        'Questo utente possiede delle organizzazioni: eliminarlo cancella anche quelle e tutti i loro QR Code e statistiche.',
        {
          details: {
            organizzazioni: utente.ownedOrgs.map((o) => ({
              id: o.id,
              name: o.name,
              qr: o._count.qrCodes,
              scansioni: o._count.scanEvents,
            })),
          },
        },
      );
    }

    const orgIds = utente.ownedOrgs.map((o) => o.id);
    /* I file caricati stanno nello storage, fuori dal database: le chiavi
       vanno lette prima che la cancellazione delle organizzazioni le porti via. */
    const file = orgIds.length
      ? await prisma.uploadedFile.findMany({ where: { orgId: { in: orgIds } }, select: { key: true } })
      : [];

    await prisma.$transaction(async (tx) => {
      if (orgIds.length > 0) {
        await tx.organization.deleteMany({ where: { id: { in: orgIds } } });
      }
      await tx.user.delete({ where: { id } });
    });

    for (const f of file) await storage.delete(f.key).catch(() => undefined);

    /* Il registro sta nell'organizzazione di chi elimina, non in quelle
       cancellate: così la traccia sopravvive all'eliminazione. */
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.USER_DELETED,
      targetType: 'user',
      targetId: id,
      metadata: {
        email: utente.email,
        nome: utente.name,
        organizzazioni: utente.ownedOrgs.map((o) => ({
          nome: o.name,
          qr: o._count.qrCodes,
          scansioni: o._count.scanEvents,
        })),
        qr: utente.ownedOrgs.reduce((n, o) => n + o._count.qrCodes, 0),
        file: file.length,
      },
      ip: clientIp(request),
    });

    return { ok: true };
  });

  /** Rimanda l'email di verifica o quella di reimpostazione password. */
  app.post('/users/:id/email', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const { tipo } = z
      .object({ tipo: z.enum(['verifica', 'reset-password']) })
      .parse(request.body);

    const utente = await prisma.user.findUnique({ where: { id } });
    if (!utente) throw new AppError(ErrorCode.NOT_FOUND, 'Utente non trovato');

    if (tipo === 'verifica') {
      if (utente.emailVerifiedAt) {
        return { ok: true, giaVerificato: true };
      }
      const token = await issueVerificationToken({
        userId: utente.id,
        purpose: 'EMAIL_VERIFICATION',
        ttlMinutes: 60 * 24,
      });
      inviaEmail(emails.verifyEmail(utente.email, utente.name, token));
    } else {
      const token = await issueVerificationToken({
        userId: utente.id,
        purpose: 'PASSWORD_RESET',
        ttlMinutes: 60,
      });
      inviaEmail(emails.resetPassword(utente.email, utente.name, token));
    }

    return { ok: true };
  });

  /* -------------------------------------------------------- organizzazioni -- */
  app.get('/organizations', async (request) => {
    const q = paginazione
      .extend({
        search: z.string().trim().max(120).optional(),
        planCode: z.string().trim().max(40).optional(),
      })
      .parse(request.query);

    const where = {
      ...(q.search ? { name: { contains: q.search, mode: 'insensitive' as const } } : {}),
      ...(q.planCode && q.planCode !== 'tutti'
        ? { subscription: { plan: { code: q.planCode } } }
        : {}),
    };

    const [totale, righe] = await Promise.all([
      prisma.organization.count({ where }),
      prisma.organization.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        ...saltaEPrendi(q),
        include: {
          owner: { select: { id: true, email: true, name: true } },
          subscription: { include: { plan: { select: { code: true, name: true } } } },
          _count: { select: { qrCodes: true, members: true, scanEvents: true, files: true } },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((o) => ({
        id: o.id,
        name: o.name,
        slug: o.slug,
        proprietario: { id: o.owner.id, email: o.owner.email, name: o.owner.name },
        piano: o.subscription
          ? {
              code: o.subscription.plan.code,
              name: o.subscription.plan.name,
              status: o.subscription.status,
              currentPeriodEnd: o.subscription.currentPeriodEnd?.toISOString() ?? null,
              regaloFino: o.subscription.giftEndsAt?.toISOString() ?? null,
              regaloDa: o.subscription.giftedByName ?? null,
            }
          : null,
        qr: o._count.qrCodes,
        membri: o._count.members,
        scansioni: o._count.scanEvents,
        file: o._count.files,
        createdAt: o.createdAt.toISOString(),
      })),
    };
  });

  /** Cambio piano d'ufficio (upgrade manuale, rimborso, piano di cortesia). */
  app.patch('/organizations/:id/plan', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const { planCode, status } = z
      .object({
        planCode: z.string().trim().min(1),
        status: z
          .enum(['active', 'trialing', 'past_due', 'canceled', 'incomplete', 'unpaid'])
          .default('active'),
      })
      .parse(request.body);

    const [org, piano] = await Promise.all([
      prisma.organization.findUnique({ where: { id }, select: { id: true } }),
      prisma.plan.findUnique({ where: { code: planCode }, select: { id: true, name: true } }),
    ]);
    if (!org) throw new AppError(ErrorCode.NOT_FOUND, 'Organizzazione non trovata');
    if (!piano) throw new AppError(ErrorCode.NOT_FOUND, 'Piano non trovato');

    const sottoscrizione = await prisma.subscription.upsert({
      where: { orgId: id },
      create: { orgId: id, planId: piano.id, status },
      // Un cambio manuale sostituisce un eventuale regalo in corso.
      update: { planId: piano.id, status, giftEndsAt: null, giftedById: null, giftedByName: null, giftReminderSentAt: null },
      include: { plan: { select: { code: true, name: true } } },
    });

    return {
      piano: {
        code: sottoscrizione.plan.code,
        name: sottoscrizione.plan.name,
        status: sottoscrizione.status,
      },
    };
  });

  /**
   * Regala un piano per un periodo: attivo subito, email al proprietario con
   * il nome di chi l'ha regalato, ritorno al Free alla scadenza (vedi
   * `services/regaloService.ts`).
   */
  app.post('/organizations/:id/gift', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const input = z
      .object({ planCode: z.string().trim().min(1), giorni: z.number().int().min(1).max(366) })
      .parse(request.body);
    return regalaPiano({
      orgId: id,
      planCode: input.planCode,
      giorni: input.giorni,
      staff: { id: context.userId, name: context.name.trim() || context.email.split('@')[0]!, orgId: context.orgId },
    });
  });

  app.delete('/organizations/:id/gift', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    await revocaRegalo(id, { id: context.userId, orgId: context.orgId });
    return { ok: true };
  });

  /* ------------------------------------------------------------- qr code -- */
  app.get('/qr', async (request) => {
    const q = paginazione
      .extend({
        search: z.string().trim().max(120).optional(),
        mode: z.enum(['tutti', 'static', 'dynamic']).default('tutti'),
        status: z.enum(['tutti', 'active', 'paused', 'expired', 'archived']).default('tutti'),
        sort: z.enum(['recenti', 'scansioni']).default('recenti'),
      })
      .parse(request.query);

    const where = {
      ...(q.search
        ? {
            OR: [
              { name: { contains: q.search, mode: 'insensitive' as const } },
              { shortCode: { contains: q.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(q.mode !== 'tutti' ? { mode: q.mode } : {}),
      ...(q.status !== 'tutti' ? { status: q.status } : {}),
    };

    const [totale, righe] = await Promise.all([
      prisma.qrCode.count({ where }),
      prisma.qrCode.findMany({
        where,
        orderBy: q.sort === 'scansioni' ? { scanCount: 'desc' } : { createdAt: 'desc' },
        ...saltaEPrendi(q),
        select: {
          id: true,
          name: true,
          type: true,
          mode: true,
          status: true,
          shortCode: true,
          scanCount: true,
          uniqueCount: true,
          createdAt: true,
          organization: { select: { id: true, name: true } },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((r) => ({
        id: r.id,
        name: r.name,
        type: r.type,
        mode: r.mode,
        status: r.status,
        shortCode: r.shortCode,
        scans: r.scanCount,
        uniques: r.uniqueCount,
        createdAt: r.createdAt.toISOString(),
        organizzazione: r.organization,
      })),
    };
  });

  /** Moderazione: mettere in pausa o archiviare un QR abusivo. */
  app.patch('/qr/:id', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const { status } = z
      .object({ status: z.enum(['active', 'paused', 'archived']) })
      .parse(request.body);

    const esistente = await prisma.qrCode.findUnique({ where: { id }, select: { id: true } });
    if (!esistente) throw new AppError(ErrorCode.NOT_FOUND, 'QR Code non trovato');

    const qr = await prisma.qrCode.update({ where: { id }, data: { status } });
    // Il redirect deve smettere subito di servirlo, non alla scadenza della cache.
    await invalidateQrCache(qr.shortCode);
    return { qr: { id: qr.id, status: qr.status } };
  });

  /* ---------------------------------------------------- scansioni e audit -- */
  app.get('/scans', async (request) => {
    const q = paginazione.parse(request.query);

    const [totale, righe] = await Promise.all([
      prisma.qrScanEvent.count(),
      prisma.qrScanEvent.findMany({
        orderBy: { ts: 'desc' },
        ...saltaEPrendi(q),
        select: {
          id: true,
          ts: true,
          country: true,
          countryName: true,
          city: true,
          deviceType: true,
          os: true,
          browser: true,
          isUnique: true,
          qrCode: { select: { id: true, name: true, shortCode: true } },
          organization: { select: { id: true, name: true } },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((e) => ({
        id: e.id,
        ts: e.ts.toISOString(),
        paese: e.countryName ?? e.country,
        citta: e.city,
        dispositivo: e.deviceType,
        os: e.os,
        browser: e.browser,
        unico: e.isUnique,
        qr: e.qrCode,
        organizzazione: e.organization,
      })),
    };
  });

  /** Riquadri della pagina Scansioni: paesi, dispositivi, browser e QR più scansionati (30 giorni). */
  app.get('/scans/riepilogo', async () => {
    const da = new Date(Date.now() - 30 * 86_400_000);
    const where = { ts: { gte: da } };
    const top = <K extends 'countryName' | 'deviceType' | 'browser' | 'os'>(campo: K) =>
      prisma.qrScanEvent.groupBy({
        by: [campo],
        where,
        _count: { _all: true },
        orderBy: { _count: { [campo]: 'desc' } },
        take: 8,
      });
    const [totale, paesi, dispositivi, browser, os, qrTop] = await Promise.all([
      prisma.qrScanEvent.count({ where }),
      top('countryName'),
      top('deviceType'),
      top('browser'),
      top('os'),
      prisma.qrScanEvent.groupBy({
        by: ['qrId'],
        where,
        _count: { _all: true },
        orderBy: { _count: { qrId: 'desc' } },
        take: 10,
      }),
    ]);
    const qrs = await prisma.qrCode.findMany({
      where: { id: { in: qrTop.map((q) => q.qrId) } },
      select: { id: true, name: true, shortCode: true, organization: { select: { id: true, name: true } } },
    });
    const voce = (r: { _count: { _all: number } }, nome: string | null) => ({ nome: nome ?? 'Sconosciuto', totale: r._count._all });
    return {
      totale,
      paesi: paesi.map((r) => voce(r, r.countryName)),
      dispositivi: dispositivi.map((r) => voce(r, r.deviceType)),
      browser: browser.map((r) => voce(r, r.browser)),
      os: os.map((r) => voce(r, r.os)),
      qrTop: qrTop.map((r) => ({ totale: r._count._all, qr: qrs.find((q) => q.id === r.qrId) ?? null })),
    };
  });

  app.get('/audit', async (request) => {
    const q = paginazione
      .extend({ action: z.string().trim().max(60).optional() })
      .parse(request.query);

    const where = q.action && q.action !== 'tutti' ? { action: q.action } : {};

    const [totale, righe] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        ...saltaEPrendi(q),
        select: {
          id: true,
          action: true,
          targetType: true,
          targetId: true,
          ip: true,
          metadata: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
          organization: { select: { id: true, name: true } },
        },
      }),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      righe: righe.map((a) => ({
        id: a.id,
        action: a.action,
        targetType: a.targetType,
        targetId: a.targetId,
        ip: a.ip,
        metadata: a.metadata,
        createdAt: a.createdAt.toISOString(),
        utente: a.user,
        organizzazione: a.organization,
      })),
    };
  });

  /** Iscritti alla newsletter dal footer del sito pubblico. */
  app.get('/newsletter', async (request) => {
    const q = paginazione
      .extend({ search: z.string().trim().max(120).optional() })
      .parse(request.query);

    const where = q.search
      ? { email: { contains: q.search, mode: 'insensitive' as const } }
      : {};

    const [totale, attivi, righe] = await Promise.all([
      prisma.newsletterSubscriber.count({ where }),
      prisma.newsletterSubscriber.count({ where: { ...where, unsubscribedAt: null } }),
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        ...saltaEPrendi(q),
      }),
    ]);

    return {
      totale,
      attivi,
      page: q.page,
      perPage: q.perPage,
      /** Dice al pannello se mostrare il pulsante di sincronizzazione. */
      sincronizzazioneAttiva: sincronizzazioneAttiva(),
      righe: righe.map((s) => ({
        id: s.id,
        email: s.email,
        source: s.source,
        iscrittoIl: s.createdAt.toISOString(),
        disiscrittoIl: s.unsubscribedAt?.toISOString() ?? null,
      })),
    };
  });

  /**
   * Disiscrive un contatto a mano, per quando lo chiede scrivendo invece di
   * usare il link nelle campagne. La riga resta: cancellarla lo farebbe
   * rientrare al primo reinvio del modulo.
   */
  app.post('/newsletter/:id/unsubscribe', async (request) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);

    const iscritto = await prisma.newsletterSubscriber.update({
      where: { id },
      data: { unsubscribedAt: new Date() },
    });

    // Anche su Resend, o continuerebbe a ricevere le campagne.
    if (sincronizzazioneAttiva()) {
      await disiscriviContatto(iscritto.email).catch((errore) =>
        console.error('[audience] disiscrizione fallita:', errore),
      );
    }

    return { ok: true };
  });

  /**
   * Elimina del tutto un iscritto: per gli indirizzi di prova e le richieste
   * di cancellazione dati (GDPR), dove la disiscrizione non basta.
   */
  app.delete('/newsletter/:id', async (request) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);

    const iscritto = await prisma.newsletterSubscriber.delete({ where: { id } });

    // Via anche da Resend, altrimenti resterebbe raggiungibile dalle campagne.
    if (sincronizzazioneAttiva()) {
      await disiscriviContatto(iscritto.email).catch((errore) =>
        console.error('[audience] rimozione fallita:', errore),
      );
    }

    return { ok: true };
  });

  /**
   * Riallinea su Resend tutti gli iscritti presenti nel database.
   *
   * Serve per i contatti raccolti prima che la sincronizzazione automatica
   * fosse attiva, e come rete di sicurezza se Resend è stato irraggiungibile
   * durante qualche iscrizione.
   */
  app.post('/newsletter/sync', async () => {
    if (!sincronizzazioneAttiva()) {
      throw new AppError(
        ErrorCode.VALIDATION_FAILED,
        'Sincronizzazione non disponibile: manca la chiave API Resend fra le variabili dell’API.',
      );
    }

    const iscritti = await prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: 'asc' },
    });

    let sincronizzati = 0;
    const errori: string[] = [];

    // In sequenza, non in parallelo: Resend limita le richieste al secondo e
    // una raffica farebbe fallire metà lista.
    for (const iscritto of iscritti) {
      try {
        await sincronizzaContatto({
          email: iscritto.email,
          disiscritto: Boolean(iscritto.unsubscribedAt),
        });
        sincronizzati++;
      } catch (errore) {
        errori.push(`${iscritto.email}: ${(errore as Error).message}`);
      }
    }

    return { totale: iscritti.length, sincronizzati, errori: errori.slice(0, 10) };
  });

  /** Elenco piani, per i selettori del pannello. */
  app.get('/plans', async () => {
    const piani = await prisma.plan.findMany({
      orderBy: { sortOrder: 'asc' },
      select: { code: true, name: true, priceMonthly: true, isPublic: true },
    });
    return { piani };
  });
}
