import { api } from '@/lib/api';

export interface ApiPlan {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  sortOrder: number;
  isPublic: boolean;
  features: Record<string, unknown>;
}

export interface ApiSubscription {
  id: string;
  status: string;
  interval: string;
  currentPeriodEnd: string | null;
  /** Piano regalato dallo staff: data di fine del regalo, poi si torna al Free. */
  giftEndsAt?: string | null;
  giftedByName?: string | null;
  cancelAtPeriodEnd: boolean;
  plan: ApiPlan;
}

export interface ApiInvoice {
  id: string;
  number: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: string;
  hostedInvoiceUrl: string | null;
  pdfUrl: string | null;
  issuedAt: string;
}

export interface BillingSnapshot {
  subscription: ApiSubscription | null;
  invoices: ApiInvoice[];
  plans: ApiPlan[];
  stripeConfigured: boolean;
}

export async function getBilling(): Promise<BillingSnapshot> {
  return api<BillingSnapshot>('/api/v1/billing');
}

export async function getPublicPlans(): Promise<{
  plans: ApiPlan[];
  stripeConfigured: boolean;
  publishableKey: string | null;
}> {
  return api('/api/v1/billing/plans');
}

export interface SubscriptionIntent {
  /** `null` se oggi non c'è nulla da pagare: il piano arriva dal webhook. */
  clientSecret: string | null;
  subscriptionId: string;
  amountDue: number;
  currency: string;
  planCode: string;
  interval: 'month' | 'year';
  /** Sconto applicato, se il codice era valido. */
  sconto: { codice: string; descrizione: string } | null;
}

/** Pagina di pagamento nostra: prepara l'abbonamento e torna il client secret. */
export async function createSubscription(input: {
  planCode: string;
  interval: 'month' | 'year';
  promoCode?: string;
}): Promise<SubscriptionIntent> {
  return api('/api/v1/billing/subscribe', { method: 'POST', body: input });
}

export async function startCheckout(input: {
  planCode: string;
  interval?: 'month' | 'year';
}): Promise<{ url: string; applied: boolean }> {
  return api('/api/v1/billing/checkout', { method: 'POST', body: input });
}

export async function openPortal(): Promise<{ url: string }> {
  return api('/api/v1/billing/portal', { method: 'POST' });
}

export async function cancelSubscription(atPeriodEnd = true): Promise<void> {
  await api('/api/v1/billing/cancel', { method: 'POST', body: { atPeriodEnd } });
}
