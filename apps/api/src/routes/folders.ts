import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { authenticate, ctx, requireRole, requireVerified } from '../lib/context.js';
import { AuditAction, audit } from '../lib/audit.js';

const createSchema = z.object({
  name: z.string().trim().min(1, 'Dai un nome alla cartella').max(80),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)
    .default('#0C1B29'),
  parentId: z.string().nullable().optional(),
});

export async function folderRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  app.get('/', async (request) => {
    const context = ctx(request);
    const folders = await context.db.folder.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { qrCodes: true } } },
    });
    return {
      folders: folders.map((f) => ({
        id: f.id,
        name: f.name,
        color: f.color,
        parentId: f.parentId,
        count: f._count.qrCodes,
      })),
    };
  });

  app.post('/', async (request, reply) => {
    const context = requireRole(request, 'member');
    context.entitlements.assertFeature('folders');
    // Free 2, Starter 10, Pro illimitate: il conteggio arriva da loadEntitlements.
    context.entitlements.assertQuota('folder_limit');

    const input = createSchema.parse(request.body);

    const exists = await context.db.folder.findFirst({
      where: { name: input.name, parentId: input.parentId ?? null },
    });
    if (exists) {
      throw new AppError(ErrorCode.CONFLICT, 'Esiste già una cartella con questo nome');
    }

    const folder = await prisma.folder.create({
      data: { orgId: context.orgId, name: input.name, color: input.color, parentId: input.parentId ?? null },
    });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.FOLDER_CREATED,
      targetType: 'folder',
      targetId: folder.id,
    });

    return reply.status(201).send({ folder });
  });

  app.patch('/:id', async (request) => {
    const context = requireRole(request, 'member');
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = createSchema.partial().parse(request.body);

    const existing = await context.db.folder.findFirst({ where: { id } });
    if (!existing) throw new AppError(ErrorCode.NOT_FOUND, 'Cartella non trovata');

    const folder = await prisma.folder.update({ where: { id: existing.id }, data: input });
    return { folder };
  });

  app.delete('/:id', async (request) => {
    const context = requireRole(request, 'admin');
    const { id } = z.object({ id: z.string() }).parse(request.params);

    const existing = await context.db.folder.findFirst({ where: { id } });
    if (!existing) throw new AppError(ErrorCode.NOT_FOUND, 'Cartella non trovata');

    // I QR restano: perdono solo il riferimento alla cartella (onDelete: SetNull).
    await prisma.folder.delete({ where: { id: existing.id } });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.FOLDER_DELETED,
      targetType: 'folder',
      targetId: existing.id,
    });

    return { ok: true };
  });
}
