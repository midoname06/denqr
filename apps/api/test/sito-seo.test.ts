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
      ['en', 'es', 'fr', 'de', 'pt'].map((l) => [l, JSON.parse(LEGGI(join(WEB, `i18n/dizionari/${l}.json`))) as Record<string, string>]),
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

describe('pagine dei tipi di QR e FAQ', () => {
  const dizionari = Object.fromEntries(
    ['en', 'es', 'fr', 'de', 'pt'].map((l) => [l, JSON.parse(LEGGI(join(WEB, `i18n/dizionari/${l}.json`))) as Record<string, string>]),
  );

  it('ogni tipo attivo ha titolo e descrizione per Google, in tutte le lingue e della lunghezza giusta', async () => {
    const { SEO_TIPI } = await import('../../web/src/content/seoTipi');
    /* Tipi del generatore non ritirati, letti dal file come fa la sitemap. */
    const tipi = LEGGI(join(WEB, 'mock/qrTypes.ts'))
      .split(/\n  \{\n/)
      .filter((b) => !b.includes('ritirato: true'))
      .map((b) => /slug: '([^']+)'/.exec(b)?.[1])
      .filter((s): s is string => Boolean(s));
    expect(Object.keys(SEO_TIPI).sort()).toEqual([...new Set(tipi)].sort());

    const suffisso = ' — DenQr'.length;
    for (const [slug, { title, description }] of Object.entries(SEO_TIPI)) {
      const versioni = [['it', title, description], ...Object.entries(dizionari).map(([l, d]) => [l, d[title], d[description]])];
      for (const [l, t, d] of versioni) {
        expect(t, `titolo ${slug} [${l}]`).toBeTruthy();
        expect(d, `descrizione ${slug} [${l}]`).toBeTruthy();
        expect(t!.length + suffisso, `titolo ${slug} [${l}]: ${t}`).toBeLessThanOrEqual(65);
        expect(d!.length, `descrizione ${slug} [${l}]`).toBeLessThanOrEqual(160);
      }
    }
  });

  it('ogni domanda e risposta delle FAQ è tradotta', () => {
    const testo = LEGGI(join(WEB, 'mock/pageContent.ts'));
    const blocco = testo.slice(testo.indexOf('export const HOME_FAQ'), testo.indexOf('export const CONTACT_CHANNELS'));
    const voci = [...blocco.matchAll(/\{ question: '([^']+)', answer: '([^']+)' \}/g)].flatMap((m) => [m[1]!, m[2]!]);
    expect(voci.length).toBeGreaterThanOrEqual(24);
    const mancanti = Object.entries(dizionari).flatMap(([l, d]) => voci.filter((v) => !(v in d)).map((v) => `[${l}] ${v.slice(0, 60)}`));
    expect(mancanti).toEqual([]);
  });
});

describe('guide di Risorse', () => {
  it('ogni guida esiste in tutte e sei le lingue, con titoli e descrizioni della lunghezza giusta', async () => {
    const { DATI_GUIDE } = await import('../../web/src/content/articoli/dati');
    expect(DATI_GUIDE.length).toBeGreaterThan(0);
    for (const g of DATI_GUIDE) {
      for (const l of ['it', 'en', 'es', 'fr', 'de', 'pt'] as const) {
        const t = g.testi[l];
        expect(t, `${g.slug} [${l}]`).toBeTruthy();
        if (!t) continue;
        expect(t.titolo.length, `titolo ${g.slug} [${l}]`).toBeLessThanOrEqual(65);
        expect(t.descrizione.length, `descrizione ${g.slug} [${l}]`).toBeLessThanOrEqual(155);
        expect(t.domande.length, `domande ${g.slug} [${l}]`).toBe(g.testi.it.domande.length);
        expect(t.cta.to, `cta ${g.slug} [${l}]`).toBe(g.testi.it.cta.to);
      }
    }
  });

  it('le guide sono tra le pagine tradotte di tutte le lingue', () => {
    const lingue = LEGGI(join(WEB, 'i18n/lingue.ts'));
    expect(lingue).toMatch(/CON_GUIDE = \[\.\.\.TRADOTTE, '\/risorse\/\*'\]/);
    expect(lingue).toMatch(/en: CON_GUIDE,\s*es: CON_GUIDE,\s*fr: CON_GUIDE,\s*de: CON_GUIDE,\s*pt: CON_GUIDE/);
  });
});


