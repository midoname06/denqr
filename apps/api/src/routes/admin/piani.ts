import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, ErrorCode, parsePlanFeatures, planFeaturesSchema } from '@qrv/core';
import { prisma } from '@qrv/db';
import { stripeClient } from '../../adapters/billing.js';
import { AuditAction, audit } from '../../lib/audit.js';
import { ctx, requireArea } from '../../lib/context.js';

/**
 * Business → Piani: prezzi e limiti si cambiano da qui e restano dopo i
 * deploy (`syncPlans` semina soltanto). I prezzi Stripe sono immutabili:
 * quando cambia un importo si crea un prezzo nuovo e si archivia il vecchio;
 * gli abbonamenti già attivi restano al prezzo con cui sono nati.
 */
export async function pianiRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('piani'));

  app.get('/', async () => {
    const [piani, attivi] = await Promise.all([
      prisma.plan.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.subscription.groupBy({
        by: ['planId'],
        where: { status: { in: ['active', 'trialing'] } },
        _count: { _all: true },
      }),
    ]);
    return {
      piani: piani.map((p) => ({
        ...p,
        features: parsePlanFeatures(p.features),
        clientiAttivi: attivi.find((a) => a.planId === p.id)?._count._all ?? 0,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      })),
      stripeConfigurato: Boolean(stripeClient),
    };
  });

  app.patch('/:code', async (request) => {
    const context = ctx(request);
    const { code } = z.object({ code: z.string() }).parse(request.params);
    const input = z
      .object({
        name: z.string().trim().min(2).max(40).optional(),
        description: z.string().trim().max(200).optional(),
        priceMonthly: z.number().int().min(0).max(1_000_000).optional(),
        priceYearly: z.number().int().min(0).max(10_000_000).optional(),
        isPublic: z.boolean().optional(),
        features: planFeaturesSchema.partial().optional(),
      })
      .parse(request.body);

    const plan = await prisma.plan.findUnique({ where: { code } });
    if (!plan) throw new AppError(ErrorCode.NOT_FOUND, 'Piano non trovato');

    const features = input.features
      ? parsePlanFeatures({ ...parsePlanFeatures(plan.features), ...input.features })
      : undefined;

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.description !== undefined) data.description = input.description;
    if (input.isPublic !== undefined) data.isPublic = input.isPublic;
    if (features) data.features = features;
    if (input.priceMonthly !== undefined) data.priceMonthly = input.priceMonthly;
    if (input.priceYearly !== undefined) data.priceYearly = input.priceYearly;

    // Prezzi Stripe: nuovo price per ogni importo cambiato, vecchio archiviato.
    const cambiaMensile = input.priceMonthly !== undefined && input.priceMonthly !== plan.priceMonthly;
    const cambiaAnnuale = input.priceYearly !== undefined && input.priceYearly !== plan.priceYearly;
    if ((cambiaMensile || cambiaAnnuale) && stripeClient && plan.stripeProductId) {
      const nome = input.name ?? plan.name;
      if (input.name && input.name !== plan.name) {
        await stripeClient.products.update(plan.stripeProductId, { name: `DenQr — ${nome}` });
      }
      if (cambiaMensile && input.priceMonthly! > 0) {
        const nuovo = await stripeClient.prices.create({
          product: plan.stripeProductId,
          currency: plan.currency,
          unit_amount: input.priceMonthly!,
          recurring: { interval: 'month' },
          nickname: `${nome} mensile`,
        });
        if (plan.stripePriceMonthlyId) {
          await stripeClient.prices.update(plan.stripePriceMonthlyId, { active: false }).catch(() => undefined);
        }
        data.stripePriceMonthlyId = nuovo.id;
      }
      if (cambiaAnnuale && input.priceYearly! > 0) {
        const nuovo = await stripeClient.prices.create({
          product: plan.stripeProductId,
          currency: plan.currency,
          unit_amount: input.priceYearly!,
          recurring: { interval: 'year' },
          nickname: `${nome} annuale`,
        });
        if (plan.stripePriceYearlyId) {
          await stripeClient.prices.update(plan.stripePriceYearlyId, { active: false }).catch(() => undefined);
        }
        data.stripePriceYearlyId = nuovo.id;
      }
    }

    const aggiornato = await prisma.plan.update({ where: { code }, data });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.PLAN_UPDATED,
      targetType: 'plan',
      targetId: code,
      metadata: {
        prima: { priceMonthly: plan.priceMonthly, priceYearly: plan.priceYearly, isPublic: plan.isPublic },
        dopo: { priceMonthly: aggiornato.priceMonthly, priceYearly: aggiornato.priceYearly, isPublic: aggiornato.isPublic },
        featuresCambiate: input.features ? Object.keys(input.features) : [],
      },
    });

    return { ...aggiornato, features: parsePlanFeatures(aggiornato.features) };
  });
}
