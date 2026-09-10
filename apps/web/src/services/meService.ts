import { api } from '@/lib/api';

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

/** Profilo dell'utente autenticato. `null` se non c'è una sessione valida. */
export async function getCurrentUser(): Promise<MeResponse | null> {
  try {
    return await api<MeResponse>('/api/v1/me');
  } catch {
    return null;
  }
}
