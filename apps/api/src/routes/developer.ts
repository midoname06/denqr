import type { FastifyInstance } from 'fastify';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { TIPI_EVENTO, prisma } from '@qrv/db';
import { AuditAction, audit } from '../lib/audit.js';
import { generateToken, hashToken } from '../lib/auth.js';
import { PREFISSO_CHIAVE, authenticate, ctx, periodoCorrente, requireRole, requireVerified } from '../lib/context.js';
import { testaWebhook, validaUrlWebhook } from '../services/webhookService.js';

/**
 * Area sviluppatori: chiavi API, webhook, log eventi e consumo. Le chiavi si
 * gestiscono solo dal browser (una chiave non può crearne altre); webhook ed
 * eventi sono raggiungibili anche con la chiave.
 */
export async function developerRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  /* ------------------------------------------------------------ chiavi -- */

  app.get('/keys', async (request) => {
    const context = ctx(request);
    const chiavi = await context.db.apiKey.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, prefix: true, scopes: true, lastUsedAt: true, revokedAt: true, createdAt: true },
    });
    return { chiavi };
  });

  app.post('/keys', async (request) => {
    const context = requireRole(request, 'admin');
    context.entitlements.assertFeature('api');
    const input = z
      .object({
        name: z.string().trim().min(2).max(60),
        scopes: z.array(z.enum(['read', 'write'])).min(1).default(['read', 'write']),
      })
      .parse(request.body);

    const attive = await context.db.apiKey.count({ where: { revokedAt: null } });
    if (attive >= 10) throw new AppError(ErrorCode.QUOTA_EXCEEDED, 'Massimo 10 chiavi attive: revocane una prima di crearne altre');

    const prefix = `${PREFISSO_CHIAVE}${randomBytes(9).toString('base64url').slice(0, 12)}`;
    const chiave = `${prefix}_${generateToken(24)}`;
    const riga = await context.db.apiKey.create({
      data: {
        orgId: context.orgId,
        name: input.name,
        prefix,
        keyHash: hashToken(chiave),
        scopes: [...new Set(input.scopes)],
        createdBy: context.userId,
      },
      select: { id: true, name: true, prefix: true, scopes: true, createdAt: true },
    });
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.API_KEY_CREATED, targetType: 'api_key', targetId: riga.id, metadata: { name: input.name } });
    // La chiave in chiaro esiste solo in questa risposta.
    return { ...riga, chiave };
  });

  app.delete('/keys/:id', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const riga = await context.db.apiKey.findFirst({ where: { id } });
    if (!riga) throw new AppError(ErrorCode.NOT_FOUND, 'Chiave non trovata');
    await prisma.apiKey.update({ where: { id: riga.id }, data: { revokedAt: new Date() } });
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.API_KEY_REVOKED, targetType: 'api_key', targetId: id, metadata: { name: riga.name } });
    return { ok: true };
  });

  /* ------------------------------------------------------------ consumo -- */

  app.get('/usage', async (request) => {
    const context = ctx(request);
    const e = context.entitlements;
    return {
      periodo: periodoCorrente(),
      api: e.can('api'),
      webhooks: e.can('webhooks'),
      quota: e.quota('api_requests_per_month'),
      alMinuto: e.features.api_rate_limit_per_min,
      eventi: TIPI_EVENTO,
    };
  });

  /* ----------------------------------------------------------- webhook -- */

  const hookSelect = {
    id: true, url: true, events: true, description: true, active: true, failures: true, lastDeliveryAt: true, createdAt: true,
  } as const;

  app.get('/hooks', async (request) => {
    const context = ctx(request);
    const hooks = await context.db.webhook.findMany({ orderBy: { createdAt: 'desc' }, select: hookSelect });
    return { hooks };
  });

  app.post('/hooks', async (request) => {
    const context = requireRole(request, 'admin');
    context.entitlements.assertFeature('webhooks');
    const input = z
      .object({
        url: z.string().trim().url().max(500),
        events: z.array(z.enum(TIPI_EVENTO)).min(1),
        description: z.string().trim().max(120).optional(),
      })
      .parse(request.body);
    validaUrlWebhook(input.url);

    const quanti = await context.db.webhook.count();
    if (quanti >= 10) throw new AppError(ErrorCode.QUOTA_EXCEEDED, 'Massimo 10 webhook per organizzazione');

    const secret = `whsec_${generateToken(24)}`;
    const hook = await context.db.webhook.create({
      data: { orgId: context.orgId, url: input.url, secret, events: [...new Set(input.events)], description: input.description, createdBy: context.userId },
      select: hookSelect,
    });
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.WEBHOOK_CREATED, targetType: 'webhook', targetId: hook.id, metadata: { url: input.url } });
    // Il segreto in chiaro esiste solo in questa risposta.
    return { ...hook, secret };
  });

  app.patch('/hooks/:id', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = z
      .object({
        url: z.string().trim().url().max(500).optional(),
        events: z.array(z.enum(TIPI_EVENTO)).min(1).optional(),
        description: z.string().trim().max(120).nullable().optional(),
        active: z.boolean().optional(),
      })
      .parse(request.body);
    if (input.url) validaUrlWebhook(input.url);
    const esiste = await context.db.webhook.findFirst({ where: { id } });
    if (!esiste) throw new AppError(ErrorCode.NOT_FOUND, 'Webhook non trovato');
    const hook = await prisma.webhook.update({
      where: { id: esiste.id },
      data: {
        ...input,
        ...(input.events ? { events: [...new Set(input.events)] } : {}),
        // Riattivarlo a mano azzera il conteggio dei fallimenti.
        ...(input.active === true ? { failures: 0 } : {}),
      },
      select: hookSelect,
    });
    return hook;
  });

  app.delete('/hooks/:id', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const esiste = await context.db.webhook.findFirst({ where: { id } });
    if (!esiste) throw new AppError(ErrorCode.NOT_FOUND, 'Webhook non trovato');
    await prisma.webhook.delete({ where: { id: esiste.id } });
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.WEBHOOK_DELETED, targetType: 'webhook', targetId: id, metadata: { url: esiste.url } });
    return { ok: true };
  });

  app.post('/hooks/:id/test', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const hook = await context.db.webhook.findFirst({ where: { id } });
    if (!hook) throw new AppError(ErrorCode.NOT_FOUND, 'Webhook non trovato');
    return testaWebhook(hook);
  });

  app.get('/hooks/:id/deliveries', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const hook = await context.db.webhook.findFirst({ where: { id }, select: { id: true } });
    if (!hook) throw new AppError(ErrorCode.NOT_FOUND, 'Webhook non trovato');
    const consegne = await context.db.webhookDelivery.findMany({
      where: { webhookId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { event: { select: { type: true, createdAt: true } } },
    });
    return { consegne };
  });

  /* ------------------------------------------------------------ eventi -- */

  app.get('/events', async (request) => {
    const context = ctx(request);
    const q = z
      .object({
        type: z.string().optional(),
        page: z.coerce.number().int().min(1).default(1),
        perPage: z.coerce.number().int().min(1).max(100).default(30),
      })
      .parse(request.query);
    const where = q.type ? { type: q.type } : {};
    const [totale, righe] = await Promise.all([
      context.db.apiEvent.count({ where }),
      context.db.apiEvent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.perPage,
        take: q.perPage,
        include: { deliveries: { select: { id: true, webhookId: true, status: true, attempts: true, responseCode: true } } },
      }),
    ]);
    return { totale, page: q.page, perPage: q.perPage, righe };
  });

  app.get('/events/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const evento = await context.db.apiEvent.findFirst({ where: { id }, include: { deliveries: true } });
    if (!evento) throw new AppError(ErrorCode.NOT_FOUND, 'Evento non trovato');
    return evento;
  });
}
