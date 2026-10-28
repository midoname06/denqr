import { describe, expect, it } from 'vitest';
import { getPlugin, idealabComeModulo, idealabDocument, parsePayload, validaIdea } from '../src/index.js';

describe('DenQr IdeaLab', () => {
  const lab = { title: 'Idee per la mensa', description: 'Cosa cambieresti?' };

  it('è un tipo ospitato, solo dinamico', () => {
    const p = getPlugin('idealab');
    expect(p.hostedPage).toBe(true);
    expect(p.supportsStatic).toBe(false);
    expect(parsePayload('idealab', { title: ' Lab ' })).toMatchObject({ title: 'Lab', description: '', lang: 'it' });
  });

  it('la pagina ha titolo, descrizione, i tre campi e il messaggio di grazie', () => {
    const html = idealabDocument(lab, { actionUrl: 'https://qr.example/abc/idea' });
    expect(html).toContain('Idee per la mensa');
    expect(html).toContain('Cosa cambieresti?');
    expect(html).toContain('Nome (facoltativo)');
    expect(html).toContain('Titolo idea');
    expect(html).toContain('Descrizione idea');
    expect(html).toContain('Invia idea');
    expect(html).toContain('Grazie!');
    expect(html).toContain('La tua idea è stata inviata.');
    expect(html).toContain('action="https://qr.example/abc/idea"');
  });

  it('nome facoltativo, titolo e descrizione obbligatori', () => {
    const ko = validaIdea(lab, { nome: 'Ada' });
    expect(ko.ok).toBe(false);
    if (!ko.ok) expect(Object.keys(ko.errori).sort()).toEqual(['descrizione', 'titolo']);

    const ok = validaIdea(lab, { titolo: ' Più verdura ', descrizione: 'Un buffet di insalate' });
    expect(ok).toEqual({ ok: true, idea: { name: null, title: 'Più verdura', description: 'Un buffet di insalate' } });
  });

  it('testi fissi nella lingua del laboratorio', () => {
    const m = idealabComeModulo({ ...lab, lang: 'en' });
    expect(m.submitLabel).toBe('Send idea');
    expect(m.fields.map((f) => f.label)).toEqual(['Name (optional)', 'Idea title', 'Idea description']);
  });
});
