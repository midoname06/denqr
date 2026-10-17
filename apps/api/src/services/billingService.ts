import type Stripe from 'stripe';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma, type SubscriptionStatus } from '@qrv/db';
import { config, hasStripe } from '../config.js';
import { billing, stripeClient } from '../adapters/billing.js';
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

const STATI_STRIPE_VIVI: SubscriptionStatus[] = ['active', 'trialing', 'past_due'];

export interface SubscriptionIntent {
  /** `null` se non c'è nulla da pagare oggi: il piano arriva dal webhook. */
  clientSecret: string | null;
  subscriptionId: string;
  amountDue: number;
  currency: string;
  planCode: string;
  interval: 'month' | 'year';
  /** Sconto applicato, se il codice era valido. */
  sconto: { codice: string; descrizione: string } | null;
}

function codiceStripe(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

/** `false` se Stripe risponde "resource_missing" o l'oggetto risulta cancellato. */
async function esisteSuStripe(leggi: () => Promise<unknown>): Promise<boolean> {
  try {
    const oggetto = (await leggi()) as { deleted?: unknown };
    return oggetto.deleted !== true;
  } catch (error) {
    if (codiceStripe(error) === 'resource_missing') return false;
    throw error;
  }
}

/** Descrive un coupon Stripe in italiano: "20%" oppure "5 €". */
export function descriviCoupon(coupon: Stripe.Coupon): string {
  if (coupon.percent_off) return `${coupon.percent_off}%`;
  if (coupon.amount_off) {
    const valuta = (coupon.currency ?? 'eur').toUpperCase();
    const importo = (coupon.amount_off / 100).toLocaleString('it-IT', { minimumFractionDigits: 2 });
    return valuta === 'EUR' ? `${importo} €` : `${importo} ${valuta}`;
  }
  return '';
}

/**
 * Codice promozionale Stripe attivo con quel testo, oppure `null`.
 * Stripe fa già il confronto senza distinguere maiuscole e minuscole.
 */
export async function trovaCodicePromozionale(codice: string): Promise<Stripe.PromotionCode | null> {
  if (!stripeClient) return null;
  const lista = await stripeClient.promotionCodes.list({ code: codice.trim(), active: true, limit: 1, expand: ['data.coupon'] });
  const promo = lista.data[0];
  if (!promo || !promo.coupon.valid) return null;
  return promo;
}

/**
 * Pagina di pagamento nostra (Payment Element): crea o aggiorna l'abbonamento
 * su Stripe lasciandolo `incomplete` e restituisce il client secret della
 * prima fattura. Il piano nel DB cambia solo quando arriva `invoice.paid`.
 *
 * Se l'org ha già un abbonamento vivo su Stripe, si aggiorna quello (con
 * proration) invece di crearne un secondo: il Checkout ospitato lasciava
 * un doppione a ogni cambio piano.
 */
export async function createSubscriptionIntent(
  context: RequestContext,
  input: { planCode: string; interval: 'month' | 'year'; promoCode?: string },
): Promise<SubscriptionIntent> {
  if (!stripeClient) {
    throw new AppError(ErrorCode.BILLING_NOT_CONFIGURED, 'Stripe non è configurato');
  }
  /* Il codice sconto si risolve prima di toccare l'abbonamento: se non è
     valido l'utente lo sa subito e il pagamento resta com'era. */
  let promo: Stripe.PromotionCode | null = null;
  if (input.promoCode?.trim()) {
    promo = await trovaCodicePromozionale(input.promoCode);
    if (!promo) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Codice sconto non valido o scaduto');
  }
  const discounts = promo ? [{ promotion_code: promo.id }] : [];
  const plan = await prisma.plan.findUnique({ where: { code: input.planCode } });
  if (!plan || !plan.isPublic || plan.priceMonthly === 0) {
    throw new AppError(ErrorCode.NOT_FOUND, 'Piano non trovato');
  }
  const priceId = input.interval === 'year' ? plan.stripePriceYearlyId : plan.stripePriceMonthlyId;
  if (!priceId) {
    throw new AppError(
      ErrorCode.BILLING_NOT_CONFIGURED,
      `Il piano "${plan.code}" non ha un prezzo Stripe configurato. Esegui: pnpm stripe:bootstrap`,
    );
  }

  const record = await prisma.subscription.findUnique({ where: { orgId: context.orgId } });

  let customerId = record?.stripeCustomerId ?? null;
  /* Un ID salvato può non esistere più su Stripe (cliente cancellato, o
     rimasto dalla modalità test dopo il passaggio a live): in quel caso se ne
     crea uno nuovo invece di far fallire il pagamento. */
  if (customerId && !(await esisteSuStripe(() => stripeClient!.customers.retrieve(customerId!)))) {
    customerId = null;
  }
  if (!customerId) {
    const customer = await stripeClient.customers.create({
      email: context.email,
      name: context.name,
      metadata: { orgId: context.orgId },
    });
    customerId = customer.id;
    const freePlan = await prisma.plan.findUniqueOrThrow({ where: { code: 'free' } });
    await prisma.subscription.upsert({
      where: { orgId: context.orgId },
      create: { orgId: context.orgId, planId: freePlan.id, status: 'active', stripeCustomerId: customerId },
      update: { stripeCustomerId: customerId },
    });
  }

  const metadata = { orgId: context.orgId, planCode: plan.code };
  const expand = ['latest_invoice.payment_intent'];
  // Senza questo elenco esplicito Stripe limita l'abbonamento alla sola
  // carta: gli altri metodi attivi in Stripe → Fatture (PayPal, Klarna,
  // Link) non compaiono da soli nel Payment Element.
  // Klarna (opzione "paga subito", valida anche per gli abbonamenti in Italia)
  // va attivata in Stripe → Impostazioni → Metodi di pagamento: se non lo è,
  // Stripe rifiuta l'elenco, e allora si riprova senza Klarna (vedi `conKlarna`).
  const metodiBase: Stripe.SubscriptionCreateParams.PaymentSettings.PaymentMethodType[] = ['card', 'paypal', 'link'];
  // Il tipo dell'SDK non elenca ancora 'klarna' per gli abbonamenti, ma l'API lo accetta se è attivo.
  let paymentMethodTypes = [...metodiBase, 'klarna' as unknown as (typeof metodiBase)[number]];
  /** Esegue `crea` con Klarna; se Stripe dice che Klarna non è attivo, ripete senza. */
  async function conKlarna<T>(crea: () => Promise<T>): Promise<T> {
    try {
      return await crea();
    } catch (error) {
      const testo = error instanceof Error ? error.message : '';
      const param = (error as { param?: string } | null)?.param ?? '';
      /* Solo se il rifiuto riguarda l'elenco dei metodi (o Klarna): ogni altro errore resta tale. */
      if (!/klarna|payment_method_types/i.test(`${testo} ${param}`)) throw error;
      console.warn('[billing] Klarna non attivo su Stripe, checkout senza Klarna:', testo);
      paymentMethodTypes = [...metodiBase];
      return crea();
    }
  }
  let subscription: Stripe.Subscription;

  const vivo = record?.stripeSubscriptionId && STATI_STRIPE_VIVI.includes(record.status);
  const attuale = vivo
    ? await stripeClient.subscriptions.retrieve(record!.stripeSubscriptionId!).catch((error: unknown) => {
        if (codiceStripe(error) === 'resource_missing') return null;
        throw error;
      })
    : null;
  if (attuale) {
    const item = attuale.items.data[0];
    if (attuale.status === 'canceled' || !item) {
      subscription = await creaNuovoAbbonamento();
    } else if (item.price.id === priceId) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Hai già questo piano');
    } else {
      subscription = await conKlarna(() =>
        stripeClient!.subscriptions.update(attuale.id, {
          items: [{ id: item.id, price: priceId }],
          proration_behavior: 'always_invoice',
          payment_behavior: 'default_incomplete',
          payment_settings: { payment_method_types: paymentMethodTypes },
          cancel_at_period_end: false,
          discounts,
          metadata,
          expand,
        }),
      );
    }
  } else {
    subscription = await creaNuovoAbbonamento();
  }

  async function creaNuovoAbbonamento(): Promise<Stripe.Subscription> {
    // Un tentativo precedente lasciato a metà va chiuso, non accumulato.
    const pendenti = await stripeClient!.subscriptions.list({
      customer: customerId!,
      status: 'incomplete',
      limit: 10,
    });
    await Promise.all(pendenti.data.map((s) => stripeClient!.subscriptions.cancel(s.id)));

    return conKlarna(() =>
      stripeClient!.subscriptions.create({
        customer: customerId!,
        items: [{ price: priceId! }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription',
          payment_method_types: paymentMethodTypes,
        },
        discounts,
        metadata,
        expand,
      }),
    );
  }

  const invoice = subscription.latest_invoice as Stripe.Invoice | null;
  const intent = invoice?.payment_intent as Stripe.PaymentIntent | null | undefined;
  const daPagare = invoice ? invoice.amount_due : 0;
  const clientSecret =
    intent && intent.status !== 'succeeded' && daPagare > 0 ? (intent.client_secret ?? null) : null;

  return {
    clientSecret,
    subscriptionId: subscription.id,
    amountDue: daPagare,
    currency: invoice?.currency ?? plan.currency,
    planCode: plan.code,
    interval: input.interval,
    sconto: promo ? { codice: promo.code, descrizione: descriviCoupon(promo.coupon) } : null,
  };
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
      // Chi paga smette di essere "in regalo": il job non deve riportarlo al Free.
      giftEndsAt: null,
      giftedById: null,
      giftedByName: null,
      giftReminderSentAt: null,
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
