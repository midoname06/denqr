import { describe, expect, it } from 'vitest';
import { FORM_LINGUE, emailDiEsempio, renderDenqrForm, type DenqrFormData } from '../src/denqr-form.js';
import { renderDenqrPage, type DenqrPageData } from '../src/denqr-page.js';
import { linguaVisitatore } from '../src/idealab.js';
import { lostSchema, lostTesti } from '../src/lost.js';
import { quizSchema, quizTesti } from '../src/quiz.js';
import { voteSchema, voteTesti } from '../src/vote.js';
import { firmaDenqr } from '../src/firma-denqr.js';

/* Il portoghese (Brasile) è la sesta lingua delle pagine ospitate: non deve ricadere sull'italiano. */
describe('pagine ospitate in portoghese', () => {
  it('è tra le lingue dei moduli e dei sistemi ospitati', () => {
    expect(FORM_LINGUE.pt).toBe('Português');
    for (const schema of [voteSchema, quizSchema, lostSchema]) expect(schema.shape.lang.parse('pt')).toBe('pt');
  });

  it('testi fissi in portoghese', () => {
    expect(voteTesti('pt').conferma).toBe('Confirmar voto');
    expect(quizTesti('pt').inizia).toBe('Começar o quiz');
    expect(lostTesti('pt').invia).toBe('Avisar o dono');
  });

  it('dal Brasile e dal Portogallo la lingua automatica è il portoghese', () => {
    expect(linguaVisitatore(true, 'it', { paese: 'BR' })).toBe('pt');
    expect(linguaVisitatore(true, 'it', { paese: 'PT' })).toBe('pt');
    expect(linguaVisitatore(true, 'it', { acceptLanguage: 'pt-BR,pt;q=0.9' })).toBe('pt');
    expect(linguaVisitatore(false, 'pt')).toBe('pt');
  });

  it('email di esempio nella lingua della pagina', () => {
    expect(emailDiEsempio('pt')).toBe('nome@exemplo.com.br');
    expect(emailDiEsempio('it')).toBe('nome@esempio.it');
  });

  it('DenQr Page, modulo e badge in portoghese', () => {
    const pagina = { template: 'minimal', name: '', blocks: [{ id: '1', kind: 'booking', label: '', value: 'https://x.com', enabled: true }] } as unknown as DenqrPageData;
    const { body } = renderDenqrPage(pagina, { imageUrl: (v) => v, lang: 'pt' });
    expect(body).toContain('Reserve agora');
    const modulo = { title: 'X', fields: [{ id: 'n', kind: 'nome', label: '' }] } as unknown as DenqrFormData;
    const form = renderDenqrForm({ ...modulo, lang: 'pt' }, { actionUrl: '#' }).body;
    expect(form).toContain('Mariana Souza');
    expect(form).toContain('Enviar');
    expect(firmaDenqr({ href: 'https://denqr.com', lang: 'pt', origine: 'form' })).toContain('https://denqr.com/pt?');
  });
});
