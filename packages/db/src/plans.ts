/**
 * Definizione dei piani e delle loro feature.
 *
 * `features` è l'unico contratto letto dall'EntitlementService: nel codice
 * applicativo non deve MAI comparire un controllo del tipo `plan === 'pro'`.
 * `null` significa "illimitato".
 */
export interface PlanFeatures {
  dynamic_qr_limit: number | null;
  static_qr_limit: number | null;
  scans_per_dynamic_qr: number | null;
  analytics_retention_days: number;
  download_formats: string[];
  folders: boolean;
  /** Cartelle creabili; `null` = illimitate. Con `folders: false` è 0. */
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
  /** DenQr Form pubblicabili (non archiviati); `null` = illimitati. */
  denqr_form_limit: number | null;
  denqr_page_limit: number | null;
  team_seats: number | null;
  storage_bytes: number;
  file_upload_max_bytes: number;
  /** File caricati al massimo; `null` = nessun limite di numero, conta solo lo spazio. */
  file_count_limit: number | null;
  /** Giorni per cui un file caricato resta online; `null` = per sempre. */
  file_retention_days: number | null;
  /** Giorni per cui un QR dinamico resta attivo; `null` = per sempre. */
  dynamic_qr_retention_days: number | null;
  bulk_batch_limit: number;
  api_rate_limit_per_min: number;
  /** Richieste API al mese; `null` = illimitate. */
  api_requests_per_month: number | null;
  /** Webhook in uscita (eventi qr.created, qr.scanned, …). */
  webhooks: boolean;
  /** DenQr IdeaLab: laboratori attivi (non archiviati); `null` = illimitati. */
  idealab_limit: number | null;
  /** Idee ricevute al mese da tutti i laboratori dell'account; `null` = illimitate (con i limiti anti-abuso). */
  idealab_ideas_per_month: number | null;
  /** Categorie per laboratorio; `null` = illimitate. */
  idealab_categories_limit: number | null;
  /** Votazioni pubbliche in "Idee della community". */
  idealab_voting: boolean;
  /** Email ai partecipanti al mese (conferme, approvazioni, rifiuti); 0 = nessuna, `null` = illimitate. */
  idealab_emails_per_month: number | null;
  /** Esportazione delle idee in CSV. */
  idealab_csv_export: boolean;
  /** Pagina pubblica del laboratorio senza "Creato con DenQr". */
  idealab_hide_branding: boolean;
  /** DenQr Quiz: quiz attivi (non archiviati); `null` = illimitati. */
  quiz_limit: number | null;
  /** Domande per quiz; `null` = illimitate. */
  quiz_questions_limit: number | null;
  /** Partecipazioni completate al mese, per tutto l'account; `null` = illimitate. */
  quiz_attempts_per_month: number | null;
  /** Classifica pubblica e statistiche per domanda. */
  quiz_full_stats: boolean;
  /** Pagina del quiz senza "Creato con DenQr". */
  quiz_hide_branding: boolean;
  /** DenQr Lost: oggetti registrati (non archiviati); `null` = illimitati. */
  lost_limit: number | null;
  /** Email al proprietario per i messaggi ricevuti, al mese; `null` = illimitate. I messaggi arrivano comunque. */
  lost_emails_per_month: number | null;
  /** Pagina dell'oggetto senza "Creato con DenQr". */
  lost_hide_branding: boolean;
  /** DenQr Vote: votazioni in corso (attive o in pausa); `null` = illimitate. */
  vote_limit: number | null;
  /** Risposte possibili per votazione (tetto assoluto 15). */
  vote_options_limit: number | null;
  /** Voti ricevuti al mese, per tutto l'account; `null` = illimitati. */
  vote_votes_per_month: number | null;
  vote_fullscreen: boolean;
  vote_csv_export: boolean;
  vote_hide_branding: boolean;
}

export interface PlanSeed {
  code: string;
  name: string;
  description: string;
  priceMonthly: number; // centesimi
  priceYearly: number;
  sortOrder: number;
  isPublic: boolean;
  features: PlanFeatures;
}

const MB = 1024 * 1024;
const GB = 1024 * MB;

