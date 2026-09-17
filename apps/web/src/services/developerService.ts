import { api } from '@/lib/api';
import type { QuotaState } from './meService';

/** developerService — chiavi API, webhook, eventi e consumo (`/api/v1/developer`). */

export type Scope = 'read' | 'write';

export interface ApiKeyRow {
  id: string;
  name: string;
  prefix: string;
  scopes: Scope[];
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface WebhookRow {
  id: string;
  url: string;
  events: string[];
  description: string | null;
  active: boolean;
  failures: number;
  lastDeliveryAt: string | null;
  createdAt: string;
}

export interface DeliveryRow {
  id: string;
  webhookId: string;
  status: 'pending' | 'success' | 'failed';
  attempts: number;
  responseCode: number | null;
  error?: string | null;
  deliveredAt?: string | null;
  nextAttemptAt?: string;
  createdAt?: string;
  event?: { type: string; createdAt: string };
}

export interface ApiEventRow {
  id: string;
  type: string;
  payload: unknown;
  createdAt: string;
  deliveries: DeliveryRow[];
}

export interface DeveloperUsage {
  periodo: string;
  api: boolean;
  webhooks: boolean;
  quota: QuotaState;
  alMinuto: number;
  eventi: string[];
}

export function getDeveloperUsage(): Promise<DeveloperUsage> {
  return api('/api/v1/developer/usage');
}

export function listApiKeys(): Promise<{ chiavi: ApiKeyRow[] }> {
  return api('/api/v1/developer/keys');
}

export function createApiKey(input: { name: string; scopes: Scope[] }): Promise<ApiKeyRow & { chiave: string }> {
  return api('/api/v1/developer/keys', { method: 'POST', body: input });
}

export function revokeApiKey(id: string): Promise<{ ok: true }> {
  return api(`/api/v1/developer/keys/${id}`, { method: 'DELETE' });
}

export function listWebhooks(): Promise<{ hooks: WebhookRow[] }> {
  return api('/api/v1/developer/hooks');
}

export function createWebhook(input: { url: string; events: string[]; description?: string }): Promise<WebhookRow & { secret: string }> {
  return api('/api/v1/developer/hooks', { method: 'POST', body: input });
}

export function updateWebhook(id: string, patch: Partial<{ url: string; events: string[]; description: string | null; active: boolean }>): Promise<WebhookRow> {
  return api(`/api/v1/developer/hooks/${id}`, { method: 'PATCH', body: patch });
}

export function deleteWebhook(id: string): Promise<{ ok: true }> {
  return api(`/api/v1/developer/hooks/${id}`, { method: 'DELETE' });
}

export function testWebhook(id: string): Promise<{ ok: boolean; status: number | null; errore: string | null; ms: number }> {
  return api(`/api/v1/developer/hooks/${id}/test`, { method: 'POST' });
}

export function listWebhookDeliveries(id: string): Promise<{ consegne: DeliveryRow[] }> {
  return api(`/api/v1/developer/hooks/${id}/deliveries`);
}

export function listApiEvents(q: { type?: string; page?: number; perPage?: number } = {}): Promise<{ totale: number; page: number; perPage: number; righe: ApiEventRow[] }> {
  return api('/api/v1/developer/events', { query: { ...q } });
}
