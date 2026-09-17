import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { AuditAction, audit } from '../../lib/audit.js';
import { ctx, requireArea } from '../../lib/context.js';

const ORA = 3_600_000;

/**
 * Admin → Staff & Permessi: chi è staff e con quale ruolo, sessioni attive,
 * tentativi di accesso e IP sospetti. Solo super_admin.
 */
export async function staffRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('staff'));

  app.get('/', async () => {
    const staff = await prisma.user.findMany({
      where: { OR: [{ staffRole: { not: null } }, { isAdmin: true }] },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        email: true,
        name: true,
        staffRole: true,
        isAdmin: true,
        lastLoginAt: true,
        suspendedAt: true,
        totpEnabledAt: true,
        createdAt: true,
        _count: { select: { sessions: { where: { expiresAt: { gt: new Date() } } } } },
      },
    });
    return {
      staff: staff.map((u) => ({
        ...u,
        staffRole: u.staffRole ?? (u.isAdmin ? 'super_admin' : null),
        sessioniAttive: u._count.sessions,
        totpAttivo: Boolean(u.totpEnabledAt),
        lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
        suspendedAt: u.suspendedAt?.toISOString() ?? null,
        createdAt: u.createdAt.toISOString(),
      })),
    };
  });

  /** Cerca un utente da promuovere a staff. */
  app.get('/cerca', async (request) => {
    const { q } = z.object({ q: z.string().trim().min(2) }).parse(request.query);
    const utenti = await prisma.user.findMany({
      where: {
        staffRole: null,
        isAdmin: false,
        OR: [{ email: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }],
      },
      take: 8,
      select: { id: true, email: true, name: true },
    });
    return { utenti };
  });

  app.patch('/:userId', async (request) => {
    const context = ctx(request);
    const { userId } = z.object({ userId: z.string() }).parse(request.params);
    const { ruolo } = z
      .object({ ruolo: z.enum(['super_admin', 'admin', 'support', 'editor']).nullable() })
      .parse(request.body);

    if (userId === context.userId) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Non puoi cambiare il tuo stesso ruolo');
    }
    const utente = await prisma.user.findUnique({ where: { id: userId } });
    if (!utente) throw new AppError(ErrorCode.NOT_FOUND, 'Utente non trovato');

    // Deve restare almeno un super_admin.
    if (utente.staffRole === 'super_admin' && ruolo !== 'super_admin') {
      const altri = await prisma.user.count({ where: { staffRole: 'super_admin', id: { not: userId } } });
      if (altri === 0) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Serve almeno un Super Admin');
    }

    const aggiornato = await prisma.user.update({
      where: { id: userId },
      data: { staffRole: ruolo, isAdmin: ruolo !== null },
      select: { id: true, email: true, name: true, staffRole: true },
    });
    // Un ruolo tolto vale subito: via le sessioni aperte.
    if (ruolo === null) await prisma.session.deleteMany({ where: { userId } });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.STAFF_ROLE_CHANGED,
      targetType: 'user',
      targetId: userId,
      metadata: { da: utente.staffRole, a: ruolo, email: utente.email },
    });
    return aggiornato;
  });

  app.get('/sessions', async () => {
    const sessioni = await prisma.session.findMany({
      where: { expiresAt: { gt: new Date() }, user: { OR: [{ staffRole: { not: null } }, { isAdmin: true }] } },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, name: true, staffRole: true } } },
    });
    return {
      sessioni: sessioni.map((s) => ({
        id: s.id,
        utente: s.user,
        ip: s.ip,
        userAgent: s.userAgent,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
      })),
    };
  });

  app.delete('/sessions/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const s = await prisma.session.findUnique({ where: { id }, select: { userId: true } });
    if (!s) throw new AppError(ErrorCode.NOT_FOUND, 'Sessione non trovata');
    await prisma.session.delete({ where: { id } });
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.STAFF_SESSION_REVOKED,
      targetType: 'session',
      targetId: id,
      metadata: { utente: s.userId },
    });
    return { ok: true };
  });

  app.get('/login-attempts', async () => {
    const da1h = new Date(Date.now() - ORA);
    const [tentativi, sospetti] = await Promise.all([
      prisma.loginAttempt.findMany({ orderBy: { createdAt: 'desc' }, take: 200 }),
      prisma.loginAttempt.groupBy({
        by: ['ip'],
        where: { riuscito: false, createdAt: { gte: da1h } },
        _count: { _all: true },
        having: { ip: { _count: { gte: 5 } } },
        orderBy: { _count: { ip: 'desc' } },
      }),
    ]);
    return {
      tentativi: tentativi.map((t) => ({ ...t, createdAt: t.createdAt.toISOString() })),
      sospetti: sospetti.map((s) => ({ ip: s.ip, falliti1h: s._count._all })),
    };
  });
}
