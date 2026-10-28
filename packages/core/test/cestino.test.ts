import { describe, expect, it } from 'vitest';
import { CESTINO_GIORNI, eliminazioneDalCestino } from '../src/index.js';

describe('Cestino', () => {
  it('un QR nel cestino si elimina 30 giorni dopo esserci entrato', () => {
    expect(CESTINO_GIORNI).toBe(30);
    expect(eliminazioneDalCestino('2026-10-29T10:00:00.000Z').toISOString()).toBe('2026-11-28T10:00:00.000Z');
  });
});
