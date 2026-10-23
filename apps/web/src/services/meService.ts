import type { StaffRole } from '@/lib/staff';
import { ApiError, api } from '@/lib/api';

export interface MeUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  /** Staff della piattaforma: sblocca il pannello /admin. */
  isAdmin: boolean;
  /** Ruolo nel pannello staff; `null` se non è staff. */
  staffRole: StaffRole | null;
  totpEnabled: boolean;
  hasPassword: boolean;
  /** Lingua dell'account (it, en, es, fr, de): dashboard ed email. */
  locale?: string;
}

export interface MeOrganization {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
}

export interface QuotaState {
  feature: string;
  limit: number | null;
  used: number;
  remaining: number | null;
  exceeded: boolean;
}

export interface Entitlements {
  planCode: string;
  planName: string;
  features: Record<string, unknown>;
  quotas: {
    dynamic_qr: QuotaState;
    denqr_form?: QuotaState;
    denqr_page?: QuotaState;
    storage: QuotaState;
    /** Numero di file caricati; `limit` null = nessun limite di numero. */
    files?: QuotaState;
    team: QuotaState;
  };
}

export interface MeResponse {
  user: MeUser;
  organization: MeOrganization;
  organizations: (MeOrganization & { slug: string })[];
  entitlements: Entitlements;
}

/**
 * Profilo dell'utente autenticato.
 *
 * - `MeResponse` → sessione valida
 * - `null` → il server ha risposto "non autenticato" (401): sessione davvero
 *   assente o scaduta
 * - **lancia** → errore di rete, timeout o 5xx: NON sappiamo se la sessione è
 *   valida. Chi chiama non deve trattarlo come logout — vedi `useSession`.
 *
 * La distinzione è il motivo per cui prima l'utente veniva sbattuto fuori
 * navigando tra le sezioni: un `/me` fallito per un blip di rete o per un
 * riavvio dell'API su Railway veniva letto come "non loggato".
 */
export async function getCurrentUser(): Promise<MeResponse | null> {
  try {
    return await api<MeResponse>('/api/v1/me');
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.code === 'UNAUTHENTICATED')) {
      return null;
    }
    throw error;
  }
}

/* ---------------------------------------------------------------- supporto -- */

export interface MeTicketRow {
  id: string;
  numero: number;
  oggetto: string;
  categoria: string;
  stato: string;
  messaggi: number;
  createdAt: string;
  updatedAt: string;
}

export interface MeTicketDetail {
  id: string;
  numero: number;
  oggetto: string;
  categoria: string;
  stato: string;
  createdAt: string;
  updatedAt: string;
  messaggi: { id: string; daStaff: boolean; autore: string; testo: string; createdAt: string }[];
}

/** Cambia la lingua dell'account: dashboard ed email. */
export function aggiornaLingua(locale: string): Promise<{ user: { id: string; name: string; locale: string } }> {
  return api('/api/v1/me', { method: 'PATCH', body: { locale } });
}

/** Nome della persona e, per proprietario e admin, dell'organizzazione attiva. */
export function aggiornaProfilo(input: { name?: string; organizzazione?: string }): Promise<{
  user: { id: string; name: string; locale: string };
  organization?: { id: string; name: string };
}> {
  return api('/api/v1/me', { method: 'PATCH', body: input });
}

/** Impostazioni → Notifiche. `novita` è l'iscrizione alla newsletter. */
export interface PreferenzeNotifiche {
  picchi: boolean;
  report: boolean;
  novita: boolean;
}

export function leggiNotifiche(): Promise<PreferenzeNotifiche> {
  return api('/api/v1/me/notifiche');
}

export function aggiornaNotifiche(input: Partial<PreferenzeNotifiche>): Promise<PreferenzeNotifiche> {
  return api('/api/v1/me/notifiche', { method: 'PATCH', body: input });
}

export function listMyTickets(): Promise<{ tickets: MeTicketRow[] }> {
  return api('/api/v1/me/tickets');
}

export function createMyTicket(input: { oggetto: string; messaggio: string; categoria: string }): Promise<{ id: string; numero: number }> {
  return api('/api/v1/me/tickets', { method: 'POST', body: input });
}

export function getMyTicket(id: string): Promise<MeTicketDetail> {
  return api(`/api/v1/me/tickets/${id}`);
}

export function replyMyTicket(id: string, testo: string): Promise<{ id: string }> {
  return api(`/api/v1/me/tickets/${id}/messages`, { method: 'POST', body: { testo } });
}
