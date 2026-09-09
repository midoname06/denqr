import Stripe from 'stripe';
import { AppError, ErrorCode } from '@qrv/core';
import { config, hasStripe } from '../config.js';

/**
 * Astrazione del billing.
 *
 * `StripeBilling` è l'implementazione reale. `LocalBilling` entra in gioco
 * quando manca STRIPE_SECRET_KEY: permette di sviluppare e provare quote,
 * upgrade e downgrade senza account Stripe, applicando comunque i limiti.
 * In entrambi i casi lo stato della sottoscrizione nel database viene
 * aggiornato SOLO dall'handler dei webhook.
 */

export interface CheckoutInput {
  orgId: string;
  planCode: string;
  priceId: string | null;
  interval: 'month' | 'year';
  customerEmail: string;
  stripeCustomerId?: string | null;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutResult {
  /** URL a cui mandare l'utente. In modalità locale è una rotta interna. */
  url: string;
  /** true se il cambio piano è già stato applicato (solo modalità locale). */
  applied: boolean;
}

export interface BillingProvider {
  readonly driver: 'stripe' | 'local';
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  createPortalSession(input: {
    stripeCustomerId: string;
    returnUrl: string;
  }): Promise<{ url: string }>;
  cancelSubscription(stripeSubscriptionId: string, atPeriodEnd: boolean): Promise<void>;
  verifyWebhook(payload: Buffer, signature: string | undefined): unknown;
}

class StripeBilling implements BillingProvider {
  readonly driver = 'stripe' as const;
  readonly client: Stripe;

  constructor(secretKey: string) {
    this.client = new Stripe(secretKey, { apiVersion: '2025-02-24.acacia' });
  }

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    if (!input.priceId) {
      throw new AppError(
        ErrorCode.BILLING_NOT_CONFIGURED,
        `Il piano "${input.planCode}" non ha un prezzo Stripe configurato. Esegui: pnpm stripe:bootstrap`,
      );
    }

    const session = await this.client.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: input.priceId, quantity: 1 }],
      customer: input.stripeCustomerId ?? undefined,
      customer_email: input.stripeCustomerId ? undefined : input.customerEmail,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      allow_promotion_codes: true,
      subscription_data: { metadata: { orgId: input.orgId, planCode: input.planCode } },
      metadata: { orgId: input.orgId, planCode: input.planCode },
    });

    if (!session.url) {
      throw new AppError(ErrorCode.PAYMENT_FAILED, 'Stripe non ha restituito un URL di checkout');
    }
    return { url: session.url, applied: false };
  }

  async createPortalSession(input: { stripeCustomerId: string; returnUrl: string }) {
    const session = await this.client.billingPortal.sessions.create({
      customer: input.stripeCustomerId,
      return_url: input.returnUrl,
    });
    return { url: session.url };
  }

  async cancelSubscription(stripeSubscriptionId: string, atPeriodEnd: boolean): Promise<void> {
    if (atPeriodEnd) {
      await this.client.subscriptions.update(stripeSubscriptionId, {
        cancel_at_period_end: true,
      });
    } else {
      await this.client.subscriptions.cancel(stripeSubscriptionId);
    }
  }

  verifyWebhook(payload: Buffer, signature: string | undefined): Stripe.Event {
    if (!config.STRIPE_WEBHOOK_SECRET) {
      throw new AppError(
        ErrorCode.BILLING_NOT_CONFIGURED,
        'STRIPE_WEBHOOK_SECRET non configurato: impossibile verificare la firma',
      );
    }
    if (!signature) {
      throw new AppError(ErrorCode.FORBIDDEN, 'Firma del webhook mancante');
    }
    try {
      return this.client.webhooks.constructEvent(
        payload,
        signature,
        config.STRIPE_WEBHOOK_SECRET,
      );
    } catch (cause) {
      throw new AppError(ErrorCode.FORBIDDEN, 'Firma del webhook non valida', { cause });
    }
  }
}

class LocalBilling implements BillingProvider {
  readonly driver = 'local' as const;

  /**
   * Senza Stripe il "checkout" è immediato: l'API applica il piano e
   * simula l'evento `checkout.session.completed`, così il percorso del
   * codice è lo stesso che si avrà in produzione.
   */
  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    return {
      url: `${input.successUrl}${input.successUrl.includes('?') ? '&' : '?'}local_billing=1`,
      applied: true,
    };
  }

  async createPortalSession(input: { returnUrl: string }) {
    return { url: input.returnUrl };
  }

  async cancelSubscription(): Promise<void> {
    // Nessuna chiamata esterna: il chiamante aggiorna il database.
  }

  verifyWebhook(): unknown {
    throw new AppError(
      ErrorCode.BILLING_NOT_CONFIGURED,
      'Stripe non è configurato: i webhook non sono attivi in modalità locale',
    );
  }
}

export const billing: BillingProvider = hasStripe
  ? new StripeBilling(config.STRIPE_SECRET_KEY!)
  : new LocalBilling();

export const stripeClient: Stripe | null =
  billing.driver === 'stripe' ? (billing as StripeBilling).client : null;
