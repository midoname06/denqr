import { api } from '@/lib/api';

/**
 * adminService — pannello di piattaforma (`/api/v1/admin`).
 *
 * Tutte le rotte sono chiuse dietro il flag `isAdmin` dell'utente: se non sei
 * staff l'API risponde 403 e la UI mostra la schermata "area riservata".
 */

/* ------------------------------------------------------------- panoramica -- */

export interface AdminOverview {
  utenti: {
    totali: number;
    verificati: number;
    sospesi: number;
    ultimi7: number;
    ultimi30: number;
  };
  organizzazioni: number;
  qr: { totali: number; dinamici: number; statici: number };
  scansioni: { totali: number; ultimi7: number; ultimi30: number };
  spazioBytes: number;
  piani: { code: string; name: string; attivi: number; totali: number }[];
  serie: { giorno: string; scansioni: number; uniche: number }[];
  ultimiUtenti: {
    id: string;
    email: string;
    name: string;
    verificato: boolean;
    createdAt: string;
  }[];
}

export function getAdminOverview(): Promise<AdminOverview> {
  return api<AdminOverview>('/api/v1/admin/overview');
}

/* ----------------------------------------------------------------- utenti -- */

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  verificato: boolean;
  sospeso: boolean;
  isAdmin: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  organizzazione: { id: string; name: string; qr: number } | null;
  piano: { code: string; name: string; status: string } | null;
}

export interface Pagina<T> {
  totale: number;
  page: number;
  perPage: number;
  righe: T[];
}

export interface AdminUsersQuery {
  page?: number;
  perPage?: number;
  search?: string;
  stato?: 'tutti' | 'verificati' | 'non_verificati' | 'sospesi' | 'staff';
  sort?: 'recenti' | 'vecchi' | 'accesso';
}

export function listAdminUsers(q: AdminUsersQuery = {}): Promise<Pagina<AdminUserRow>> {
  return api<Pagina<AdminUserRow>>('/api/v1/admin/users', { query: { ...q } });
}

export interface AdminUserDetail {
  utente: {
    id: string;
    email: string;
    name: string;
    locale: string;
    verificato: boolean;
    emailVerifiedAt: string | null;
    sospeso: boolean;
    suspendedAt: string | null;
    isAdmin: boolean;
    haPassword: boolean;
    oauth: string[];
    lastLoginAt: string | null;
    createdAt: string;
    sessioniAttive: number;
    qrCreati: number;
  };
  organizzazioni: {
    id: string;
    name: string;
    slug: string;
    ruolo: string;
    proprietario: boolean;
    qr: number;
    membri: number;
    scansioni: number;
    piano: {
      code: string;
      name: string;
      status: string;
      currentPeriodEnd: string | null;
    } | null;
  }[];
  ultimiQr: {
    id: string;
    name: string;
    type: string;
    mode: string;
    status: string;
    scans: number;
    createdAt: string;
  }[];
  attivita: {
    id: string;
    action: string;
    targetType: string | null;
    ip: string | null;
    createdAt: string;
  }[];
}

export function getAdminUser(id: string): Promise<AdminUserDetail> {
  return api<AdminUserDetail>(`/api/v1/admin/users/${id}`);
}

export function updateAdminUser(
  id: string,
  patch: { name?: string; verificato?: boolean; sospeso?: boolean; isAdmin?: boolean },
): Promise<unknown> {
  return api(`/api/v1/admin/users/${id}`, { method: 'PATCH', body: patch });
}

export function deleteAdminUser(id: string, force = false): Promise<unknown> {
  return api(`/api/v1/admin/users/${id}`, { method: 'DELETE', body: { force } });
}

export function sendAdminUserEmail(
  id: string,
  tipo: 'verifica' | 'reset-password',
): Promise<unknown> {
  return api(`/api/v1/admin/users/${id}/email`, { method: 'POST', body: { tipo } });
}

/* -------------------------------------------------------- organizzazioni -- */

export interface AdminOrgRow {
  id: string;
  name: string;
  slug: string;
  proprietario: { id: string; email: string; name: string };
  piano: { code: string; name: string; status: string; currentPeriodEnd: string | null } | null;
  qr: number;
  membri: number;
  scansioni: number;
  file: number;
  createdAt: string;
}

export function listAdminOrgs(
  q: { page?: number; perPage?: number; search?: string; planCode?: string } = {},
): Promise<Pagina<AdminOrgRow>> {
  return api<Pagina<AdminOrgRow>>('/api/v1/admin/organizations', { query: { ...q } });
}

export function setAdminOrgPlan(
  id: string,
  planCode: string,
  status = 'active',
): Promise<unknown> {
  return api(`/api/v1/admin/organizations/${id}/plan`, {
    method: 'PATCH',
    body: { planCode, status },
  });
}

/* ---------------------------------------------------------------- qr code -- */

export interface AdminQrRow {
  id: string;
  name: string;
  type: string;
  mode: string;
  status: string;
  shortCode: string | null;
  scans: number;
  uniques: number;
  createdAt: string;
  organizzazione: { id: string; name: string };
}

