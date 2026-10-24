import { describe, expect, it, vi } from 'vitest';

vi.mock('@qrv/db', () => ({ prisma: {} }));

/* Dopo l'accesso con Google si torna nella lingua da cui si era partiti. */
describe('percorso di ritorno nella lingua', async () => {
  const { percorsoNellaLingua } = await import('../src/lib/lingua.js');

  it('pagine del sito con il prefisso della lingua', () => {
    expect(percorsoNellaLingua('/genera/menu', 'en')).toBe('/en/genera/menu');
    expect(percorsoNellaLingua('/', 'de')).toBe('/de');
    expect(percorsoNellaLingua('/login', 'fr')).toBe('/fr/login');
    expect(percorsoNellaLingua('/es/prezzi', 'es')).toBe('/es/prezzi');
  });

  it("l'italiano resta senza prefisso, senza lingua non cambia nulla", () => {
    expect(percorsoNellaLingua('/genera/menu', 'it')).toBe('/genera/menu');
    expect(percorsoNellaLingua('/genera/menu', undefined)).toBe('/genera/menu');
    expect(percorsoNellaLingua('/genera/menu', 'xx')).toBe('/genera/menu');
  });

  it('la dashboard riceve ?lingua, admin e pagine ospitate no', () => {
    expect(percorsoNellaLingua('/dashboard', 'en')).toBe('/dashboard?lingua=en');
    expect(percorsoNellaLingua('/dashboard/menu?x=1', 'it')).toBe('/dashboard/menu?x=1&lingua=it');
    expect(percorsoNellaLingua('/admin', 'en')).toBe('/admin');
    expect(percorsoNellaLingua('/p/studio', 'de')).toBe('/p/studio');
  });
});
