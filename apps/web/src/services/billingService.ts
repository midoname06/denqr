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

export async function getPublicPlans(): Promise<{ plans: ApiPlan[]; stripeConfigured: boolean }> {
  return api('/api/v1/billing/plans');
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
