import { describe, expect, it } from 'vitest';
import { Entitlements, parsePlanFeatures } from '../src/entitlements.js';

/** Un piano "Starter" completo: lo schema non ha default per quasi nulla, di proposito. */
const BASE = {
  dynamic_qr_limit: 3,
  static_qr_limit: null,
  scans_per_dynamic_qr: null,
  analytics_retention_days: 90,
  download_formats: ['png', 'svg'],
  folders: true,
  templates: true,
  bulk: false,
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
  team_seats: 1,
  storage_bytes: 1_000_000,
  file_upload_max_bytes: 100_000,
  bulk_batch_limit: 10,
  api_rate_limit_per_min: 60,
  api_requests_per_month: 500,
};
const features = parsePlanFeatures(BASE);

const ent = (usage: Record<string, number>) =>
  new Entitlements({ planCode: 'starter', planName: 'Starter', features, usage } as never);

describe('Entitlements', () => {
  it('can/limit/used/quota leggono piano e consumo', () => {
    const e = ent({ dynamic_qr_limit: 2 });
    expect(e.can('api')).toBe(true);
    expect(e.can('password_protection')).toBe(false);
    expect(e.limit('dynamic_qr_limit')).toBe(3);
    expect(e.used('dynamic_qr_limit')).toBe(2);
    expect(e.quota('dynamic_qr_limit')).toMatchObject({ used: 2, limit: 3 });
  });

  it('assertQuota lascia passare fino al limite e blocca oltre', () => {
    expect(() => ent({ dynamic_qr_limit: 2 }).assertQuota('dynamic_qr_limit')).not.toThrow();
    expect(() => ent({ dynamic_qr_limit: 3 }).assertQuota('dynamic_qr_limit')).toThrow();
    expect(() => ent({ dynamic_qr_limit: 1 }).assertQuota('dynamic_qr_limit', 3)).toThrow();
  });

  it('un limite null è illimitato', () => {
    const illimitato = new Entitlements({
      planCode: 'business',
      planName: 'Business',
      features: parsePlanFeatures({ ...BASE, api_requests_per_month: null }),
      usage: { api_requests_per_month: 1_000_000 },
    } as never);
    expect(illimitato.limit('api_requests_per_month')).toBeNull();
    expect(() => illimitato.assertQuota('api_requests_per_month')).not.toThrow();
  });

  it('formati di download: solo quelli del piano', () => {
    const e = ent({});
    expect(e.supportsFormat('svg')).toBe(true);
    expect(e.supportsFormat('pdf')).toBe(false);
    expect(() => e.assertFormat('pdf')).toThrow();
  });

  it('parsePlanFeatures aggiunge i default delle chiavi nuove (righe piano vecchie) e scarta l’inutile', () => {
    const f = parsePlanFeatures({ ...BASE, sconosciuto: 1 });
    expect(f.menu).toBe(false);
    expect(f.webhooks).toBe(false);
    expect(f.folder_limit).toBeNull();
    expect('sconosciuto' in f).toBe(false);
    expect(() => parsePlanFeatures({ api: true })).toThrow();
  });
});

describe('limite del numero di file', () => {
  it('senza la chiave nel piano non c’è limite di numero (conta solo lo spazio)', () => {
    expect(features.file_count_limit).toBeNull();
    expect(() => ent({ file_count_limit: 500 }).assertQuota('file_count_limit')).not.toThrow();
  });

  it('con un limite di 3 file il quarto caricamento viene rifiutato', () => {
    const free = new Entitlements({
      planCode: 'free',
      planName: 'Free',
      features: parsePlanFeatures({ ...BASE, file_count_limit: 3 }),
      usage: { file_count_limit: 3 },
    } as never);
    expect(() => free.assertQuota('file_count_limit')).toThrow(/3 file caricati del piano Free/);
    expect(free.toJSON().quotas.files).toMatchObject({ limit: 3, used: 3, exceeded: true });
  });
});
