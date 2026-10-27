import { describe, expect, it } from 'vitest';
import { firmaDenqr, linguaFirma, renderDenqrForm, type DenqrFormData } from '../src/index.js';

describe('firmaDenqr', () => {
  it('testo e link seguono la lingua della pagina', () => {
    expect(firmaDenqr({ href: 'https://denqr.com', lang: 'it', origine: 'menu' })).toContain('href="https://denqr.com/?utm_source=badge&amp;utm_medium=menu"');
    const fr = firmaDenqr({ href: 'https://denqr.com/', lang: 'fr', origine: 'form' });
    expect(fr).toContain('href="https://denqr.com/fr?utm_source=badge&amp;utm_medium=form"');
    expect(fr).toContain('Créé avec');
    expect(firmaDenqr({ href: 'https://denqr.com', lang: 'de', origine: 'page' })).toContain('Erstellt mit');
  });

  it('lingua sconosciuta o assente: italiano', () => {
    expect(linguaFirma('ja')).toBe('it');
    expect(linguaFirma(undefined)).toBe('it');
    expect(linguaFirma('EN-GB')).toBe('en');
  });

  it('senza indirizzo non c’è badge; in anteprima il clic non naviga', () => {
    expect(firmaDenqr({ href: '', lang: 'it', origine: 'menu' })).toBe('');
    expect(firmaDenqr({ href: 'https://denqr.com', origine: 'page', anteprima: true })).toContain('onclick="return false"');
  });

  it('è lo stesso badge nel modulo', () => {
    const d: DenqrFormData = { title: 'Prova', fields: [{ id: 'n', kind: 'nome', label: 'Nome' }], lang: 'es' } as DenqrFormData;
    const r = renderDenqrForm(d, { actionUrl: '/x', firmaHref: 'https://denqr.com' });
    expect(r.body).toContain('dq-badge');
    expect(r.body).toContain('https://denqr.com/es?');
    expect(r.css).toContain('.dq-badge');
  });
});
