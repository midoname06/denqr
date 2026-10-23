import { z } from 'zod';
import { AppError, ErrorCode } from './errors.js';

/**
 * Servizio centrale dei permessi di piano.
 *
 * Regola del progetto: nel codice applicativo non deve mai comparire un
 * controllo tipo `if (plan.code === 'pro')`. Si passa sempre da qui, e la
 * fonte è `plans.features` (JSONB) — così cambiare un limite è una modifica
 * di dato, non di codice.
 */

export const planFeaturesSchema = z.object({
  dynamic_qr_limit: z.number().int().nullable(),
  static_qr_limit: z.number().int().nullable(),
  scans_per_dynamic_qr: z.number().int().nullable(),
  analytics_retention_days: z.number().int(),
  download_formats: z.array(z.string()),
  folders: z.boolean(),
  // `.default(null)`: le righe piano già salvate non hanno la chiave.
  folder_limit: z.number().int().nullable().default(null),
  templates: z.boolean(),
  bulk: z.boolean(),
  api: z.boolean(),
  password_protection: z.boolean(),
  expiration: z.boolean(),
  smart_url: z.boolean(),
  utm: z.boolean(),
  geofencing: z.boolean(),
  white_label: z.boolean(),
  custom_domain: z.boolean(),
  integrations: z.boolean(),
  scan_alerts: z.boolean(),
  sso_ready: z.boolean(),
  /** Menu digitale (QR dinamico con pagina menu): solo piani a pagamento. */
  menu: z.boolean().default(false),
  /** DenQr Page (pagina personale collegata al QR): solo piani a pagamento. */
  denqr_page: z.boolean().default(false),
  denqr_form: z.boolean().default(false),
  /** Quanti DenQr Form (non archiviati) si possono avere; `null` = illimitati. Senza la chiave: 0, per prudenza. */
  denqr_form_limit: z.number().int().nullable().default(0),
  /** Quante DenQr Page non archiviate si possono avere (null = illimitate). */
  denqr_page_limit: z.number().int().nullable().default(0),
  team_seats: z.number().int().nullable(),
  storage_bytes: z.number().int(),
  file_upload_max_bytes: z.number().int(),
  /** Quanti file caricati può avere l'organizzazione; `null` = nessun limite di numero, vale solo lo spazio (`storage_bytes`). */
  file_count_limit: z.number().int().nullable().default(null),
  /** Giorni di conservazione dei file caricati; `null` = per sempre (piani a pagamento). */
  file_retention_days: z.number().int().nullable().default(null),
  /** Giorni per cui un QR dinamico resta attivo, poi diventa "scaduto" finché non si passa a un piano senza limite; `null` = per sempre. */
  dynamic_qr_retention_days: z.number().int().nullable().default(null),
  bulk_batch_limit: z.number().int(),
  api_rate_limit_per_min: z.number().int(),
  /** Richieste API al mese; `null` = illimitate. Le righe vecchie non l'hanno. */
  api_requests_per_month: z.number().int().nullable().default(0),
  webhooks: z.boolean().default(false),
});

export type PlanFeatures = z.infer<typeof planFeaturesSchema>;

export type BooleanFeature = {
  [K in keyof PlanFeatures]: PlanFeatures[K] extends boolean ? K : never;
}[keyof PlanFeatures];

export type LimitFeature = {
  [K in keyof PlanFeatures]: PlanFeatures[K] extends number | null ? K : never;
}[keyof PlanFeatures];

/** Etichette in italiano usate nei messaggi d'errore e nell'upgrade modal. */
const FEATURE_LABELS: Partial<Record<keyof PlanFeatures, string>> = {
  dynamic_qr_limit: 'QR Code dinamici',
  scans_per_dynamic_qr: 'scansioni per QR Code',
  folders: 'le cartelle',
  folder_limit: 'cartelle',
  denqr_form_limit: 'moduli DenQr Form',
  denqr_page_limit: 'pagine DenQr Page',
  templates: 'i template',
  bulk: 'la generazione massiva',
  api: "l'API",
  api_requests_per_month: 'richieste API al mese',
  webhooks: 'i webhook',
  password_protection: 'la protezione con password',
  expiration: 'la scadenza programmata',
  smart_url: 'gli Smart URL',
  utm: 'i parametri UTM',
  geofencing: 'il geofencing',
  white_label: 'il white label',
  custom_domain: 'il dominio personalizzato',
  integrations: 'le integrazioni',
  scan_alerts: 'gli avvisi di scansione',
  menu: 'il menu digitale',
  denqr_page: 'DenQr Page',
  denqr_form: 'DenQr Form',
  team_seats: 'i membri del team',
  storage_bytes: 'lo spazio di archiviazione',
  file_count_limit: 'file caricati',
};

