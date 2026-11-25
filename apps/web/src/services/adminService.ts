import { api } from '@/lib/api';
import type { StaffRole } from '@/lib/staff';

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
  scansioni: { totali: number; ultimi7: number; ultimi30: number; oggi: number };
  spazioBytes: number;
  business: { nuoviAbbonamenti30: number; entrate30: number; entrateMese: number; mrr: number };
  errori: { stripe24: number; loginFalliti24: number; ticketAperti: number; totale: number };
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
  piano: {
    code: string;
    name: string;
    status: string;
    currentPeriodEnd: string | null;
    /** Fine del piano in regalo; `null` se non è un regalo. */
    regaloFino: string | null;
    /** Nome di chi dello staff l'ha regalato. */
    regaloDa: string | null;
  } | null;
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

/** Regala un piano per `giorni` giorni: attivo subito, email al proprietario. */
export function giftAdminOrgPlan(
  id: string,
  planCode: string,
  giorni: number,
): Promise<{ email: string; emailInviata: boolean; piano: { name: string; giftEndsAt: string } }> {
  return api(`/api/v1/admin/organizations/${id}/gift`, {
    method: 'POST',
    body: { planCode, giorni },
  });
}

/** Toglie il regalo in corso: l'organizzazione torna subito al Free. */
export function revokeAdminOrgGift(id: string): Promise<unknown> {
  return api(`/api/v1/admin/organizations/${id}/gift`, { method: 'DELETE' });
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

export interface AdminScansSummary {
  totale: number;
  paesi: { nome: string; totale: number }[];
  dispositivi: { nome: string; totale: number }[];
  browser: { nome: string; totale: number }[];
  os: { nome: string; totale: number }[];
  qrTop: { totale: number; qr: { id: string; name: string; shortCode: string | null; organization: { id: string; name: string } } | null }[];
}

export function getAdminScansSummary(): Promise<AdminScansSummary> {
  return api('/api/v1/admin/scans/riepilogo');
}

export interface AdminAuditRow {
  id: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  ip: string | null;
  /** Dettagli liberi dell'azione (es. email dell'utente eliminato). */
  metadata: Record<string, unknown> | null;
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


/* ------------------------------------------------------------ abbonamenti -- */

export interface AdminSubscriptionRow {
  id: string;
  org: { id: string; name: string };
  proprietario: { id: string; email: string; name: string };
  piano: { code: string; name: string; priceMonthly: number; priceYearly: number };
  status: string;
  interval: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  fattureInsolute: number;
  mrr: number;
  updatedAt: string;
}

export interface AdminSubscriptionCounters {
  perPiano: { code: string; name: string; attivi: number }[];
  trial: number;
  scaduti: number;
  rinnovo: number;
  annullati: number;
  falliti: number;
  nuovi30: number;
  cancellati30: number;
}

export function listAdminSubscriptions(q: {
  page?: number;
  perPage?: number;
  stato?: string;
  piano?: string;
  search?: string;
}): Promise<Pagina<AdminSubscriptionRow> & { contatori: AdminSubscriptionCounters }> {
  return api('/api/v1/admin/subscriptions', { query: q });
}

/* -------------------------------------------------------------- pagamenti -- */

export interface AdminInvoiceRow {
  id: string;
  numero: string;
  stripeInvoiceId: string | null;
  org: { id: string; name: string };
  cliente: { email: string; name: string };
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: string;
  hostedInvoiceUrl: string | null;
  pdfUrl: string | null;
  issuedAt: string;
}

export interface AdminPaymentsSummary {
  riuscite: number;
  fallite: number;
  totaleIncassato: number;
  incassato30: number;
  mrr: number;
  arr: number;
  ltv: number;
  clientiPaganti: number;
  serieMensile: { mese: string; importo: number }[];
  rimborsi: { totale: number; importo: number; ultimi: { id: string; importo: number; stato: string; data: string }[] };
  stripeConfigurato: boolean;
}

export interface AdminStripeEvent {
  id: string;
  type: string;
  esito: 'ok' | 'errore';
  errore: string | null;
  createdAt: string;
}

export function listAdminInvoices(q: {
  page?: number;
  perPage?: number;
  stato?: string;
  search?: string;
}): Promise<Pagina<AdminInvoiceRow>> {
  return api('/api/v1/admin/payments', { query: q });
}

export function getAdminPaymentsSummary(): Promise<AdminPaymentsSummary> {
  return api('/api/v1/admin/payments/riepilogo');
}

export function listAdminStripeEvents(esito = 'tutti'): Promise<{ eventi: AdminStripeEvent[]; errori24h: number }> {
  return api('/api/v1/admin/payments/stripe-events', { query: { esito } });
}

/* ------------------------------------------------------------------ piani -- */

export interface PlanFeatures {
  dynamic_qr_limit: number | null;
  static_qr_limit: number | null;
  scans_per_dynamic_qr: number | null;
  analytics_retention_days: number;
  download_formats: string[];
  folders: boolean;
  folder_limit: number | null;
  templates: boolean;
  bulk: boolean;
  api: boolean;
  password_protection: boolean;
  expiration: boolean;
  smart_url: boolean;
  utm: boolean;
  geofencing: boolean;
  white_label: boolean;
  custom_domain: boolean;
  integrations: boolean;
  scan_alerts: boolean;
  sso_ready: boolean;
  menu: boolean;
  denqr_page: boolean;
  denqr_form: boolean;
  denqr_form_limit: number | null;
  denqr_page_limit: number | null;
  team_seats: number | null;
  storage_bytes: number;
  file_upload_max_bytes: number;
  file_count_limit?: number | null;
  file_retention_days?: number | null;
  dynamic_qr_retention_days?: number | null;
  bulk_batch_limit: number;
  api_rate_limit_per_min: number;
  idealab_limit?: number | null;
  idealab_ideas_per_month?: number | null;
  idealab_categories_limit?: number | null;
  idealab_voting?: boolean;
  idealab_emails_per_month?: number | null;
  idealab_csv_export?: boolean;
  idealab_hide_branding?: boolean;
  quiz_limit?: number | null;
  quiz_questions_limit?: number | null;
  quiz_attempts_per_month?: number | null;
  quiz_full_stats?: boolean;
  quiz_hide_branding?: boolean;
  lost_limit?: number | null;
  lost_emails_per_month?: number | null;
  lost_hide_branding?: boolean;
  vote_limit?: number | null;
  vote_options_limit?: number | null;
  vote_votes_per_month?: number | null;
  vote_fullscreen?: boolean;
  vote_csv_export?: boolean;
  vote_hide_branding?: boolean;
}

export interface AdminPlanFull {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  stripeProductId: string | null;
  stripePriceMonthlyId: string | null;
  stripePriceYearlyId: string | null;
  features: PlanFeatures;
  sortOrder: number;
  isPublic: boolean;
  clientiAttivi: number;
  updatedAt: string;
}

export function listAdminPlansFull(): Promise<{ piani: AdminPlanFull[]; stripeConfigurato: boolean }> {
  return api('/api/v1/admin/piani');
}

export function updateAdminPlan(
  code: string,
  patch: Partial<Pick<AdminPlanFull, 'name' | 'description' | 'priceMonthly' | 'priceYearly' | 'isPublic'>> & {
    features?: Partial<PlanFeatures>;
  },
): Promise<AdminPlanFull> {
  return api(`/api/v1/admin/piani/${code}`, { method: 'PATCH', body: patch });
}

/* --------------------------------------------------------------- supporto -- */

export type TicketStato = 'aperto' | 'in_lavorazione' | 'in_attesa_cliente' | 'risolto';
export type TicketPriorita = 'urgente' | 'alta' | 'normale' | 'bassa';
export type TicketCategoria = 'generale' | 'qr' | 'pagamento' | 'account';

export interface AdminTicketRow {
  id: string;
  numero: number;
  oggetto: string;
  email: string;
  nome: string;
  categoria: TicketCategoria;
  priorita: TicketPriorita;
  stato: TicketStato;
  origine: 'contatti' | 'dashboard';
  org: { id: string; name: string } | null;
  assegnato: { id: string; name: string; email: string } | null;
  messaggi: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTicketCounters {
  aperti: number;
  perStato: Record<string, number>;
  perPriorita: Record<string, number>;
  nonAssegnati: number;
}

export interface AdminStaffLite {
  id: string;
  name: string;
  email: string;
  staffRole: StaffRole | null;
}

export interface AdminTicketMessage {
  id: string;
  autoreId: string | null;
  autore: { id: string; name: string } | null;
  daStaff: boolean;
  interno: boolean;
  testo: string;
  createdAt: string;
}

export interface AdminTicketDetail extends Omit<AdminTicketRow, 'messaggi' | 'org'> {
  organization: { id: string; name: string } | null;
  utente: { id: string; name: string; email: string } | null;
  risoltoAt: string | null;
  messaggi: AdminTicketMessage[];
}

export function listAdminTickets(q: {
  page?: number;
  perPage?: number;
  stato?: string;
  priorita?: string;
  assegnatoA?: string;
  search?: string;
}): Promise<Pagina<AdminTicketRow> & { contatori: AdminTicketCounters; staff: AdminStaffLite[] }> {
  return api('/api/v1/admin/tickets', { query: q });
}

export function getAdminTicket(id: string): Promise<AdminTicketDetail> {
  return api(`/api/v1/admin/tickets/${id}`);
}

export function replyAdminTicket(id: string, testo: string, interno = false): Promise<AdminTicketMessage> {
  return api(`/api/v1/admin/tickets/${id}/messages`, { method: 'POST', body: { testo, interno } });
}

export function updateAdminTicket(
  id: string,
  patch: { stato?: TicketStato; priorita?: TicketPriorita; categoria?: TicketCategoria; assegnatoA?: string | null },
): Promise<AdminTicketRow> {
  return api(`/api/v1/admin/tickets/${id}`, { method: 'PATCH', body: patch });
}

/* ----------------------------------------------------------- monitoraggio -- */

export interface AdminAlert {
  id: string;
  livello: 'rosso' | 'giallo' | 'verde';
  titolo: string;
  dettaglio: string;
  link?: string;
}

export interface AdminMonitoring {
  controllatoIl: string;
  servizi: {
    api: { ok: boolean; ms: number };
    db: { ok: boolean; ms: number; errore?: string };
    redirect: { ok: boolean; ms: number; errore?: string };
    storage: { driver: string; usatoBytes: number; sogliaBytes: number };
    stripe: { configurato: boolean; errori24h: number; ultimoEvento: string | null };
    backup: { ultimo: string | null; etaOre: number | null };
    scansioni: { ultimaOra: number; mediaOraria: number };
    login: { falliti1h: number };
  };
  qr: {
    controllatoIl: string;
    totali: number;
    errori: { qrId: string; nome: string; shortCode: string | null; url: string; stato: number | string; orgId: string }[];
  } | null;
  alert: AdminAlert[];
}

export function getAdminMonitoring(): Promise<AdminMonitoring> {
  return api('/api/v1/admin/monitoring');
}

export function runAdminQrCheck(): Promise<AdminMonitoring> {
  return api('/api/v1/admin/monitoring/controlla-qr', { method: 'POST' });
}

/* ------------------------------------------------------------------ staff -- */

export interface AdminStaffRow {
  id: string;
  email: string;
  name: string;
  staffRole: StaffRole | null;
  lastLoginAt: string | null;
  suspendedAt: string | null;
  sessioniAttive: number;
  totpAttivo: boolean;
  createdAt: string;
}

export function listAdminStaff(): Promise<{ staff: AdminStaffRow[] }> {
  return api('/api/v1/admin/staff');
}

export function searchAdminStaffCandidates(q: string): Promise<{ utenti: { id: string; email: string; name: string }[] }> {
  return api('/api/v1/admin/staff/cerca', { query: { q } });
}

export function setAdminStaffRole(userId: string, ruolo: StaffRole | null): Promise<unknown> {
  return api(`/api/v1/admin/staff/${userId}`, { method: 'PATCH', body: { ruolo } });
}

export interface AdminStaffSession {
  id: string;
  utente: { id: string; email: string; name: string; staffRole: StaffRole | null };
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
}

export function listAdminStaffSessions(): Promise<{ sessioni: AdminStaffSession[] }> {
  return api('/api/v1/admin/staff/sessions');
}

export function revokeAdminStaffSession(id: string): Promise<void> {
  return api(`/api/v1/admin/staff/sessions/${id}`, { method: 'DELETE' });
}

export interface AdminLoginAttempt {
  id: string;
  email: string;
  ip: string;
  userAgent: string | null;
  riuscito: boolean;
  motivo: string | null;
  createdAt: string;
}

export function listAdminLoginAttempts(): Promise<{ tentativi: AdminLoginAttempt[]; sospetti: { ip: string; falliti1h: number }[] }> {
  return api('/api/v1/admin/staff/login-attempts');
}

/* ----------------------------------------------------------- impostazioni -- */

export interface AdminSettings {
  generali: { nomePiattaforma: string; emailSupporto: string; urlSito: string };
  limiti: { storageSogliaGb: number; uploadMaxMb: number; registrazioniAperte: boolean };
  notifiche: { attive: boolean; email: string; ticketNuovo: boolean };
  pianoGratuito: { attivo: boolean; giorniScadenza: number; giorniAvviso: number };
  campagnaCoupon: { attiva: boolean; codice: string; cadenzaGiorni: number; minGiorniDaIscrizione: number };
}

/* ------------------------------------------------------------- coupon -- */

export interface AdminCoupon {
  id: string;
  codice: string;
  attivo: boolean;
  sconto: string;
  durata: 'once' | 'repeating' | 'forever';
  mesi: number | null;
  utilizzi: number;
  maxUtilizzi: number | null;
  scadenza: string | null;
  createdAt: string;
}

export interface NuovoCoupon {
  codice: string;
  tipo: 'percent' | 'amount';
  valore: number;
  durata: 'once' | 'repeating' | 'forever';
  mesi?: number;
  maxUtilizzi?: number;
  scadenza?: string;
}

export function listAdminCoupons(): Promise<{ coupon: AdminCoupon[]; stripeConfigurato: boolean }> {
  return api('/api/v1/admin/coupon');
}

export function createAdminCoupon(input: NuovoCoupon): Promise<AdminCoupon> {
  return api('/api/v1/admin/coupon', { method: 'POST', body: input });
}

export function setAdminCouponActive(id: string, attivo: boolean): Promise<AdminCoupon> {
  return api(`/api/v1/admin/coupon/${id}`, { method: 'PATCH', body: { attivo } });
}

export interface CouponDestinatario {
  id: string;
  email: string;
  nome: string;
  organizzazione: string;
  verificato: boolean;
  piano: string;
  ultimoInvio: string | null;
  createdAt: string;
}

export function listCouponRecipients(q: { piano?: string; q?: string } = {}): Promise<{ destinatari: CouponDestinatario[] }> {
  return api('/api/v1/admin/coupon/destinatari', { query: { ...q } });
}

export function sendAdminCoupon(id: string, orgIds: string[]): Promise<{ inviate: number; saltate: string[] }> {
  return api(`/api/v1/admin/coupon/${id}/invia`, { method: 'POST', body: { orgIds } });
}

export interface AdminIntegrations {
  stripe: { configurato: boolean; modalita: 'live' | 'test' | null; webhook: boolean; chiavePubblica: boolean; ultimoEvento: string | null };
  email: { driver: string; mittente: string; resend: boolean };
  storage: { driver: string; bucket: string | null };
  google: boolean;
  domini: { sito: string; api: string; redirect: string };
  backup: { ultimo: string | null };
}

export function getAdminSettings(): Promise<{ impostazioni: AdminSettings; integrazioni: AdminIntegrations }> {
  return api('/api/v1/admin/settings');
}

export function saveAdminSettings(patch: Partial<{ [K in keyof AdminSettings]: Partial<AdminSettings[K]> }>): Promise<{ impostazioni: AdminSettings }> {
  return api('/api/v1/admin/settings', { method: 'PUT', body: patch });
}

/* --------------------------------------------------------------- notifiche -- */

export interface AdminNotifiche {
  ora: string;
  utenti: {
    nuovi: number;
    ultimi: { id: string; name: string; email: string; createdAt: string }[];
  } | null;
  ticket: {
    nuovi: number;
    ultimi: { id: string; numero: number; oggetto: string; nome: string; priorita: TicketPriorita; createdAt: string }[];
  } | null;
  abbonamenti: {
    nuovi: number;
    ultimi: {
      id: string;
      piano: string;
      importo: string;
      annuale: boolean;
      org: string;
      email: string;
      ownerId: string;
      createdAt: string;
    }[];
  } | null;
}

export function getAdminNotifiche(q: {
  utentiDal: string;
  ticketDal: string;
  abbonamentiDal: string;
}): Promise<AdminNotifiche> {
  return api('/api/v1/admin/notifiche', { query: q });
}
