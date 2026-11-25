import { createHmac, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type Stripe from 'stripe';
import { prisma } from '@qrv/db';
import { billing, stripeClient } from '../adapters/billing.js';
import { config, hasStripe } from '../config.js';
import { emails } from '../lib/emails.js';
import { AuditAction, audit } from '../lib/audit.js';
import { applyPlanChange } from '../services/billingService.js';
import { inviaEventoSenzaBloccare, sincronizzaContatto, sincronizzaInBackground } from '../adapters/audience.js';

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

    try {
      await gestisciEvento(event);
      await registraEventoStripe(event, null);
    } catch (error) {
      await registraEventoStripe(event, error);
      throw error;
    }

    return reply.status(200).send({ received: true });
  });

  async function gestisciEvento(event: Stripe.Event): Promise<void> {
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
  }

  /**
   * Webhook Resend: riporta nel database le disiscrizioni fatte dal link
   * "unsubscribe" delle campagne. Senza questo, chi si toglie da Resend
   * risulterebbe ancora iscritto da noi e verrebbe rimesso nella lista alla
   * prima sincronizzazione.
   */
  app.post('/resend', async (request, reply) => {
    const corpo = request.body as Buffer;

    if (!config.RESEND_WEBHOOK_SECRET) {
      // Non configurato: rispondiamo 200 per non far accumulare tentativi
      // falliti su Resend, ma non tocchiamo niente.
      return reply.status(200).send({ ok: true, note: 'webhook Resend non configurato' });
    }

    if (!verificaFirmaResend(request.headers, corpo)) {
      return reply.status(400).send({ error: 'firma non valida' });
    }

    const evento = JSON.parse(corpo.toString('utf8')) as {
      type?: string;
      data?: { email?: string; unsubscribed?: boolean };
    };
    const email = evento.data?.email?.trim().toLowerCase();
    if (!email) return reply.status(200).send({ received: true });

    request.log.info({ type: evento.type, email }, 'webhook Resend ricevuto');

    // `contact.deleted` vale come disiscrizione: il contatto non è più
    // raggiungibile via Resend, quindi non deve tornare nella lista.
    const disiscritto =
      evento.type === 'contact.deleted' || evento.data?.unsubscribed === true;

    await prisma.newsletterSubscriber.updateMany({
      where: { email },
      data: { unsubscribedAt: disiscritto ? new Date() : null },
    });

    return reply.status(200).send({ received: true });
  });
}

/**
 * Verifica la firma Svix usata da Resend.
 *
 * Si firma `${id}.${timestamp}.${body}` in HMAC-SHA256 con il segreto (che
 * arriva come `whsec_<base64>`). L'header può contenere più firme separate da
 * spazio, nella forma `v1,<base64>`: ne basta una valida.
 */
function verificaFirmaResend(
  headers: Record<string, unknown>,
  corpo: Buffer,
): boolean {
  const id = headers['svix-id'];
  const timestamp = headers['svix-timestamp'];
  const firme = headers['svix-signature'];
  if (typeof id !== 'string' || typeof timestamp !== 'string' || typeof firme !== 'string') {
    return false;
  }

  // Finestra di 5 minuti: blocca il replay di una richiesta intercettata.
  const eta = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(eta) || eta > 300) return false;

  const segreto = config.RESEND_WEBHOOK_SECRET!.replace(/^whsec_/, '');
  const atteso = createHmac('sha256', Buffer.from(segreto, 'base64'))
    .update(`${id}.${timestamp}.${corpo.toString('utf8')}`)
    .digest('base64');

  const attesoBuf = Buffer.from(atteso);
  return firme.split(' ').some((parte) => {
    const valore = parte.split(',')[1];
    if (!valore) return false;
    const buf = Buffer.from(valore);
    // Confronto a tempo costante: evita di far trapelare la firma corretta
    // misurando quanto ci mette a fallire.
    return buf.length === attesoBuf.length && timingSafeEqual(buf, attesoBuf);
  });
}

type PlanRecord = NonNullable<Awaited<ReturnType<typeof prisma.plan.findUnique>>>;

/** Piano DenQr a partire dal prezzo Stripe dell'abbonamento, con l'intervallo. */
async function pianoDaPrezzo(
  priceId: string | undefined,
): Promise<{ plan: PlanRecord; interval: 'month' | 'year' } | null> {
  if (!priceId) return null;
  const plan = await prisma.plan.findFirst({
    where: { OR: [{ stripePriceMonthlyId: priceId }, { stripePriceYearlyId: priceId }] },
  });
  if (!plan) return null;
  return { plan, interval: plan.stripePriceYearlyId === priceId ? 'year' : 'month' };
}

/**
 * Attiva un piano pagato: DB, email di conferma e ciclo di vita su Resend
 * (chi paga esce dalle sequenze di upsell e il contatto porta il piano nuovo).
 * Idempotente: l'upsert in `applyPlanChange` regge a eventi ripetuti.
 */
