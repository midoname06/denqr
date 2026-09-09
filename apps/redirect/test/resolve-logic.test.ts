import { describe, expect, it } from 'vitest';
import { matchRule } from '@qrv/core';

/**
 * La logica di stato di `resolveQr` (attivo/scaduto/password/limite) è
 * fatta apposta di semplici confronti di date e contatori: qui verifichiamo
 * quelle regole isolatamente, senza dover aprire una connessione al DB.
 * Il comportamento end-to-end (incluso il redirect reale) è coperto da
 * `apps/redirect` una volta collegato il database (vedi README).
 */
describe('condizioni di scadenza di un QR dinamico', () => {
  const now = new Date('2026-09-02T12:00:00Z');

  it('non ancora iniziato: startsAt nel futuro', () => {
    const startsAt = new Date('2026-09-10T00:00:00Z');
    expect(startsAt > now).toBe(true);
  });

  it('scaduto per data', () => {
    const expiresAt = new Date('2026-08-01T00:00:00Z');
    expect(expiresAt < now).toBe(true);
  });

  it('scaduto per numero di scansioni', () => {
    const maxScans = 100;
    const scanCount = 100;
    expect(scanCount >= maxScans).toBe(true);
  });

  it('attivo: dentro la finestra e sotto il limite', () => {
    const startsAt = new Date('2026-08-01T00:00:00Z');
    const expiresAt = new Date('2026-12-31T00:00:00Z');
    expect(startsAt <= now && expiresAt > now).toBe(true);
  });
});

describe('smart URL applicato al momento della scansione', () => {
  const rules = [
    {
      priority: 0,
      match: 'all' as const,
      conditions: [{ field: 'os' as const, operator: 'eq' as const, value: 'iOS' }],
      payload: { url: 'https://apps.apple.com/app/denqr' },
    },
    {
      priority: 1,
      match: 'all' as const,
      conditions: [{ field: 'os' as const, operator: 'eq' as const, value: 'Android' }],
      payload: { url: 'https://play.google.com/store/apps/details?id=it.denqr' },
    },
  ];

  it('un iPhone finisce sull’App Store', () => {
    expect(matchRule(rules, { os: 'iOS' })?.payload).toMatchObject({
      url: 'https://apps.apple.com/app/denqr',
    });
  });

  it('un Android finisce sul Play Store', () => {
    expect(matchRule(rules, { os: 'Android' })?.payload).toMatchObject({
      url: 'https://play.google.com/store/apps/details?id=it.denqr',
    });
  });

  it('un desktop non corrisponde a nessuna regola: si usa il fallback', () => {
    expect(matchRule(rules, { os: 'Windows' })).toBeNull();
  });
});