export function listAdminQr(
  q: {
    page?: number;
    perPage?: number;
    search?: string;
    mode?: 'tutti' | 'static' | 'dynamic';
    status?: 'tutti' | 'active' | 'paused' | 'expired' | 'archived';
    sort?: 'recenti' | 'scansioni';
  } = {},
): Promise<Pagina<AdminQrRow>> {
  return api<Pagina<AdminQrRow>>('/api/v1/admin/qr', { query: { ...q } });
}

export function setAdminQrStatus(
  id: string,
  status: 'active' | 'paused' | 'archived',
): Promise<unknown> {
  return api(`/api/v1/admin/qr/${id}`, { method: 'PATCH', body: { status } });
}

/* --------------------------------------------------- scansioni e audit -- */

export interface AdminScanRow {
  id: string;
  ts: string;
  paese: string | null;
  citta: string | null;
  dispositivo: string | null;
  os: string | null;
  browser: string | null;
  unico: boolean;
  qr: { id: string; name: string; shortCode: string | null };
  organizzazione: { id: string; name: string };
}

export function listAdminScans(
  q: { page?: number; perPage?: number } = {},
): Promise<Pagina<AdminScanRow>> {
  return api<Pagina<AdminScanRow>>('/api/v1/admin/scans', { query: { ...q } });
}

export interface AdminAuditRow {
  id: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  ip: string | null;
  createdAt: string;
  utente: { id: string; email: string; name: string } | null;
  organizzazione: { id: string; name: string };
}

export function listAdminAudit(
  q: { page?: number; perPage?: number; action?: string } = {},
): Promise<Pagina<AdminAuditRow>> {
  return api<Pagina<AdminAuditRow>>('/api/v1/admin/audit', { query: { ...q } });
}

/* ------------------------------------------------------------- newsletter -- */

export interface AdminNewsletterRow {
  id: string;
  email: string;
  source: string;
  iscrittoIl: string;
  disiscrittoIl: string | null;
}

export interface AdminNewsletterPage extends Pagina<AdminNewsletterRow> {
  /** Iscritti che non si sono disiscritti: il numero che conta per un invio. */
  attivi: number;
  /** `false` quando manca RESEND_AUDIENCE_ID fra le variabili dell'API. */
  sincronizzazioneAttiva: boolean;
}

export function listAdminNewsletter(
  q: { page?: number; perPage?: number; search?: string } = {},
): Promise<AdminNewsletterPage> {
  return api<AdminNewsletterPage>('/api/v1/admin/newsletter', { query: { ...q } });
}

export interface SyncNewsletterResult {
  totale: number;
  sincronizzati: number;
  errori: string[];
}

/** Riallinea su Resend tutti gli iscritti già presenti nel database. */
export function syncAdminNewsletter(): Promise<SyncNewsletterResult> {
  return api<SyncNewsletterResult>('/api/v1/admin/newsletter/sync', { method: 'POST' });
}

/** Disiscrive un contatto a mano (quando lo chiede scrivendo). */
export function unsubscribeAdminNewsletter(id: string): Promise<void> {
  return api(`/api/v1/admin/newsletter/${id}/unsubscribe`, { method: 'POST' });
}

/** Elimina del tutto un iscritto (indirizzi di prova, richieste GDPR). */
export function deleteAdminNewsletter(id: string): Promise<void> {
  return api(`/api/v1/admin/newsletter/${id}`, { method: 'DELETE' });
}

/* ------------------------------------------------------------------ piani -- */

export interface AdminPlan {
  code: string;
  name: string;
  priceMonthly: number;
  isPublic: boolean;
}

export function listAdminPlans(): Promise<{ piani: AdminPlan[] }> {
  return api<{ piani: AdminPlan[] }>('/api/v1/admin/plans');
}

/* ------------------------------------------------------------ manutenzione -- */

export interface StatoManutenzione {
  attiva: boolean;
  messaggio: string;
  dal: string | null;
}

export function getAdminManutenzione(): Promise<StatoManutenzione> {
  return api('/api/v1/admin/manutenzione');
}

export function setAdminManutenzione(input: {
  attiva: boolean;
  messaggio?: string;
}): Promise<StatoManutenzione> {
  return api('/api/v1/admin/manutenzione', { method: 'PUT', body: input });
}

/* ------------------------------------------------------------------ backup -- */

export interface AdminBackup {
  id: string;
  sizeBytes: number;
  tabelle: Record<string, number>;
  origine: 'manuale' | 'automatico';
  createdById: string | null;
  createdAt: string;
}

export function listAdminBackups(): Promise<{ backups: AdminBackup[] }> {
  return api('/api/v1/admin/backups');
}

export function createAdminBackup(): Promise<AdminBackup> {
  return api('/api/v1/admin/backups', { method: 'POST' });
}

export function downloadAdminBackup(id: string): Promise<{ url: string }> {
  return api(`/api/v1/admin/backups/${id}/download`);
}

export function deleteAdminBackup(id: string): Promise<void> {
  return api(`/api/v1/admin/backups/${id}`, { method: 'DELETE' });
}
