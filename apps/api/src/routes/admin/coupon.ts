import type { FastifyInstance } from 'fastify';
import type Stripe from 'stripe';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { stripeClient } from '../../adapters/billing.js';
import { AuditAction, audit } from '../../lib/audit.js';
import { ctx, requireArea } from '../../lib/context.js';
import { emails } from '../../lib/emails.js';
import { descriviCoupon } from '../../services/billingService.js';

/**
 * Coupon di sconto. Vivono su Stripe (è lui che applica lo sconto e lo mette
 * in fattura): qui si creano, si elencano e si spengono senza uscire dal
 * pannello. Un "coupon" per lo staff è la coppia Stripe coupon + promotion
 * code: il codice è quello che il cliente scrive nel checkout.
 */
export interface CouponRow {
  id: string;
  codice: string;
  attivo: boolean;
  sconto: string;
  durata: 'once' | 'repeating' | 'forever';
  mesi: number | null;
  utilizzi: number;
  maxUtilizzi: number | null;
  scadenza: string | null;
  createdAt: string;
}

function riga(p: Stripe.PromotionCode): CouponRow {
  const c = p.coupon;
  return {
    id: p.id,
    codice: p.code,
    attivo: p.active && c.valid,
    sconto: descriviCoupon(c),
    durata: c.duration,
    mesi: c.duration_in_months ?? null,
    utilizzi: p.times_redeemed,
    maxUtilizzi: p.max_redemptions ?? null,
    scadenza: p.expires_at ? new Date(p.expires_at * 1000).toISOString() : null,
    createdAt: new Date(p.created * 1000).toISOString(),
  };
}

function stripe(): Stripe {
  if (!stripeClient) throw new AppError(ErrorCode.BILLING_NOT_CONFIGURED, 'Stripe non è configurato');
  return stripeClient;
}

export async function couponRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', requireArea('coupon'));

  app.get('/', async () => {
    if (!stripeClient) return { coupon: [], stripeConfigurato: false };
    const lista = await stripeClient.promotionCodes.list({ limit: 100, expand: ['data.coupon'] });
    return { coupon: lista.data.map(riga), stripeConfigurato: true };
  });

  app.post('/', async (request) => {
    const context = ctx(request);
    const input = z
      .object({
        codice: z
          .string()
          .trim()
          .min(3)
          .max(30)
          .regex(/^[A-Za-z0-9_-]+$/, 'Solo lettere, numeri, trattino e underscore')
          .transform((v) => v.toUpperCase()),
        tipo: z.enum(['percent', 'amount']),
        valore: z.number().positive(),
        durata: z.enum(['once', 'repeating', 'forever']),
        mesi: z.number().int().min(1).max(36).optional(),
        maxUtilizzi: z.number().int().min(1).optional(),
        scadenza: z.string().datetime().optional(),
      })
      .parse(request.body);

    if (input.tipo === 'percent' && input.valore > 100) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'La percentuale non può superare 100');
    }
    if (input.durata === 'repeating' && !input.mesi) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Indica per quanti mesi vale lo sconto');
    }

    const s = stripe();
    const esistente = await s.promotionCodes.list({ code: input.codice, limit: 1 });
    if (esistente.data.length > 0) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Esiste già un coupon con questo codice');
    }

    const coupon = await s.coupons.create({
      name: input.codice,
      duration: input.durata,
      ...(input.durata === 'repeating' ? { duration_in_months: input.mesi } : {}),
      ...(input.tipo === 'percent'
        ? { percent_off: input.valore }
        : { amount_off: Math.round(input.valore * 100), currency: 'eur' }),
    });
    const promo = await s.promotionCodes.create({
      coupon: coupon.id,
      code: input.codice,
      ...(input.maxUtilizzi ? { max_redemptions: input.maxUtilizzi } : {}),
      ...(input.scadenza ? { expires_at: Math.floor(new Date(input.scadenza).getTime() / 1000) } : {}),
      expand: ['coupon'],
    });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.COUPON_CREATED,
      targetType: 'coupon',
      targetId: promo.id,
      metadata: { codice: input.codice, sconto: descriviCoupon(coupon), durata: input.durata },
    });
    return riga(promo);
  });

  /**
   * Chi può ricevere il coupon via email: i proprietari delle organizzazioni,
   * filtrati per piano e cercati per nome/email/organizzazione.
   */
  app.get('/destinatari', async (request) => {
    const q = z
      .object({
        piano: z.string().default('free'),
        q: z.string().trim().default(''),
      })
      .parse(request.query);
    const orgs = await prisma.organization.findMany({
      where: {
        ...(q.piano !== 'tutti' ? { subscription: { plan: { code: q.piano } } } : {}),
        ...(q.q
          ? {
              OR: [
                { name: { contains: q.q, mode: 'insensitive' } },
                { owner: { email: { contains: q.q, mode: 'insensitive' } } },
                { owner: { name: { contains: q.q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: {
        owner: { select: { email: true, name: true, emailVerifiedAt: true } },
        subscription: { select: { promoEmailSentAt: true, plan: { select: { code: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
    return {
      destinatari: orgs.map((o) => ({
        id: o.id,
        email: o.owner.email,
        nome: o.owner.name,
        organizzazione: o.name,
        verificato: Boolean(o.owner.emailVerifiedAt),
        piano: o.subscription?.plan.name ?? '—',
        ultimoInvio: o.subscription?.promoEmailSentAt?.toISOString() ?? null,
        createdAt: o.createdAt.toISOString(),
      })),
    };
  });

  /** Invia il coupon via email ai proprietari delle organizzazioni scelte. */
  app.post('/:id/invia', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { orgIds } = z.object({ orgIds: z.array(z.string()).min(1).max(500) }).parse(request.body);

    const promo = await stripe().promotionCodes.retrieve(id, { expand: ['coupon'] });
    if (!promo.active || !promo.coupon.valid) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il coupon è spento o scaduto: riattivalo prima di inviarlo');
    }
    const sconto = descriviCoupon(promo.coupon);
    const durata =
      promo.coupon.duration === 'repeating'
        ? ` per ${promo.coupon.duration_in_months} mesi`
        : promo.coupon.duration === 'forever'
          ? ' per sempre'
          : ' sul primo pagamento';

    const orgs = await prisma.organization.findMany({
      where: { id: { in: orgIds } },
      include: { owner: { select: { email: true, name: true, emailVerifiedAt: true } } },
    });
    let inviate = 0;
    const saltate: string[] = [];
    for (const org of orgs) {
      if (!org.owner.emailVerifiedAt) {
        saltate.push(org.owner.email);
        continue;
      }
      try {
        await emails.couponPromo(org.owner.email, { nome: org.owner.name, codice: promo.code, sconto, durata });
        await prisma.subscription.updateMany({ where: { orgId: org.id }, data: { promoEmailSentAt: new Date() } });
        inviate += 1;
      } catch (error) {
        request.log.error({ error, orgId: org.id }, 'invio coupon fallito');
        saltate.push(org.owner.email);
      }
    }

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.COUPON_SENT,
      targetType: 'coupon',
      targetId: id,
      metadata: { codice: promo.code, inviate, saltate: saltate.length },
    });
    return { inviate, saltate };
  });

  app.patch('/:id', async (request) => {
    const context = ctx(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const { attivo } = z.object({ attivo: z.boolean() }).parse(request.body);
    const promo = await stripe().promotionCodes.update(id, { active: attivo, expand: ['coupon'] });
    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.COUPON_UPDATED,
      targetType: 'coupon',
      targetId: id,
      metadata: { codice: promo.code, attivo },
    });
    return riga(promo);
  });
}
