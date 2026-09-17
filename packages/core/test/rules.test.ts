import { describe, expect, it } from 'vitest';
import { evaluateCondition, matchRule, rulesSchema, type Rule } from '../src/rules.js';

/** Regola minima: una condizione, un URL. */
const regola = (conditions: Rule['conditions'], url: string, extra: Partial<Rule> = {}): Rule => ({
  priority: 0,
  match: 'all',
  payload: { url },
  ...extra,
  conditions,
});

describe('motore di regole Smart URL', () => {
  it('vince la regola con la priorità più bassa fra quelle che corrispondono', () => {
    const rules = [
      regola([{ field: 'country', operator: 'eq', value: 'IT' }], 'B', { priority: 5 }),
      regola([{ field: 'country', operator: 'eq', value: 'IT' }], 'A', { priority: 1 }),
    ];
    expect(matchRule(rules, { country: 'it' })?.payload.url).toBe('A');
  });

  it('senza corrispondenze restituisce null (destinazione predefinita)', () => {
    expect(matchRule([regola([{ field: 'country', operator: 'eq', value: 'FR' }], 'X')], { country: 'IT' })).toBeNull();
  });

  it('paese + regione + città con match "all" devono valere tutte', () => {
    const r = regola(
      [
        { field: 'country', operator: 'eq', value: 'IT' },
        { field: 'region', operator: 'in', value: ['Lombardy', 'Lombardia'] },
        { field: 'city', operator: 'eq', value: 'Milan' },
      ],
      'MI',
    );
    expect(matchRule([r], { country: 'IT', region: 'Lombardy', city: 'Milan' })?.payload.url).toBe('MI');
    expect(matchRule([r], { country: 'IT', region: 'Lombardia', city: 'milan' })?.payload.url).toBe('MI');
    expect(matchRule([r], { country: 'IT', region: 'Lazio', city: 'Rome' })).toBeNull();
    expect(matchRule([r], { country: 'IT', region: null, city: 'Milan' })).toBeNull();
  });

  it('la lingua confronta solo la parte principale ("it-IT" → "it")', () => {
    const r = regola([{ field: 'language', operator: 'eq', value: 'it' }], 'IT');
    expect(matchRule([r], { language: 'it-IT' })?.payload.url).toBe('IT');
    expect(matchRule([r], { language: 'en-GB' })).toBeNull();
  });

  it('soglie di scansione: la più alta va controllata per prima', () => {
    const rules = [
      regola([{ field: 'scans', operator: 'gte', value: 500 }], 'C', { priority: 0 }),
      regola([{ field: 'scans', operator: 'gte', value: 100 }], 'B', { priority: 1 }),
    ];
    expect(matchRule(rules, { scans: 50 })).toBeNull();
    expect(matchRule(rules, { scans: 100 })?.payload.url).toBe('B');
    expect(matchRule(rules, { scans: 600 })?.payload.url).toBe('C');
  });

  it('scan loop: con `cycle` il conteggio riparte da zero a fine ciclo', () => {
    const rules = [
      regola([{ field: 'scans', operator: 'gte', value: 200, cycle: 300 }], 'B', { priority: 0 }),
      regola([{ field: 'scans', operator: 'gte', value: 100, cycle: 300 }], 'A', { priority: 1 }),
    ];
    const esiti = [0, 99, 100, 199, 200, 299, 300, 350, 450, 650].map((n) => matchRule(rules, { scans: n })?.payload.url ?? 'default');
    expect(esiti).toEqual(['default', 'default', 'A', 'A', 'B', 'B', 'default', 'default', 'A', 'default']);
  });

  it('fascia oraria letta nel fuso della regola, non in quello del server', () => {
    // 2026-06-15T08:30Z = 10:30 a Roma, 04:30 a New York.
    const now = new Date('2026-06-15T08:30:00Z');
    const fascia = (tz: string) =>
      evaluateCondition({ field: 'time', operator: 'between', value: ['10:00', '11:00'] }, { now }, tz);
    expect(fascia('Europe/Rome')).toBe(true);
    expect(fascia('America/New_York')).toBe(false);
  });

  it('geo-fencing: dentro il raggio sì, fuori no, senza coordinate mai', () => {
    const duomo = { field: 'geo', operator: 'within', value: [45.4642, 9.19, 500] } as const;
    expect(evaluateCondition(duomo, { latitude: 45.4650, longitude: 9.1905 })).toBe(true); // ~100 m
    expect(evaluateCondition(duomo, { latitude: 45.4773, longitude: 9.1815 })).toBe(false); // ~1,6 km
    expect(evaluateCondition(duomo, { latitude: null, longitude: null })).toBe(false);
  });

  it('match "any": basta una condizione', () => {
    const r = regola(
      [
        { field: 'os', operator: 'eq', value: 'iOS' },
        { field: 'device', operator: 'eq', value: 'tablet' },
      ],
      'X',
      { match: 'any' },
    );
    expect(matchRule([r], { os: 'Android', device: 'tablet' })?.payload.url).toBe('X');
    expect(matchRule([r], { os: 'Android', device: 'mobile' })).toBeNull();
  });

  it('lo schema rifiuta campi sconosciuti e cicli sotto 2', () => {
    expect(rulesSchema.safeParse([{ conditions: [{ field: 'nope', operator: 'eq', value: 1 }], payload: {} }]).success).toBe(false);
    expect(rulesSchema.safeParse([{ conditions: [{ field: 'scans', operator: 'gte', value: 1, cycle: 1 }], payload: {} }]).success).toBe(false);
    expect(rulesSchema.safeParse([{ conditions: [{ field: 'region', operator: 'in', value: ['Lombardy'] }], payload: { url: 'x' } }]).success).toBe(true);
  });
});