export interface QuotaState {
  feature: LimitFeature;
  limit: number | null;
  used: number;
  remaining: number | null;
  exceeded: boolean;
}

export interface EntitlementSnapshot {
  planCode: string;
  planName: string;
  features: PlanFeatures;
  usage: Partial<Record<LimitFeature, number>>;
}

export class Entitlements {
  constructor(private readonly snapshot: EntitlementSnapshot) {}

  static from(snapshot: EntitlementSnapshot): Entitlements {
    return new Entitlements(snapshot);
  }

  get planCode(): string {
    return this.snapshot.planCode;
  }

  get features(): PlanFeatures {
    return this.snapshot.features;
  }

  /** Flag booleano di piano. */
  can(feature: BooleanFeature): boolean {
    return this.snapshot.features[feature] === true;
  }

  /** Limite numerico; `null` = illimitato. */
  limit(feature: LimitFeature): number | null {
    return this.snapshot.features[feature];
  }

  used(feature: LimitFeature): number {
    return this.snapshot.usage[feature] ?? 0;
  }

  quota(feature: LimitFeature): QuotaState {
    const limit = this.limit(feature);
    const used = this.used(feature);
    return {
      feature,
      limit,
      used,
      remaining: limit === null ? null : Math.max(0, limit - used),
      exceeded: limit !== null && used >= limit,
    };
  }

  supportsFormat(format: string): boolean {
    return this.snapshot.features.download_formats.includes(format);
  }

  /** Lancia se la funzione non è inclusa nel piano. */
  assertFeature(feature: BooleanFeature): void {
    if (this.can(feature)) return;
    throw new AppError(
      ErrorCode.FEATURE_NOT_AVAILABLE,
      `Il tuo piano non include ${FEATURE_LABELS[feature] ?? feature}.`,
      { details: { feature, planCode: this.snapshot.planCode } },
    );
  }

  /** Lancia se la quota è esaurita. `extra` = unità che si stanno per usare. */
  assertQuota(feature: LimitFeature, extra = 1): void {
    const limit = this.limit(feature);
    if (limit === null) return;
    const used = this.used(feature);
    if (used + extra <= limit) return;

    throw new AppError(
      ErrorCode.QUOTA_EXCEEDED,
      `Hai raggiunto il limite di ${limit} ${FEATURE_LABELS[feature] ?? feature} del piano ${this.snapshot.planName}.`,
      { details: { feature, limit, used, planCode: this.snapshot.planCode } },
    );
  }

  assertFormat(format: string): void {
    if (this.supportsFormat(format)) return;
    throw new AppError(
      ErrorCode.FEATURE_NOT_AVAILABLE,
      `Il formato ${format.toUpperCase()} non è incluso nel piano ${this.snapshot.planName}.`,
      { details: { format, planCode: this.snapshot.planCode } },
    );
  }

  /** Riepilogo per la UI: quote e flag in un colpo solo. */
  toJSON() {
    return {
      planCode: this.snapshot.planCode,
      planName: this.snapshot.planName,
      features: this.snapshot.features,
      quotas: {
        dynamic_qr: this.quota('dynamic_qr_limit'),
        denqr_form: this.quota('denqr_form_limit'),
        denqr_page: this.quota('denqr_page_limit'),
        storage: this.quota('storage_bytes'),
        files: this.quota('file_count_limit'),
        team: this.quota('team_seats'),
        api: this.quota('api_requests_per_month'),
      },
    };
  }
}

/** Normalizza il JSONB del piano, colmando le chiavi mancanti. */
export function parsePlanFeatures(raw: unknown): PlanFeatures {
  return planFeaturesSchema.parse(raw);
}
