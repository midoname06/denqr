import { describe, expect, it } from 'vitest';
import { Entitlements, idealabDocument, idealabEntroIlPiano, idealabFuoriPiano, limitiIdeaLab, parsePlanFeatures } from '../src/index.js';

/* Le funzioni di base di un piano, come in packages/db/src/plans.ts (Free). */
const base = {
  dynamic_qr_limit: 3,
  static_qr_limit: null,
  scans_per_dynamic_qr: 500,
  analytics_retention_days: 30,
  download_formats: ['png'],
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
  storage_bytes: 1,
  file_upload_max_bytes: 1,
  bulk_batch_limit: 0,
  api_rate_limit_per_min: 0,
};
const free = parsePlanFeatures({ ...base, idealab_limit: 1, idealab_ideas_per_month: 20, idealab_categories_limit: 3, idealab_voting: false, idealab_emails_per_month: 0, idealab_csv_export: false, idealab_hide_branding: false });
const pro = parsePlanFeatures({ ...base, idealab_limit: 10, idealab_ideas_per_month: null, idealab_categories_limit: null, idealab_voting: true, idealab_emails_per_month: 1000, idealab_csv_export: true, idealab_hide_branding: true });
const lab = { title: 'Idee', voting: true, categoriesEnabled: true, categories: ['A', 'B', 'C', 'D', 'E'], hideBranding: true };

describe('DenQr IdeaLab e piani', () => {
  it('un piano salvato senza le chiavi IdeaLab prende i limiti del Free', () => {
    expect(limitiIdeaLab(parsePlanFeatures(base))).toEqual({ spazi: 1, ideeMese: 20, categorie: 3, voti: false, emailMese: 0, csv: false, senzaMarchio: false });
  });

  it('gli spazi si contano come le altre quote: 1 sul Free', () => {
    const e = (usati: number) => Entitlements.from({ planCode: 'free', planName: 'Free', features: free, usage: { idealab_limit: usati } });
    expect(() => e(0).assertQuota('idealab_limit')).not.toThrow();
    expect(() => e(1).assertQuota('idealab_limit')).toThrow(/limite di 1 spazi IdeaLab attivi del piano Free/);
    expect(e(1).toJSON().quotas.idealab).toMatchObject({ used: 1, limit: 1, exceeded: true });
  });

  it('sulla pagina pubblica vale solo ciò che il piano consente (le impostazioni salvate restano)', () => {
    const sulFree = idealabEntroIlPiano(lab, limitiIdeaLab(free));
    expect(sulFree).toMatchObject({ voting: false, categories: ['A', 'B', 'C'], hideBranding: false });
    expect(lab.categories).toHaveLength(5);
    expect(idealabEntroIlPiano(lab, limitiIdeaLab(pro))).toMatchObject({ voting: true, categories: ['A', 'B', 'C', 'D', 'E'], hideBranding: true });
  });

  it('salvataggio: voti, troppe categorie o pagina senza marchio fuori piano vengono rifiutati', () => {
    expect(idealabFuoriPiano(lab, limitiIdeaLab(free))).toEqual({ motivo: 'voti' });
    expect(idealabFuoriPiano({ ...lab, voting: false }, limitiIdeaLab(free))).toEqual({ motivo: 'categorie', limite: 3 });
    expect(idealabFuoriPiano({ ...lab, voting: false, categories: ['A'] }, limitiIdeaLab(free))).toEqual({ motivo: 'marchio' });
    /* Categorie spente: quelle salvate non contano. */
    expect(idealabFuoriPiano({ ...lab, voting: false, hideBranding: false, categoriesEnabled: false }, limitiIdeaLab(free))).toBeNull();
    expect(idealabFuoriPiano(lab, limitiIdeaLab(pro))).toBeNull();
  });

  it('pagina senza "Creato con DenQr" solo se lo chiede il laboratorio', () => {
    expect(idealabDocument({ title: 'Idee' }, { actionUrl: '#', firmaHref: 'https://denqr.com' })).toContain('utm_source=badge');
    expect(idealabDocument({ title: 'Idee', hideBranding: true }, { actionUrl: '#', firmaHref: 'https://denqr.com' })).not.toContain('utm_source=badge');
  });
});
