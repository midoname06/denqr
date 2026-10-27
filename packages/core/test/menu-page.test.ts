import { describe, expect, it } from 'vitest';
import { renderMenuPage, formattaPrezzo, getPlugin } from '../src/index.js';

const base = {
  venue: 'Trattoria <Test>',
  description: 'Cucina di casa',
  language: 'it',
  sections: [
    { id: 's1', name: 'Antipasti', note: 'Coperto 2', items: [{ id: 'i1', name: 'Bruschetta', price: '6', description: 'Pane' }] },
    { id: 's2', name: 'Dolci', items: [{ id: 'i2', name: 'Tiramisù', price: '5,50' }] },
  ],
};

describe('renderMenuPage', () => {
  it('fa l’escape dell’HTML nei testi', () => {
    const r = renderMenuPage(base, { imageUrl: (v) => v });
    expect(r.body).toContain('Trattoria &lt;Test&gt;');
    expect(r.body).not.toContain('<Test>');
  });

  it('senza traduzioni non mette né selettore né dati i18n', () => {
    const r = renderMenuPage(base, { imageUrl: (v) => v });
    expect(r.body).not.toContain('m-lang');
    expect(r.body).not.toContain('m-i18n');
  });

  it('con traduzioni: selettore, chiavi data-t per id e JSON sicuro dentro <script>', () => {
    const r = renderMenuPage(
      { ...base, translations: { en: { description: 'Home cooking', sections: { s1: { name: 'Starters' } }, items: { i1: { name: 'Bruschetta</script><b>', description: 'Bread' } } } } },
      { imageUrl: (v) => v },
    );
    expect(r.body).toContain('data-lang="it"');
    expect(r.body).toContain('data-lang="en"');
    expect(r.body).toContain('data-t="s:s1:name"');
    expect(r.body).toContain('data-t="i:i1:description"');
    const json = r.body.match(/<script type="application\/json" id="m-i18n">([^]*?)<\/script>/)?.[1] ?? '';
    // `<` è scritto <: il testo tradotto non può chiudere il tag script.
    expect(json).not.toContain('</script>');
    const dati = JSON.parse(json);
    expect(dati.en['s:s1:name']).toBe('Starters');
    expect(dati.en['i:i1:name']).toBe('Bruschetta</script><b>');
    expect(dati.it['i:i2:name']).toBe('Tiramisù');
    expect(r.script).toContain("dir',l==='ar'");
  });

  it('prezzi: valuta aggiunta solo ai numeri', () => {
    expect(formattaPrezzo('9.5', 'EUR', 'symbol')).toBe('€ 9,50');
    expect(formattaPrezzo('9,5', 'EUR', 'code')).toBe('EUR 9,50');
    expect(formattaPrezzo('da 12', 'EUR', 'symbol')).toBe('da 12');
    expect(formattaPrezzo('', 'EUR', 'symbol')).toBe('');
  });
});

describe('schema del tipo Menu', () => {
  const schema = getPlugin('menu').schema;

  it('accetta lingua e traduzioni indicizzate per id', () => {
    const r = schema.safeParse({ ...base, translations: { en: { sections: { s1: { name: 'Starters' } }, items: {} } } });
    expect(r.success).toBe(true);
  });

  it('rifiuta più di 8 lingue e codici lingua storti', () => {
    const troppe = Object.fromEntries(['en', 'fr', 'de', 'es', 'pt', 'nl', 'ru', 'ar', 'zh'].map((l) => [l, { sections: {}, items: {} }]));
    expect(schema.safeParse({ ...base, translations: troppe }).success).toBe(false);
    expect(schema.safeParse({ ...base, translations: { english: { sections: {}, items: {} } } }).success).toBe(false);
  });

  it('senza sezioni né file né link non passa', () => {
    expect(schema.safeParse({ venue: 'X', sections: [] }).success).toBe(false);
  });
});

describe('testi fissi nella lingua del menu', () => {
  const conContatti = { ...base, phone: '+33 1 23 45 67 89', maps: 'https://maps.google.com/?q=Paris', sections: [{ ...base.sections[0]!, items: [{ id: 'i1', name: 'Tartare', price: '9', soldOut: true, tags: ['senza-glutine'] }] }] };
  it('premium in francese: barra, copertina, esaurito ed etichette', () => {
    const r = renderMenuPage({ ...conContatti, language: 'fr', style: 'premium' }, { imageUrl: (v) => v });
    expect(r.body).toContain('Appeler');
    expect(r.body).toContain('>Plan<');
    expect(r.body).toContain('Épuisé');
    expect(r.body).toContain('sans gluten');
    expect(r.body).not.toContain('Chiama');
    expect(r.body).not.toContain('Esaurito');
  });
  it('layout classico in tedesco, e italiano se la lingua manca', () => {
    const de = renderMenuPage({ ...conContatti, language: 'de' }, { imageUrl: (v) => v });
    expect(de.body).toContain('Ausverkauft');
    expect(de.body).toContain('aria-label="Anrufen"');
    const it = renderMenuPage({ ...conContatti, language: undefined }, { imageUrl: (v) => v });
    expect(it.body).toContain('Esaurito');
  });
  it('titolo predefinito della copertina tradotto', () => {
    const r = renderMenuPage({ ...base, language: 'es', style: 'classico' }, { imageUrl: (v) => v });
    expect(r.body).toContain('Nuestra carta');
  });
});
