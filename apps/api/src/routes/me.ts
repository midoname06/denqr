import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { LINGUE } from '../lib/lingua.js';
import { prisma } from '@qrv/db';
import { authenticate, ctx, requireRole } from '../lib/context.js';
import { CATEGORIE, creaTicket, dettaglioTicket, rispondiTicket } from '../services/supportoService.js';

export async function meRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  /** Profilo, organizzazione attiva e permessi di piano in un'unica chiamata. */
  app.get('/', async (request) => {
    const context = ctx(request);

    const [memberships, utente] = await Promise.all([
      prisma.organizationMember.findMany({
        where: { userId: context.userId },
        include: { organization: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.user.findUnique({ where: { id: context.userId }, select: { totpEnabledAt: true, passwordHash: true, locale: true } }),
    ]);

    return {
      user: {
        id: context.userId,
        email: context.email,
        name: context.name,
        emailVerified: context.emailVerified,
        isAdmin: context.isAdmin,
        staffRole: context.staffRole,
        totpEnabled: Boolean(utente?.totpEnabledAt),
        hasPassword: Boolean(utente?.passwordHash),
        /** Lingua dell'account: email e dashboard. */
        locale: utente?.locale ?? 'it',
      },
      organization: {
        id: context.orgId,
        name: context.orgName,
        role: context.role,
      },
      organizations: memberships.map((m) => ({
        id: m.organization.id,
        name: m.organization.name,
        slug: m.organization.slug,
        role: m.role,
      })),
      entitlements: context.entitlements.toJSON(),
    };
  });

  app.patch('/', async (request) => {
    const context = ctx(request);
    const { organizzazione, ...input } = z
      .object({
        name: z.string().trim().min(2).max(80).optional(),
        locale: z.enum(LINGUE).optional(),
        /** Nome dell'organizzazione attiva: solo proprietario e admin. */
        organizzazione: z.string().trim().min(2).max(80).optional(),
      })
      .parse(request.body);

    if (organizzazione !== undefined) requireRole(request, 'admin');

    const user = await prisma.user.update({
      where: { id: context.userId },
      data: input,
    });
    const org =
      organizzazione !== undefined
        ? await prisma.organization.update({ where: { id: context.orgId }, data: { name: organizzazione } })
        : null;

    return {
      user: { id: user.id, name: user.name, locale: user.locale },
      organization: org ? { id: org.id, name: org.name } : undefined,
    };
  });

  /* ---------------------------------------------------------- supporto -- */
  app.get('/tickets', async (request) => {
    const context = ctx(request);
    const tickets = await prisma.supportTicket.findMany({
      where: { OR: [{ userId: context.userId }, { orgId: context.orgId }] },
      orderBy: { updatedAt: 'desc' },
      take: 100,
      include: { _count: { select: { messaggi: { where: { interno: false } } } } },
    });
    return {
      tickets: tickets.map((t) => ({
        id: t.id,
        numero: t.numero,
        oggetto: t.oggetto,
        categoria: t.categoria,
        stato: t.stato,
        messaggi: t._count.messaggi,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    };
  });

  app.post('/tickets', async (request) => {
    const context = ctx(request);
    const input = z
      .object({
        oggetto: z.string().trim().min(3).max(150),
        messaggio: z.string().trim().min(10).max(5000),
        categoria: z.enum(CATEGORIE).default('generale'),
      })
      .parse(request.body);
    const t = await creaTicket({
      email: context.email,
      nome: context.name,
      oggetto: input.oggetto,
      messaggio: input.messaggio,
      categoria: input.categoria,
      origine: 'dashboard',
      orgId: context.orgId,
      userId: context.userId,
    });
    return { id: t.id, numero: t.numero };
  });

  app.get('/tickets/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const t = await dettaglioTicket(id, { userId: context.userId, orgId: context.orgId });
    return {
      id: t.id,
      numero: t.numero,
      oggetto: t.oggetto,
      categoria: t.categoria,
      stato: t.stato,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      messaggi: t.messaggi.map((m) => ({
        id: m.id,
        daStaff: m.daStaff,
        autore: m.daStaff ? 'Assistenza DenQr' : (m.autore?.name ?? t.nome),
        testo: m.testo,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  });

  app.post('/tickets/:id/messages', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { testo } = z.object({ testo: z.string().trim().min(1).max(5000) }).parse(request.body);
    const m = await rispondiTicket({
      ticketId: id,
      autoreId: context.userId,
      testo,
      daStaff: false,
      filtroCliente: { userId: context.userId, orgId: context.orgId },
    });
    return { id: m.id, createdAt: m.createdAt.toISOString() };
  });
}