export const PLANS: PlanSeed[] = [
  {
    code: 'free',
    name: 'Free',
    description: 'Per iniziare: QR statici senza limiti e 3 dinamici da provare.',
    priceMonthly: 0,
    priceYearly: 0,
    sortOrder: 0,
    isPublic: true,
    features: {
      dynamic_qr_limit: 3,
      static_qr_limit: null,
      scans_per_dynamic_qr: 500,
      analytics_retention_days: 30,
      download_formats: ['png', 'svg'],
      folders: true,
      folder_limit: 2,
      templates: true,
      bulk: false,
      api: false,
      password_protection: false,
      expiration: false,
      smart_url: false,
      utm: false,
      geofencing: false,
      white_label: false,
      custom_domain: false,
      integrations: false,
      scan_alerts: false,
      sso_ready: false,
      menu: false,
      denqr_page: false,
      denqr_form: false,
      denqr_form_limit: 0,
      denqr_page_limit: 0,
      team_seats: 1,
      storage_bytes: 15 * MB,
      file_upload_max_bytes: 5 * MB,
      file_count_limit: 3,
      file_retention_days: 30,
      dynamic_qr_retention_days: 180,
      bulk_batch_limit: 0,
      api_rate_limit_per_min: 0,
      api_requests_per_month: 0,
      webhooks: false,
      idealab_limit: 1,
      idealab_ideas_per_month: 20,
      idealab_categories_limit: 3,
      idealab_voting: false,
      idealab_emails_per_month: 0,
      idealab_csv_export: false,
      idealab_hide_branding: false,
      quiz_limit: 1,
      quiz_questions_limit: 5,
      quiz_attempts_per_month: 30,
      quiz_full_stats: false,
      quiz_hide_branding: false,
      lost_limit: 1,
      lost_emails_per_month: 5,
      lost_hide_branding: false,
      vote_limit: 1,
      vote_options_limit: 4,
      vote_votes_per_month: 50,
      vote_fullscreen: false,
      vote_csv_export: false,
      vote_hide_branding: false,
    },
  },
  {
    code: 'starter',
    name: 'Starter',
    description: 'Per chi stampa davvero: 12 dinamici, scansioni illimitate, PDF e bulk.',
    priceMonthly: 599,
    priceYearly: 4990,
    sortOrder: 1,
    isPublic: true,
    features: {
      dynamic_qr_limit: 12,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 90,
      download_formats: ['png', 'svg', 'pdf'],
      folders: true,
      folder_limit: 10,
      templates: true,
      bulk: true,
      api: true,
      password_protection: false,
      expiration: true,
      smart_url: false,
      utm: false,
      geofencing: false,
      white_label: false,
      custom_domain: false,
      integrations: false,
      scan_alerts: false,
      sso_ready: false,
      menu: true,
      denqr_page: true,
      denqr_form: true,
      denqr_form_limit: 1,
      denqr_page_limit: 5,
      team_seats: 1,
      storage_bytes: 2 * GB,
      file_upload_max_bytes: 10 * MB,
      file_count_limit: null,
      file_retention_days: null,
      dynamic_qr_retention_days: null,
      bulk_batch_limit: 100,
      api_rate_limit_per_min: 60,
      api_requests_per_month: 500,
      webhooks: true,
      idealab_limit: 3,
      idealab_ideas_per_month: 200,
      idealab_categories_limit: 10,
      idealab_voting: true,
      idealab_emails_per_month: 100,
      idealab_csv_export: false,
      idealab_hide_branding: false,
      quiz_limit: 3,
      quiz_questions_limit: 20,
      quiz_attempts_per_month: 300,
      quiz_full_stats: true,
      quiz_hide_branding: false,
      lost_limit: 5,
      lost_emails_per_month: 50,
      lost_hide_branding: false,
      vote_limit: 5,
      vote_options_limit: 8,
      vote_votes_per_month: 500,
      vote_fullscreen: true,
      vote_csv_export: false,
      vote_hide_branding: false,
    },
  },
  {
    code: 'pro',
    name: 'Pro',
    description: 'Per attività e professionisti: 100 dinamici, password, geolocalizzazione, API.',
    priceMonthly: 999,
    priceYearly: 9990,
    sortOrder: 2,
    isPublic: true,
    features: {
      dynamic_qr_limit: 100,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 365,
      download_formats: ['png', 'svg', 'pdf', 'eps'],
      folders: true,
      folder_limit: null,
      templates: true,
      bulk: true,
      api: true,
      password_protection: true,
      expiration: true,
      smart_url: true,
      utm: true,
      geofencing: true,
      white_label: false,
      custom_domain: false,
      integrations: false,
      scan_alerts: true,
      sso_ready: false,
      menu: true,
      denqr_page: true,
      denqr_form: true,
      denqr_form_limit: 5,
      denqr_page_limit: 10,
      team_seats: 3,
      storage_bytes: 10 * GB,
      file_upload_max_bytes: 20 * MB,
      file_count_limit: null,
      file_retention_days: null,
      dynamic_qr_retention_days: null,
      bulk_batch_limit: 1000,
      api_rate_limit_per_min: 120,
      api_requests_per_month: 3000,
      webhooks: true,
      idealab_limit: 10,
      idealab_ideas_per_month: null,
      idealab_categories_limit: null,
      idealab_voting: true,
      idealab_emails_per_month: 1000,
      idealab_csv_export: true,
      idealab_hide_branding: true,
      quiz_limit: 10,
      quiz_questions_limit: 100,
      quiz_attempts_per_month: 3000,
      quiz_full_stats: true,
      quiz_hide_branding: true,
      lost_limit: 25,
      lost_emails_per_month: 300,
      lost_hide_branding: true,
      vote_limit: 20,
      vote_options_limit: 15,
      vote_votes_per_month: 5000,
      vote_fullscreen: true,
      vote_csv_export: true,
      vote_hide_branding: true,
    },
  },
  {
    code: 'business',
    name: 'Business',
    description: 'Per team e aziende: dominio personalizzato e integrazioni.',
    priceMonthly: 4900,
    priceYearly: 49000,
    sortOrder: 3,
    isPublic: false,
    features: {
      dynamic_qr_limit: 750,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 730,
      download_formats: ['png', 'svg', 'pdf', 'eps'],
      folders: true,
      folder_limit: null,
      templates: true,
      bulk: true,
      api: true,
      password_protection: true,
      expiration: true,
      smart_url: true,
      utm: true,
      geofencing: true,
      white_label: true,
      custom_domain: true,
      integrations: true,
      scan_alerts: true,
      sso_ready: false,
      menu: true,
      denqr_page: true,
      denqr_form: true,
      denqr_form_limit: null,
      denqr_page_limit: null,
      team_seats: 10,
      storage_bytes: 50 * GB,
      file_upload_max_bytes: 60 * MB,
      file_count_limit: null,
      file_retention_days: null,
      dynamic_qr_retention_days: null,
      bulk_batch_limit: 3000,
      api_rate_limit_per_min: 600,
      api_requests_per_month: null,
      webhooks: true,
      idealab_limit: null,
      idealab_ideas_per_month: null,
      idealab_categories_limit: null,
      idealab_voting: true,
      idealab_emails_per_month: 5000,
      idealab_csv_export: true,
      idealab_hide_branding: true,
      quiz_limit: null,
      quiz_questions_limit: null,
      quiz_attempts_per_month: null,
      quiz_full_stats: true,
      quiz_hide_branding: true,
      lost_limit: null,
      lost_emails_per_month: null,
      lost_hide_branding: true,
      vote_limit: null,
      vote_options_limit: 15,
      vote_votes_per_month: null,
      vote_fullscreen: true,
      vote_csv_export: true,
      vote_hide_branding: true,
    },
  },
  {
    code: 'enterprise',
    name: 'Enterprise',
    description: 'Limiti su misura, SSO e SLA dedicato.',
    priceMonthly: 0,
    priceYearly: 0,
    sortOrder: 4,
    isPublic: false,
    features: {
      dynamic_qr_limit: null,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 1825,
      download_formats: ['png', 'svg', 'pdf', 'eps'],
      folders: true,
      folder_limit: null,
      templates: true,
      bulk: true,
      api: true,
      password_protection: true,
      expiration: true,
      smart_url: true,
      utm: true,
      geofencing: true,
      white_label: true,
      custom_domain: true,
      integrations: true,
      scan_alerts: true,
      sso_ready: true,
      menu: true,
      denqr_page: true,
      denqr_form: true,
      denqr_form_limit: null,
      denqr_page_limit: null,
      team_seats: null,
      storage_bytes: 500 * GB,
      file_upload_max_bytes: 60 * MB,
      file_count_limit: null,
      file_retention_days: null,
      dynamic_qr_retention_days: null,
      bulk_batch_limit: 10000,
      api_rate_limit_per_min: 3000,
      api_requests_per_month: null,
      webhooks: true,
      idealab_limit: null,
      idealab_ideas_per_month: null,
      idealab_categories_limit: null,
      idealab_voting: true,
      idealab_emails_per_month: null,
      idealab_csv_export: true,
      idealab_hide_branding: true,
      quiz_limit: null,
      quiz_questions_limit: null,
      quiz_attempts_per_month: null,
      quiz_full_stats: true,
      quiz_hide_branding: true,
      lost_limit: null,
      lost_emails_per_month: null,
      lost_hide_branding: true,
      vote_limit: null,
      vote_options_limit: 15,
      vote_votes_per_month: null,
      vote_fullscreen: true,
      vote_csv_export: true,
      vote_hide_branding: true,
    },
  },
];

export const DEFAULT_PLAN_CODE = 'free';
