import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@qrv/db';
import { requireArea } from '../../lib/context.js';

const GIORNO = 86_400_000;

/**
 * Business → Abbonamenti: chi paga cosa, chi scade, chi ha problemi.
 * Tutto letto dal DB (già allineato da Stripe via webhook).
 */
export async function abbonamentiRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('abbonamenti'));

  app.get('/', async (request) => {
    const q = z
      .object({
        page: z.coerce.number().int().min(1).default(1),
        perPage: z.coerce.number().int().min(1).max(100).default(25),
        stato: z
          .enum(['tutti', 'attivi', 'trial', 'scaduti', 'rinnovo', 'annullati', 'falliti', 'paganti'])
          .default('tutti'),
        piano: z.string().optional(),
        search: z.string().trim().optional(),
      })
      .parse(request.query);

    const ora = Date.now();
    const tra30 = new Date(ora + 30 * GIORNO);

    const where: Record<string, unknown> = {};
    if (q.piano && q.piano !== 'tutti') where.plan = { code: q.piano };
    if (q.search) {
      where.organization = {
        OR: [
          { name: { contains: q.search, mode: 'insensitive' } },
          { owner: { email: { contains: q.search, mode: 'insensitive' } } },
        ],
      };
    }
    switch (q.stato) {
      case 'attivi':
        where.status = 'active';
        break;
      case 'paganti':
        where.status = { in: ['active', 'trialing'] };
        where.plan = { ...(where.plan as object | undefined), priceMonthly: { gt: 0 } };
        break;
      case 'trial':
        where.status = 'trialing';
        break;
      case 'scaduti':
        where.status = { in: ['past_due', 'unpaid', 'incomplete'] };
        break;
      case 'annullati':
        where.OR = [{ status: 'canceled' }, { cancelAtPeriodEnd: true }];
        break;
      case 'rinnovo':
        where.status = { in: ['active', 'trialing'] };
        where.currentPeriodEnd = { lte: tra30, gte: new Date(ora) };
        where.cancelAtPeriodEnd = false;
        break;
      case 'falliti':
        where.organization = {
          ...(where.organization as object | undefined),
          invoices: { some: { status: { notIn: ['paid', 'void'] } } },
        };
        break;
    }

    const [totale, righe, contatori] = await Promise.all([
      prisma.subscription.count({ where }),
      prisma.subscription.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (q.page - 1) * q.perPage,
        take: q.perPage,
        include: {
          plan: { select: { code: true, name: true, priceMonthly: true, priceYearly: true } },
          organization: {
            select: {
              id: true,
              name: true,
              owner: { select: { id: true, email: true, name: true } },
              _count: { select: { invoices: { where: { status: { notIn: ['paid', 'void'] } } } } },
            },
          },
        },
      }),
      contatoriAbbonamenti(),
    ]);

    return {
      totale,
      page: q.page,
      perPage: q.perPage,
      contatori,
      righe: righe.map((s) => ({
        id: s.id,
        org: { id: s.organization.id, name: s.organization.name },
        proprietario: s.organization.owner,
        piano: s.plan,
        status: s.status,
        interval: s.interval,
        currentPeriodEnd: s.currentPeriodEnd?.toISOString() ?? null,
        cancelAtPeriodEnd: s.cancelAtPeriodEnd,
        stripeCustomerId: s.stripeCustomerId,
        stripeSubscriptionId: s.stripeSubscriptionId,
        fattureInsolute: s.organization._count.invoices,
        mrr: s.interval === 'year' ? Math.round(s.plan.priceYearly / 12) : s.plan.priceMonthly,
        updatedAt: s.updatedAt.toISOString(),
      })),
    };
  });
}

async function contatoriAbbonamenti() {
  const ora = Date.now();
  const tra30 = new Date(ora + 30 * GIORNO);
  const da30 = new Date(ora - 30 * GIORNO);

  const [perPiano, trial, scaduti, rinnovo, annullati, falliti, nuovi30, cancellati30] = await Promise.all([
    prisma.subscription.groupBy({
      by: ['planId'],
      where: { status: { in: ['active', 'trialing'] } },
      _count: { _all: true },
    }),
    prisma.subscription.count({ where: { status: 'trialing' } }),
    prisma.subscription.count({ where: { status: { in: ['past_due', 'unpaid', 'incomplete'] } } }),
    prisma.subscription.count({
      where: {
        status: { in: ['active', 'trialing'] },
        cancelAtPeriodEnd: false,
        currentPeriodEnd: { lte: tra30, gte: new Date(ora) },
        plan: { priceMonthly: { gt: 0 } },
      },
    }),
    prisma.subscription.count({ where: { OR: [{ status: 'canceled' }, { cancelAtPeriodEnd: true }] } }),
    prisma.invoice.count({ where: { status: { notIn: ['paid', 'void'] } } }),
    prisma.subscription.count({
      where: { createdAt: { gte: da30 }, status: { in: ['active', 'trialing'] }, plan: { priceMonthly: { gt: 0 } } },
    }),
    prisma.subscription.count({ where: { canceledAt: { gte: da30 } } }),
  ]);

  const piani = await prisma.plan.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, code: true, name: true } });
  return {
    perPiano: piani.map((p) => ({
      code: p.code,
      name: p.name,
      attivi: perPiano.find((x) => x.planId === p.id)?._count._all ?? 0,
    })),
    trial,
    scaduti,
    rinnovo,
    annullati,
    falliti,
    nuovi30,
    cancellati30,
  };
}
