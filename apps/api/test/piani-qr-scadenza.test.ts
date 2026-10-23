import { describe, expect, it } from 'vitest';
import { planFeaturesSchema } from '@qrv/core';
import { PLANS } from '../../../packages/db/src/plans.js';

const piano = (code: string) => PLANS.find((p) => p.code === code)!.features;

/* Regola decisa il 24 ott 2026: sul Free i QR dinamici restano attivi 6 mesi,
   sui piani a pagamento per sempre. */
describe('durata dei QR dinamici per piano', () => {
  it('Free: 180 giorni', () => {
    expect(piano('free').dynamic_qr_retention_days).toBe(180);
  });

  it('piani a pagamento: nessuna scadenza', () => {
    for (const p of PLANS.filter((p) => p.code !== 'free')) {
      expect(p.features.dynamic_qr_retention_days).toBeNull();
    }
  });

  it('i piani salvati prima della regola non scadono', () => {
    const vecchio = planFeaturesSchema.partial().parse({});
    expect(vecchio.dynamic_qr_retention_days ?? null).toBeNull();
  });
});
