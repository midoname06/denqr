import type { FastifyInstance } from 'fastify';
import type Stripe from 'stripe';
import { prisma } from '@qrv/db';
import { billing, stripeClient } from '../adapters/billing.js';
import { hasStripe } from '../config.js';
import { emails } from '../lib/emails.js';
import { applyPlanChange } from '../services/billingService.js';

/**
 * Webhook Stripe (punto 27 del brief).
 *
 * Questa è l'UNICA rotta che scrive lo stato "attivo/scaduto" di una
 * sottoscrizione: il frontend non deve mai considerarla attiva solo perché
 * l'utente è tornato dalla pagina di successo di Stripe.
 *
 * Registrata con `content-type-parser` grezzo: la verifica della firma
 * richiede il body esatto ricevuto, prima che Fastify lo parsifichi.
 */
export async function webhookRoutes(app: FastifyInstance): Promise<void> {
  app.addContentTypeParser(
    'application/json',
    { parseAs: 'buffer' },
    (_req, body, done) => done(null, body),
  );

  app.post('/stripe', async (request, reply) => {
    if (!hasStripe) {
      return reply.status(200).send({ ok: true, note: 'Stripe non configurato: webhook ignorato' });
    }

    const signature = request.headers['stripe-signature'] as string | undefined;
    const event = billing.verifyWebhook(request.body as Buffer, signature) as Stripe.Event;

    request.log.info({ type: event.type }, 'webhook Stripe ricevuto');

    switch (event.type) {
      case 'checkout.session.completed':
        await onCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.updated':
        await onSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await onSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.paid':
        await onInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await onInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        // Eventi non gestiti: riconosciuti (200), ma nessuna azione.
        break;
    }

    return reply.status(200).send({ received: true });
  });
}

async function onCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  const orgId = session.metadata?.orgId;
  const planCode = session.metadata?.planCode;
  if (!orgId || !planCode || !stripeClient) return;

  const plan = await prisma.plan.findUnique({ where: { code: planCode } });
  if (!plan) return;

  const subscriptionId =
    typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
  const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id;

  let periodEnd: Date | undefined;
  if (subscriptionId) {
    const sub = await stripeClient.subscriptions.retrieve(subscriptionId);
    periodEnd = new Date(sub.current_period_end * 1000);
  }

  await applyPlanChange(
    orgId,
    plan.id,
    'active',
    { customerId, subscriptionId },
    periodEnd,
  );

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    include: { owner: true },
  });
  if (org) {
    await emails.paymentSucceeded(
      org.owner.email,
      plan.name,
      formatAmount(session.amount_total, session.currency),
    );
  }
}

async function onSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
  const orgId = subscription.metadata?.orgId;
  if (!orgId) return;

  const record = await prisma.subscription.findUnique({ where: { orgId } });
  if (!record) return;

  await prisma.subscription.update({
    where: { orgId },
    data: {
      status: mapStripeStatus(subscription.status),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });
}

async function onSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
  const orgId = subscription.metadata?.orgId;
  if (!orgId) return;

  const freePlan = await prisma.plan.findUnique({ where: { code: 'free' } });
  if (!freePlan) return;

  // I QR dinamici oltre la quota Free diventano inattivi, ma restano nel
  // database: nessuna cancellazione automatica (punto 26 del brief).
  await applyPlanChange(orgId, freePlan.id, 'canceled');

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    include: { owner: true },
  });
  if (org) await emails.subscriptionExpired(org.owner.email, freePlan.name);
}

async function onInvoicePaid(invoice: Stripe.Invoice): Promise<void> {
  const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
  if (!customerId) return;

  const subscription = await prisma.subscription.findFirst({
    where: { stripeCustomerId: customerId },
  });
  if (!subscription) return;

  await prisma.invoice.upsert({
    where: { stripeInvoiceId: invoice.id },
    create: {
      orgId: subscription.orgId,
      stripeInvoiceId: invoice.id,
      number: invoice.number ?? invoice.id,
      amountDue: invoice.amount_due,
      amountPaid: invoice.amount_paid,
      currency: invoice.currency,
      status: invoice.status ?? 'paid',
      hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
      pdfUrl: invoice.invoice_pdf ?? null,
      issuedAt: new Date((invoice.created ?? Date.now() / 1000) * 1000),
    },
    update: {
      amountPaid: invoice.amount_paid,
      status: invoice.status ?? 'paid',
      hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
      pdfUrl: invoice.invoice_pdf ?? null,
    },
  });
}

async function onInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
  const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
  if (!customerId) return;

  const subscription = await prisma.subscription.findFirst({
    where: { stripeCustomerId: customerId },
    include: { plan: true },
  });
  if (!subscription) return;

  await prisma.subscription.update({
    where: { orgId: subscription.orgId },
    data: { status: 'past_due' },
  });

  const org = await prisma.organization.findUnique({
    where: { id: subscription.orgId },
    include: { owner: true },
  });
  if (org) await emails.paymentFailed(org.owner.email, subscription.plan.name);
}

function mapStripeStatus(
  status: Stripe.Subscription.Status,
): 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'unpaid' {
  switch (status) {
    case 'active':
    case 'trialing':
    case 'past_due':
    case 'canceled':
    case 'unpaid':
      return status;
    default:
      return 'incomplete';
  }
}

function formatAmount(amount: number | null, currency: string | null): string {
  if (amount === null) return '';
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: (currency ?? 'eur').toUpperCase(),
  }).format(amount / 100);
}