describe('voti degli strumenti', () => {
  it('si possono votare tutti i tipi attivi più le pagine PDF e foto, e nient’altro', async () => {
    const { STRUMENTI_VALUTABILI } = await import('@qrv/core');
    const { PAGINE_FILE } = await import('../../web/src/content/pagineFile');
    const tipi = LEGGI(join(WEB, 'mock/qrTypes.ts'))
      .split(/\n  \{\n/)
      .filter((b) => !b.includes('ritirato: true'))
      .map((b) => /slug: '([^']+)'/.exec(b)?.[1])
      .filter((s): s is string => Boolean(s));
    expect([...STRUMENTI_VALUTABILI].sort()).toEqual([...new Set([...tipi, ...Object.keys(PAGINE_FILE)])].sort());
  });
});

describe('testi che non passano da tr() letterale', () => {
  const dizionari = Object.fromEntries(
    ['en', 'es', 'fr', 'de', 'pt'].map((l) => [l, JSON.parse(LEGGI(join(WEB, `i18n/dizionari/${l}.json`))) as Record<string, string>]),
  );

  /** Tutti i .ts/.tsx sotto una cartella, tranne dizionari e aree solo staff. */
  function sorgenti(cartella: string): string[] {
    return readdirSync(cartella).flatMap((n) => {
      const p = join(cartella, n);
      if (/dizionari|node_modules|admin/.test(p)) return [];
      return statSync(p).isDirectory() ? sorgenti(p) : /\.tsx?$/.test(n) ? [p] : [];
    });
  }

  it('ogni testo alternativo delle foto (`alt: \'…\'`, `photoAlt="…"`) ha la traduzione in tutte le lingue', () => {
    const mancanti: string[] = [];
    for (const p of sorgenti(WEB)) {
      const t = LEGGI(p);
      for (const m of t.matchAll(/\b(?:alt|photoAlt)(?::\s*|=)(?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/g)) {
        const chiave = (m[1] ?? m[2])!.replace(/\\'/g, "'");
        if (!/\s/.test(chiave)) continue;
        for (const [l, d] of Object.entries(dizionari)) if (!(chiave in d)) mancanti.push(`[${l}] ${chiave.slice(0, 70)}`);
      }
    }
    expect(mancanti, 'Aggiungi queste frasi a src/i18n/dizionari/*.json').toEqual([]);
  });

  it('i messaggi d\'errore di friendlyError e dei servizi di accesso sono tradotti', () => {
    const mancanti: string[] = [];
    for (const p of ['lib/api.ts', 'services/authService.ts', 'views/auth/LoginPage.tsx']) {
      const t = LEGGI(join(WEB, p));
      for (const m of t.matchAll(/(?:return|=>|:|\(|\bError\()\s*'((?:[^'\\]|\\.){12,})'/g)) {
        const chiave = m[1]!.replace(/\\'/g, "'");
        if (!/\s/.test(chiave) || !/[.!]$/.test(chiave)) continue;
        for (const [l, d] of Object.entries(dizionari)) if (!(chiave in d)) mancanti.push(`${p} [${l}] ${chiave.slice(0, 70)}`);
      }
    }
    expect(mancanti).toEqual([]);
  });

  it('i nomi delle valute del menu sono tradotti', () => {
    const t = LEGGI(join(RADICE, 'packages/core/src/menu-page.ts'));
    const mancanti: string[] = [];
    for (const m of t.matchAll(/code: '[A-Z]{3}', symbol: '[^']+', label: '([^']+)'/g)) {
      if (m[1] === 'Euro (€)') continue;
      for (const [l, d] of Object.entries(dizionari)) if (!(m[1]! in d)) mancanti.push(`[${l}] ${m[1]}`);
    }
    expect(mancanti).toEqual([]);
  });
});
