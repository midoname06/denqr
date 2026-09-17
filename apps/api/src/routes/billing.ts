import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@qrv/db';
import { authenticate, ctx, requireRole, requireVerified } from '../lib/context.js';
import { config, hasStripe } from '../config.js';
import {
  billingSnapshot,
  cancelSubscription,
  createSubscriptionIntent,
  openBillingPortal,
  startCheckout,
} from '../services/billingService.js';

/**
 * `/plans` è pubblica: la pagina Prezzi la legge senza login.
 * Il resto richiede autenticazione, registrata separatamente qui sotto.
 *
 * Restituisce tutti i piani, `isPublic` incluso: la pagina Prezzi filtra da
 * sola quelli vendibili in self-serve (Enterprise è "contattaci", non ha un
 * pulsante "scegli piano"), ma un piano non in vendita diretta ha comunque
 * limiti reali — es. la fascia "Limite per piano" del QR File li mostra
 * tutti, altrimenti il tetto più alto (Enterprise) sparirebbe dalla vista.
 */
export async function publicBillingRoutes(app: FastifyInstance): Promise<void> {
  app.get('/plans', async () => {
    const plans = await prisma.plan.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return {
      plans,
      stripeConfigured: hasStripe,
      publishableKey: hasStripe ? (config.STRIPE_PUBLISHABLE_KEY ?? null) : null,
    };
  });
}

export async function billingRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  app.get('/', async (request) => {
    const context = ctx(request);
    return billingSnapshot(context.orgId);
  });

  app.post('/checkout', async (request) => {
    const context = requireRole(request, 'owner');
    const input = z
      .object({ planCode: z.string(), interval: z.enum(['month', 'year']).default('month') })
      .parse(request.body);
    return startCheckout(context, input);
  });

  app.post('/subscribe', async (request) => {
    const context = requireRole(request, 'owner');
    const input = z
      .object({
        planCode: z.string(),
        interval: z.enum(['month', 'year']).default('year'),
        promoCode: z.string().trim().max(60).optional(),
      })
      .parse(request.body);
    return createSubscriptionIntent(context, input);
  });

  app.post('/portal', async (request) => {
    const context = requireRole(request, 'owner');
    return openBillingPortal(context);
  });

  app.post('/cancel', async (request) => {
    const context = requireRole(request, 'owner');
    const { atPeriodEnd } = z
      .object({ atPeriodEnd: z.boolean().default(true) })
      .parse(request.body ?? {});
    await cancelSubscription(context, atPeriodEnd);
    return { ok: true };
  });
}
