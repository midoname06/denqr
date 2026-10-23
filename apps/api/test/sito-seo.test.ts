import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Controlli sul sito pubblico che stanno qui perché l'API ha già il lettore di
 * file e i test; il web non ha un suo test runner.
 */
const RADICE = resolve(__dirname, '../../..');
const WEB = join(RADICE, 'apps/web/src');
const LEGGI = (p: string) => readFileSync(p, 'utf8');

describe('dati strutturati', () => {
  it('i prezzi di PREZZI_SEO coincidono con i piani pubblici (packages/db/src/plans.ts)', () => {
    const piani = LEGGI(join(RADICE, 'packages/db/src/plans.ts'));
    const seo = LEGGI(join(WEB, 'lib/jsonLd.tsx'));
    for (const codice of ['free', 'starter', 'pro']) {
      const blocco = new RegExp(`code: '${codice}'[\\s\\S]*?priceMonthly: (\\d+),\\s*priceYearly: (\\d+)`).exec(piani)!;
      const mese = Number(blocco[1]) / 100;
      const anno = Number(blocco[2]) / 100;
      const riga = new RegExp(`${codice}: \\{ nome: '\\w+', mese: ([\\d.]+), anno: ([\\d.]+) \\}`).exec(seo);
      expect(riga, `${codice} in PREZZI_SEO`).not.toBeNull();
      expect(Number(riga![1]), `${codice} mensile`).toBe(mese);
      expect(Number(riga![2]), `${codice} annuale`).toBe(anno);
    }
  });
});

/** Tutti i file page.tsx / layout.tsx sotto una cartella (le parentesi quadre dei percorsi Next sono normali per fs). */
function pagine(cartella: string): string[] {
  const out: string[] = [];
  for (const nome of readdirSync(cartella)) {
    const p = join(cartella, nome);
    if (statSync(p).isDirectory()) out.push(...pagine(p));
    else if (/^(page|layout)\.tsx$/.test(nome)) out.push(p);
  }
  return out;
}

describe('titoli e descrizioni nelle lingue', () => {
  it('ogni pagina tradotta ha titolo e descrizione nei dizionari en/es/fr/de', () => {
    const lingue = LEGGI(join(WEB, 'i18n/lingue.ts'));
    const tradotte = /const TRADOTTE = \[([\s\S]*?)\] as const;/.exec(lingue)![1]!.match(/'([^']+)'/g)!.map((s) => s.replace(/'/g, ''));
    const dizionari = Object.fromEntries(
      ['en', 'es', 'fr', 'de'].map((l) => [l, JSON.parse(LEGGI(join(WEB, `i18n/dizionari/${l}.json`))) as Record<string, string>]),
    );

    const base = join(WEB, 'app/[locale]');
    const mancanti: string[] = [];
    for (const file of pagine(base)) {
      /* `/privacy/page.tsx` → `/privacy`; i gruppi `(site)` e `(auth)` non fanno parte dell'indirizzo. */
      const percorso = '/' + file.slice(base.length + 1).replace(/\/?(page|layout)\.tsx$/, '').split('/').filter((s) => !/^\(.*\)$/.test(s)).join('/');
      const p = percorso === '/' ? '/' : percorso.replace(/\/$/, '');
      if (!file.endsWith('page.tsx')) continue;
      const tradotta = tradotte.some((x) => (x.endsWith('/*') ? p.startsWith(x.slice(0, -1)) : x === p));
      if (!tradotta) continue;
      const testo = LEGGI(file);
      for (const campo of ['title', 'description']) {
        const m = new RegExp(`\\b${campo}: '((?:[^'\\\\]|\\\\.)*)'`).exec(testo);
        if (!m) continue;
        const chiave = m[1]!.replace(/\\'/g, "'");
        for (const [l, d] of Object.entries(dizionari)) if (!(chiave in d)) mancanti.push(`${p} ${campo} [${l}]: ${chiave.slice(0, 60)}`);
      }
    }
    expect(mancanti, 'Aggiungi queste frasi a src/i18n/dizionari/*.json').toEqual([]);
  });

  it('il controllo trova davvero le pagine', () => {
    expect(existsSync(join(WEB, 'app/[locale]/(site)/prezzi/page.tsx'))).toBe(true);
  });
});

describe('guide di Risorse', () => {
  it('ogni guida esiste in italiano, inglese e spagnolo, con titoli e descrizioni della lunghezza giusta', async () => {
    const { DATI_GUIDE } = await import('../../web/src/content/articoli/dati');
    expect(DATI_GUIDE.length).toBeGreaterThan(0);
    for (const g of DATI_GUIDE) {
      for (const l of ['it', 'en', 'es'] as const) {
        const t = g.testi[l];
        expect(t, `${g.slug} [${l}]`).toBeTruthy();
        expect(t.titolo.length, `titolo ${g.slug} [${l}]`).toBeLessThanOrEqual(65);
        expect(t.descrizione.length, `descrizione ${g.slug} [${l}]`).toBeLessThanOrEqual(155);
        expect(t.domande.length, `domande ${g.slug} [${l}]`).toBe(g.testi.it.domande.length);
        expect(t.cta.to, `cta ${g.slug} [${l}]`).toBe(g.testi.it.cta.to);
      }
    }
  });

  it('le guide sono tra le pagine tradotte di en ed es, non di fr e de', () => {
    const lingue = LEGGI(join(WEB, 'i18n/lingue.ts'));
    expect(lingue).toMatch(/CON_GUIDE = \[\.\.\.TRADOTTE, '\/risorse\/\*'\]/);
    expect(lingue).toMatch(/en: CON_GUIDE,\s*es: CON_GUIDE,\s*fr: TRADOTTE,\s*de: TRADOTTE/);
  });
});

