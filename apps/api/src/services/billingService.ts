import { AppError, ErrorCode } from '@qrv/core';
import { prisma, type SubscriptionStatus } from '@qrv/db';
import { config, hasStripe } from '../config.js';
import { billing } from '../adapters/billing.js';
import { AuditAction, audit } from '../lib/audit.js';
import type { RequestContext } from '../lib/context.js';

/**
 * Percorso di upgrade (punto 25 del brief):
 *
 *   crea QR dinamico → quota superata → upgrade modal → checkout →
 *   webhook `checkout.session.completed` → sottoscrizione attiva → quota
 *   aggiornata
 *
 * Lo stato in DB cambia SOLO dal webhook (o, in modalità locale, dalla
 * funzione `applyLocalCheckout` qui sotto, che imita esattamente lo stesso
 * evento) — mai dal semplice ritorno del browser sulla success page.
 */

export async function startCheckout(
  context: RequestContext,
  input: { planCode: string; interval: 'month' | 'year' },
) {
  const plan = await prisma.plan.findUnique({ where: { code: input.planCode } });
  if (!plan || !plan.isPublic) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Piano non trovato');
  }

  const subscription = await prisma.subscription.findUnique({ where: { orgId: context.orgId } });

  const priceId =
    input.interval === 'year' ? plan.stripePriceYearlyId : plan.stripePriceMonthlyId;

  const result = await billing.createCheckout({
    orgId: context.orgId,
    planCode: plan.code,
    priceId: priceId ?? null,
    interval: input.interval,
    customerEmail: context.email,
    stripeCustomerId: subscription?.stripeCustomerId,
    successUrl: `${config.APP_URL}/dashboard/fatturazione?checkout=success`,
    cancelUrl: `${config.APP_URL}/prezzi?checkout=cancelled`,
  });

  // Modalità locale: applichiamo subito il piano, simulando l'evento webhook.
  if (result.applied) {
    await applyPlanChange(context.orgId, plan.id, 'active');
  }

  return result;
}

export async function openBillingPortal(context: RequestContext) {
  const subscription = await prisma.subscription.findUnique({ where: { orgId: context.orgId } });
  if (!subscription?.stripeCustomerId) {
    throw new AppError(
      ErrorCode.BILLING_NOT_CONFIGURED,
      'Nessun cliente Stripe associato a questa organizzazione',
    );
  }
  return billing.createPortalSession({
    stripeCustomerId: subscription.stripeCustomerId,
    returnUrl: `${config.APP_URL}/dashboard/fatturazione`,
  });
}

export async function cancelSubscription(context: RequestContext, atPeriodEnd: boolean) {
  const subscription = await prisma.subscription.findUnique({ where: { orgId: context.orgId } });
  if (!subscription) throw new AppError(ErrorCode.NOT_FOUND, 'Nessun abbonamento attivo');

  if (subscription.stripeSubscriptionId) {
    await billing.cancelSubscription(subscription.stripeSubscriptionId, atPeriodEnd);
  }

  await prisma.subscription.update({
    where: { orgId: context.orgId },
    data: atPeriodEnd
      ? { cancelAtPeriodEnd: true }
      : { status: 'canceled', canceledAt: new Date() },
  });

  await audit({
    orgId: context.orgId,
    userId: context.userId,
    action: AuditAction.SUBSCRIPTION_CHANGED,
    metadata: { action: 'cancel', atPeriodEnd },
  });
}

/**
 * Applica un cambio di piano al database. Chiamata esclusivamente da:
 *  - l'handler dei webhook Stripe (`checkout.session.completed`,
 *    `customer.subscription.updated`)
 *  - `startCheckout` quando gira in modalità locale (nessuna chiave Stripe)
 */
export async function applyPlanChange(
  orgId: string,
  planId: string,
  status: SubscriptionStatus,
  stripeIds?: { customerId?: string; subscriptionId?: string },
  periodEnd?: Date,
) {
  const plan = await prisma.plan.findUniqueOrThrow({ where: { id: planId } });

  await prisma.subscription.upsert({
    where: { orgId },
    create: {
      orgId,
      planId,
      status,
      stripeCustomerId: stripeIds?.customerId,
      stripeSubscriptionId: stripeIds?.subscriptionId,
      currentPeriodEnd: periodEnd,
      currentPeriodStart: new Date(),
    },
    update: {
      planId,
      status,
      ...(stripeIds?.customerId ? { stripeCustomerId: stripeIds.customerId } : {}),
      ...(stripeIds?.subscriptionId ? { stripeSubscriptionId: stripeIds.subscriptionId } : {}),
      ...(periodEnd ? { currentPeriodEnd: periodEnd } : {}),
      cancelAtPeriodEnd: false,
      canceledAt: null,
    },
  });

  await audit({
    orgId,
    action: AuditAction.SUBSCRIPTION_CHANGED,
    metadata: { planCode: plan.code, status },
  });

  return plan;
}

export async function billingSnapshot(orgId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { orgId },
    include: { plan: true },
  });
  const invoices = await prisma.invoice.findMany({
    where: { orgId },
    orderBy: { issuedAt: 'desc' },
    take: 24,
  });
  const plans = await prisma.plan.findMany({
    where: { isPublic: true },
    orderBy: { sortOrder: 'asc' },
  });

  return {
    subscription,
    invoices,
    plans,
    stripeConfigured: hasStripe,
  };
}
