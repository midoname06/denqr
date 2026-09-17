import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { firmaWebhook, validaUrlWebhook } from '../src/services/webhookService.js';

describe('webhook in uscita', () => {
  it('firma `t=…,v1=…` verificabile dal destinatario', () => {
    const firma = firmaWebhook('whsec_test', 1700000000, '{"a":1}');
    expect(firma).toMatch(/^t=1700000000,v1=[a-f0-9]{64}$/);
    const attesa = createHmac('sha256', 'whsec_test').update('1700000000.{"a":1}').digest('hex');
    expect(firma.endsWith(attesa)).toBe(true);
    expect(firmaWebhook('altro', 1700000000, '{"a":1}')).not.toBe(firma);
  });

  it('accetta solo https verso indirizzi pubblici', () => {
    expect(() => validaUrlWebhook('https://hooks.esempio.it/denqr')).not.toThrow();
    for (const cattivo of [
      'http://hooks.esempio.it/denqr',
      'https://localhost/x',
      'https://127.0.0.1/x',
      'https://10.0.0.5/x',
      'https://192.168.1.2/x',
      'https://172.16.0.1/x',
      'https://169.254.169.254/latest/meta-data',
      'https://api.internal/x',
      'https://[::1]/x',
      'non-un-url',
    ]) {
      expect(() => validaUrlWebhook(cattivo), cattivo).toThrow();
    }
  });
});
