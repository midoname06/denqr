import { describe, expect, it } from 'vitest';
import { renderDenqrPage, type DenqrPageData } from '../src/denqr-page.js';

const pagina = {
  template: 'minimal',
  name: '',
  blocks: [
    { id: '1', kind: 'booking', label: '', value: 'https://esempio.it', enabled: true },
    { id: '2', kind: 'whatsapp', label: '', value: '+39 333 1234567', enabled: true },
    { id: '3', kind: 'website', label: 'Il mio sito', value: 'https://esempio.it', enabled: true },
  ],
} as unknown as DenqrPageData;

/* Pulsanti senza testo: l'etichetta predefinita segue la lingua; quella scritta dall'utente resta. */
describe('pulsanti predefiniti della DenQr Page', () => {
  it('in tedesco', () => {
    const { body } = renderDenqrPage(pagina, { imageUrl: (v) => v, lang: 'de' });
    expect(body).toContain('Jetzt buchen');
    expect(body).toContain('Schreib mir auf WhatsApp');
    expect(body).toContain('Il mio sito');
    expect(body).toContain('Deine Seite');
  });

  it('in italiano senza lingua', () => {
    const { body } = renderDenqrPage(pagina, { imageUrl: (v) => v });
    expect(body).toContain('Prenota ora');
    expect(body).toContain('Scrivimi su WhatsApp');
  });
});

import { renderDenqrForm, type DenqrFormData } from '../src/denqr-form.js';

describe('segnaposto predefiniti del modulo', () => {
  const modulo = { title: 'X', fields: [{ id: 'n', kind: 'nome', label: '' }] } as unknown as DenqrFormData;
  it('nella lingua del modulo', () => {
    expect(renderDenqrForm({ ...modulo, lang: 'de' }, { actionUrl: '#' }).body).toContain('Anna Schmidt');
    expect(renderDenqrForm(modulo, { actionUrl: '#' }).body).toContain('Mario Rossi');
  });
});
