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
  team_seats: number | null;
  storage_bytes: number;
  file_upload_max_bytes: number;
  bulk_batch_limit: number;
  api_rate_limit_per_min: number;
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
    description: 'Per iniziare a creare QR Code statici senza limiti di tempo.',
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
      folders: false,
      templates: false,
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
      team_seats: 1,
      storage_bytes: 0,
      file_upload_max_bytes: 0,
      bulk_batch_limit: 0,
      api_rate_limit_per_min: 0,
    },
  },
  {
    code: 'starter',
    name: 'Starter',
    description: 'Per chi inizia a tracciare le scansioni sul serio.',
    priceMonthly: 900,
    priceYearly: 9000,
    sortOrder: 1,
    isPublic: true,
    features: {
      dynamic_qr_limit: 20,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 90,
      download_formats: ['png', 'svg', 'pdf'],
      folders: true,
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
      team_seats: 1,
      storage_bytes: 200 * MB,
      file_upload_max_bytes: 5 * MB,
      bulk_batch_limit: 0,
      api_rate_limit_per_min: 0,
    },
  },
  {
    code: 'pro',
    name: 'Pro',
    description: 'Per professionisti: bulk, API, protezione e scadenze.',
    priceMonthly: 1900,
    priceYearly: 19000,
    sortOrder: 2,
    isPublic: true,
    features: {
      dynamic_qr_limit: 150,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 365,
      download_formats: ['png', 'svg', 'pdf', 'eps'],
      folders: true,
      templates: true,
      bulk: true,
      api: true,
      password_protection: true,
      expiration: true,
      smart_url: true,
      utm: true,
      geofencing: false,
      white_label: false,
      custom_domain: false,
      integrations: false,
      scan_alerts: true,
      sso_ready: false,
      team_seats: 3,
      storage_bytes: 5 * GB,
      file_upload_max_bytes: 10 * MB,
      bulk_batch_limit: 3000,
      api_rate_limit_per_min: 120,
    },
  },
  {
    code: 'business',
    name: 'Business',
    description: 'Per team e aziende: dominio personalizzato e integrazioni.',
    priceMonthly: 4900,
    priceYearly: 49000,
    sortOrder: 3,
    isPublic: true,
    features: {
      dynamic_qr_limit: 750,
      static_qr_limit: null,
      scans_per_dynamic_qr: null,
      analytics_retention_days: 730,
      download_formats: ['png', 'svg', 'pdf', 'eps'],
      folders: true,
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
      team_seats: 10,
      storage_bytes: 50 * GB,
      file_upload_max_bytes: 20 * MB,
      bulk_batch_limit: 3000,
      api_rate_limit_per_min: 600,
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
      team_seats: null,
      storage_bytes: 500 * GB,
      file_upload_max_bytes: 60 * MB,
      bulk_batch_limit: 10000,
      api_rate_limit_per_min: 3000,
    },
  },
];

export const DEFAULT_PLAN_CODE = 'free';
