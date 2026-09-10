import { ApiError, api } from '@/lib/api';

export interface MeUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  /** Staff della piattaforma: sblocca il pannello /admin. */
  isAdmin: boolean;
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
    storage: QuotaState;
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
