import { describe, expect, it } from 'vitest';
import { denqrFormDocument, parsePayload, renderDenqrForm, rispostaComeTesto, validaRisposte, type DenqrFormData } from '../src/index.js';

const MODULO: DenqrFormData = {
  title: 'Iscrizione <workshop>',
  description: 'Sabato',
  fields: [
    { id: 'n', kind: 'nome', label: 'Nome', required: true },
    { id: 'e', kind: 'email', label: 'Email', required: true },
    { id: 's', kind: 'scelta', label: 'Sessione', required: true, options: ['Mattina', 'Pomeriggio'] },
    { id: 'm', kind: 'multipla', label: 'Interessi', options: ['A', 'B', 'C'] },
    { id: 'v', kind: 'stelle', label: 'Voto' },
    { id: 'x', kind: 'sezione', label: 'Altro' },
    { id: 'q', kind: 'numero', label: 'Quanti' },
  ],
};

describe('validaRisposte', () => {
  it('accetta risposte valide e porta con sé etichetta e tipo', () => {
    const r = validaRisposte(MODULO, { n: ' Mario ', e: 'm@x.it', s: 'Mattina', m: ['A', 'C'], v: '4', q: '3,5' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.risposte).toEqual([
      { id: 'n', label: 'Nome', kind: 'nome', value: 'Mario' },
      { id: 'e', label: 'Email', kind: 'email', value: 'm@x.it' },
      { id: 's', label: 'Sessione', kind: 'scelta', value: 'Mattina' },
      { id: 'm', label: 'Interessi', kind: 'multipla', value: ['A', 'C'] },
      { id: 'v', label: 'Voto', kind: 'stelle', value: 4 },
      { id: 'q', label: 'Quanti', kind: 'numero', value: 3.5 },
    ]);
  });

  it('segnala obbligatori mancanti, email sbagliata e opzioni inventate', () => {
    const r = validaRisposte(MODULO, { e: 'non-email', s: 'Sera', m: ['Z'], v: '9' });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errori).sort()).toEqual(['e', 'm', 'n', 's', 'v']);
  });

  it('una sola casella spuntata arriva come stringa e diventa elenco', () => {
    const r = validaRisposte(MODULO, { n: 'A', e: 'a@b.it', s: 'Mattina', m: 'B' });
    expect(r.ok && r.risposte.find((x) => x.id === 'm')?.value).toEqual(['B']);
  });

  it('rifiuta un invio vuoto anche senza obbligatori', () => {
    const r = validaRisposte({ fields: [{ id: 'a', kind: 'testo', label: 'A' }] }, {});
    expect(r.ok).toBe(false);
  });

  it('rispostaComeTesto unisce gli elenchi', () => {
    expect(rispostaComeTesto(['A', 'B'])).toBe('A, B');
    expect(rispostaComeTesto(4)).toBe('4');
  });
});

describe('renderDenqrForm', () => {
  it('scappa il titolo e include tutti i campi con il loro nome', () => {
    const r = renderDenqrForm(MODULO, { actionUrl: 'https://qr.denqr.com/abc/risposta' });
    expect(r.body).toContain('Iscrizione &lt;workshop&gt;');
    expect(r.body).not.toContain('<workshop>');
    for (const id of ['n', 'e', 's', 'm', 'v', 'q']) expect(r.body).toContain(`name="f_${id}"`);
    expect(r.body).toContain('action="https://qr.denqr.com/abc/risposta"');
    expect(r.body).toContain('name="sito"');
  });

  it('il documento completo è una pagina HTML con lo script di invio', () => {
    const html = denqrFormDocument(MODULO, { actionUrl: '/x' });
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('fetch(form.action');
  });
});

describe('schema denqrform', () => {
  it('rifiuta una scelta senza opzioni e un modulo senza domande', () => {
    expect(() => parsePayload('denqrform', { title: 'T', fields: [{ id: 'a', kind: 'scelta', label: 'X', options: [] }] })).toThrow();
    expect(() => parsePayload('denqrform', { title: 'T', fields: [{ id: 'a', kind: 'sezione', label: 'X' }] })).toThrow();
  });
  it('accetta un modulo valido', () => {
    const d = parsePayload('denqrform', MODULO) as unknown as DenqrFormData;
    expect(d.fields).toHaveLength(7);
  });
});
