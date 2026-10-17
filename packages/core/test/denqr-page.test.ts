import { describe, expect, it } from 'vitest';
import { PAGE_TEMPLATES, PAGE_TEMPLATE_PRESETS, denqrPageDocument, denqrPageVcard, getPlugin, pageBlockHref, renderDenqrPage, type DenqrPageData } from '../src/index.js';

const base: DenqrPageData = {
  name: 'Studio Rossi',
  role: 'Hair Stylist · Milano',
  bio: 'Tagli moderni & styling <professionali>.',
  blocks: [
    { id: 'a', kind: 'booking', value: 'prenota.it/rossi' },
    { id: 'b', kind: 'whatsapp', value: '+39 333 123 4567', label: 'Scrivimi' },
    { id: 'c', kind: 'instagram', value: '@studiorossi', enabled: false },
  ],
  phone: '+39 02 1234 5678',
  socials: { instagram: '@studiorossi', x: 'rossi' },
};

describe('renderDenqrPage', () => {
  it('mostra nome, pulsanti attivi e social, con testo protetto', () => {
    const r = renderDenqrPage(base, { imageUrl: (v) => v, vcfUrl: '/c.vcf', firmaHref: 'https://denqr.com' });
    expect(r.title).toBe('Studio Rossi');
    expect(r.body).toContain('https://prenota.it/rossi');
    expect(r.body).toContain('https://wa.me/393331234567');
    expect(r.body).toContain('Scrivimi');
    expect(r.body).not.toContain('Instagram</span>');
    expect(r.body).toContain('https://instagram.com/studiorossi');
    expect(r.body).toContain('https://x.com/rossi');
    expect(r.body).toContain('&lt;professionali&gt;');
    expect(r.body).toContain('Salva contatto');
  });

  it('senza vcfUrl nasconde Salva contatto', () => {
    const r = renderDenqrPage(base, { imageUrl: (v) => v });
    expect(r.body).not.toContain('Salva contatto');
  });
});

describe('pageBlockHref', () => {
  it('trasforma i valori nei link giusti', () => {
    expect(pageBlockHref({ kind: 'call', value: '+39 02 123' })).toBe('tel:+3902123');
    expect(pageBlockHref({ kind: 'email', value: 'a@b.it' })).toBe('mailto:a@b.it');
    expect(pageBlockHref({ kind: 'location', value: 'Via Roma 1' })).toContain('maps/search');
    expect(pageBlockHref({ kind: 'custom', value: 'javascript:alert(1)' })).toBe('#');
  });
});

describe('schema denqrpage', () => {
  it('riempie i default e scarta un tipo di blocco sconosciuto', () => {
    const p = getPlugin('denqrpage').schema.parse({ name: 'X', blocks: [{ kind: 'boh', value: 'a.it' }] }) as DenqrPageData;
    expect(p.template).toBe('minimal');
    expect(p.blocks?.[0]?.kind).toBe('custom');
    expect(p.saveContact).toBe(true);
  });
});

describe('denqrPageVcard', () => {
  it('crea il vCard solo se ci sono contatti', () => {
    expect(denqrPageVcard({ name: 'X' })).toBeNull();
    expect(denqrPageVcard(base)).toContain('TEL;TYPE=CELL:+390212345678');
  });
});

describe('slug della pagina', () => {
  it('normalizza e controlla', async () => {
    const { normalizzaSlugPagina, erroreSlugPagina } = await import('../src/index.js');
    expect(normalizzaSlugPagina('  Studio Rossì & Co! ')).toBe('studio-rossi-co');
    expect(erroreSlugPagina('studio-rossi')).toBeNull();
    expect(erroreSlugPagina('ab')).not.toBeNull();
    expect(erroreSlugPagina('admin')).not.toBeNull();
    expect(erroreSlugPagina('-ciao')).not.toBeNull();
    expect(erroreSlugPagina('Ciao')).not.toBeNull();
  });
});

describe('segnale dei click', () => {
  it('solo sulla pagina vera, con un id su ogni elemento cliccabile', () => {
    const vera = renderDenqrPage(base, { imageUrl: (v) => v, vcfUrl: '/c.vcf', trackUrl: 'https://qr.denqr.com/abc/clic' });
    expect(vera.script).toContain('sendBeacon');
    expect(vera.body).toContain('data-blocco="a"');
    expect(vera.body).toContain('data-blocco="social:instagram"');
    expect(vera.body).toContain('data-blocco="contatto:phone"');
    expect(vera.body).toContain('data-blocco="salva"');
    const anteprima = renderDenqrPage(base, { imageUrl: (v) => v, trackUrl: 'https://x', anteprima: true });
    expect(anteprima.script).toBe('');
  });
});

describe('modelli della pagina', () => {
  it('ogni modello ha un aspetto completo e una pagina che si disegna', () => {
    for (const id of PAGE_TEMPLATES) {
      const p = PAGE_TEMPLATE_PRESETS[id];
      expect(p.nome).toBeTruthy();
      for (const k of ['accentColor', 'bgColor', 'textColor', 'buttonColor'] as const) expect(p.aspetto[k]).toMatch(/^#[0-9A-Fa-f]{6}$/);
      const html = denqrPageDocument({ template: id, ...p.aspetto, name: 'Prova' }, { imageUrl: (v) => v });
      expect(html).toContain(p.aspetto.bgColor);
    }
    expect(PAGE_TEMPLATES.length).toBe(14);
  });
});
