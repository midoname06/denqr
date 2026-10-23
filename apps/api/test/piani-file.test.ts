import { describe, expect, it } from 'vitest';
import { PLANS } from '../../../packages/db/src/plans.js';

const MB = 1024 * 1024;
const piano = (code: string) => PLANS.find((p) => p.code === code)!.features;

/* Limiti dei file decisi il 23 ott 2026: Free 3 file da 5 MB, Starter file
   da 10 MB e Pro da 20 MB, senza limite di numero (conta solo lo spazio). */
describe('limiti dei file per piano', () => {
  it('Free: al massimo 3 file da 5 MB', () => {
    expect(piano('free').file_count_limit).toBe(3);
    expect(piano('free').file_upload_max_bytes).toBe(5 * MB);
    expect(piano('free').storage_bytes).toBeGreaterThanOrEqual(3 * 5 * MB);
  });

  it('Starter e Pro: file da 10 e 20 MB, numero libero', () => {
    expect(piano('starter').file_upload_max_bytes).toBe(10 * MB);
    expect(piano('pro').file_upload_max_bytes).toBe(20 * MB);
    expect(piano('starter').file_count_limit).toBeNull();
    expect(piano('pro').file_count_limit).toBeNull();
  });
});
