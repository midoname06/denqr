import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@qrv/db';
import { authenticate, ctx } from '../lib/context.js';

export async function meRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  /** Profilo, organizzazione attiva e permessi di piano in un'unica chiamata. */
  app.get('/', async (request) => {
    const context = ctx(request);

    const memberships = await prisma.organizationMember.findMany({
      where: { userId: context.userId },
      include: { organization: { select: { id: true, name: true, slug: true } } },
    });

    return {
      user: {
        id: context.userId,
        email: context.email,
        name: context.name,
        emailVerified: context.emailVerified,
        isAdmin: context.isAdmin,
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
    const input = z
      .object({
        name: z.string().trim().min(2).max(80).optional(),
        locale: z.enum(['it', 'en']).optional(),
      })
      .parse(request.body);

    const user = await prisma.user.update({
      where: { id: context.userId },
      data: input,
    });

    return { user: { id: user.id, name: user.name, locale: user.locale } };
  });
}