async function attivaPiano(
  orgId: string,
  plan: PlanRecord,
  ids: { customerId?: string; subscriptionId?: string },
  periodEnd: Date | undefined,
  importo: string,
  interval?: 'month' | 'year',
): Promise<void> {
  await applyPlanChange(orgId, plan.id, 'active', ids, periodEnd);
  if (interval) {
    await prisma.subscription.update({ where: { orgId }, data: { interval } });
  }

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    include: { owner: true },
  });
  if (!org) return;

  await audit({
    orgId,
    userId: org.ownerId,
    action: AuditAction.SUBSCRIPTION_STARTED,
    metadata: { planCode: plan.code, planName: plan.name, importo, interval: interval ?? null },
  });

  await emails.paymentSucceeded(org.owner.email, plan.name, importo);
  inviaEventoSenzaBloccare({
    evento: 'plan.purchased',
    email: org.owner.email,
    payload: { piano: plan.code, importo },
  });
  sincronizzaInBackground(
    sincronizzaContatto({ email: org.owner.email, proprieta: { piano: plan.code } }),
  );
}

/** Traccia dell'evento per la pagina Pagamenti e gli alert; mai bloccante. */
async function registraEventoStripe(event: Stripe.Event, error: unknown): Promise<void> {
  const messaggio = error instanceof Error ? error.message.slice(0, 500) : error ? String(error) : null;
  await prisma.stripeEvent
    .upsert({
      where: { id: event.id },
      create: { id: event.id, type: event.type, esito: error ? 'errore' : 'ok', errore: messaggio },
      update: { esito: error ? 'errore' : 'ok', errore: messaggio },
    })
    .catch(() => undefined);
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

  await attivaPiano(
    orgId,
    plan,
    { customerId, subscriptionId },
    periodEnd,
    formatAmount(session.amount_total, session.currency),
  );
}

async function onSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
  const orgId = subscription.metadata?.orgId;
  if (!orgId) return;

  const record = await prisma.subscription.findUnique({ where: { orgId } });
  if (!record) return;

  const stato = mapStripeStatus(subscription.status);
  const vivo = stato === 'active' || stato === 'trialing' || stato === 'past_due';

  // Un abbonamento vecchio (doppione, tentativo incompleto) che cambia stato
  // non deve sporcare quello che l'org sta davvero usando.
  const altro = record.stripeSubscriptionId && record.stripeSubscriptionId !== subscription.id;
  if (altro && !vivo) return;

  const finePeriodo = new Date(subscription.current_period_end * 1000);

  // Il prezzo sull'abbonamento è la verità sul piano: così anche un cambio
  // fatto dal portale Stripe finisce nel DB corretto.
  const daPrezzo = vivo ? await pianoDaPrezzo(subscription.items.data[0]?.price.id) : null;

  await prisma.subscription.update({
    where: { orgId },
    data: {
      status: stato,
      currentPeriodEnd: finePeriodo,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      ...(vivo ? { stripeSubscriptionId: subscription.id } : {}),
      ...(daPrezzo ? { planId: daPrezzo.plan.id, interval: daPrezzo.interval } : {}),
    },
  });

  // Inizio prova: l'unico momento in cui serve sapere quando scade. Non c'è
  // una colonna `trialEndsAt` apposta — in prova, `currentPeriodEnd` È la
  // scadenza della prova (Stripe la chiama così). L'automazione su Resend fa
  // "Delay fino a scade_il − 3 giorni → email", senza cron da questa parte.
  if (stato === 'trialing' && record.status !== 'trialing') {
    const org = await prisma.organization.findUnique({ where: { id: orgId }, include: { owner: true } });
    if (org) {
      const scadeIl = finePeriodo.toISOString().slice(0, 10);
      inviaEventoSenzaBloccare({
        evento: 'trial.started',
        email: org.owner.email,
        payload: { scade_il: scadeIl, nome: org.owner.name },
      });
      sincronizzaInBackground(
        sincronizzaContatto({ email: org.owner.email, proprieta: { prova_scade_il: scadeIl } }),
      );
    }
  }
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
  if (org) {
    await emails.subscriptionExpired(org.owner.email, freePlan.name);
    inviaEventoSenzaBloccare({ evento: 'subscription.ended', email: org.owner.email });
    sincronizzaInBackground(
      sincronizzaContatto({ email: org.owner.email, proprieta: { piano: 'free' } }),
    );
  }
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

  // Con il Payment Element non passa da Checkout: la fattura pagata è il
  // momento in cui il piano diventa davvero dell'org. Il rinnovo di ciclo
  // passa di qui solo per riallineare la fine periodo, senza email.
  const subscriptionId =
    typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
  const motivo = invoice.billing_reason;
  if (!subscriptionId || !stripeClient) return;
  if (motivo !== 'subscription_create' && motivo !== 'subscription_update' && motivo !== 'subscription_cycle') {
    return;
  }

  const sub = await stripeClient.subscriptions.retrieve(subscriptionId);
  const orgId = sub.metadata?.orgId ?? subscription.orgId;
  const daPrezzo = await pianoDaPrezzo(sub.items.data[0]?.price.id);
  if (!daPrezzo) return;
  const periodEnd = new Date(sub.current_period_end * 1000);

  if (motivo === 'subscription_cycle') {
    await applyPlanChange(orgId, daPrezzo.plan.id, 'active', { customerId, subscriptionId }, periodEnd);
    return;
  }

  const giaAttivo =
    subscription.stripeSubscriptionId === subscriptionId &&
    subscription.planId === daPrezzo.plan.id &&
    subscription.status === 'active';
  if (giaAttivo) return;

  await attivaPiano(
    orgId,
    daPrezzo.plan,
    { customerId, subscriptionId },
    periodEnd,
    formatAmount(invoice.amount_paid, invoice.currency),
    daPrezzo.interval,
  );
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
