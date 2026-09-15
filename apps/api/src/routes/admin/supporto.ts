import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@qrv/db';
import { AuditAction, audit } from '../../lib/audit.js';
import { requireArea, requireStaffArea } from '../../lib/context.js';
import {
  CATEGORIE,
  PRIORITA,
  STATI,
  aggiornaTicket,
  dettaglioTicket,
  listaTicketStaff,
  rispondiTicket,
} from '../../services/supportoService.js';

/** Support → Supporto: la coda dei ticket lavorata dallo staff. */
export async function supportoRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('supporto'));

  app.get('/', async (request) => {
    const q = z
      .object({
        page: z.coerce.number().int().min(1).default(1),
        perPage: z.coerce.number().int().min(1).max(100).default(25),
        stato: z.string().optional(),
        priorita: z.string().optional(),
        assegnatoA: z.string().optional(),
        search: z.string().trim().optional(),
      })
      .parse(request.query);
    const [totale, righe, contatori] = await listaTicketStaff(q);
    const staff = await prisma.user.findMany({
      where: { staffRole: { not: null } },
      select: { id: true, name: true, email: true, staffRole: true },
      orderBy: { name: 'asc' },
    });
    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      contatori,
      staff,
      righe: righe.map((t) => ({
        id: t.id,
        numero: t.numero,
        oggetto: t.oggetto,
        email: t.email,
        nome: t.nome,
        categoria: t.categoria,
        priorita: t.priorita,
        stato: t.stato,
        origine: t.origine,
        org: t.organization,
        assegnato: t.assegnato,
        messaggi: t._count.messaggi,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    };
  });

  app.get('/:id', async (request) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const t = await dettaglioTicket(id);
    return {
      ...t,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      risoltoAt: t.risoltoAt?.toISOString() ?? null,
      messaggi: t.messaggi.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
    };
  });

  app.post('/:id/messages', async (request) => {
    const context = requireStaffArea(request, 'supporto.scrivi');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = z
      .object({ testo: z.string().trim().min(1).max(5000), interno: z.boolean().default(false) })
      .parse(request.body);
    const msg = await rispondiTicket({
      ticketId: id,
      autoreId: context.userId,
      testo: input.testo,
      daStaff: true,
      interno: input.interno,
    });
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.TICKET_REPLIED,
      targetType: 'ticket',
      targetId: id,
      metadata: { interno: input.interno },
    });
    return { ...msg, createdAt: msg.createdAt.toISOString() };
  });

  app.patch('/:id', async (request) => {
    const context = requireStaffArea(request, 'supporto.scrivi');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = z
      .object({
        stato: z.enum(STATI).optional(),
        priorita: z.enum(PRIORITA).optional(),
        categoria: z.enum(CATEGORIE).optional(),
        assegnatoA: z.string().nullable().optional(),
      })
      .parse(request.body);
    const t = await aggiornaTicket(id, input);
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.TICKET_UPDATED,
      targetType: 'ticket',
      targetId: id,
      metadata: input,
    });
    return { ...t, createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString() };
  });
}
