import { describe, expect, it } from 'vitest';
import type { DenqrFormData, DenqrPageData } from '@qrv/core';
import { moduloDenqr, paginaDenqr } from '../src/pages/hosted/index.js';

const pagina: DenqrPageData = { template: 'minimal', name: 'Bar Sol', phone: '+34 600 000 000', blocks: [] } as DenqrPageData;
const modulo: DenqrFormData = { title: 'Reserva', fields: [{ id: 'n', kind: 'nome', label: 'Nombre', required: true }] } as DenqrFormData;

/* Le scritte fisse delle pagine pubbliche seguono la lingua dell'account del proprietario. */
describe('lingua delle pagine pubbliche', () => {
  it('DenQr Page in spagnolo', () => {
    const html = paginaDenqr(pagina, 'abc1234', undefined, 'es');
    expect(html).toContain('<html lang="es">');
    expect(html).toContain('Guardar contacto');
    expect(html).not.toContain('Salva contatto');
  });

  it('senza lingua resta in italiano', () => {
    const html = paginaDenqr(pagina, 'abc1234');
    expect(html).toContain('<html lang="it">');
    expect(html).toContain('Salva contatto');
  });

  it('un modulo senza lingua salvata prende quella del proprietario', () => {
    expect(moduloDenqr(modulo, 'abc1234', undefined, null, 'de')).toContain('Senden');
  });

  it('la lingua scelta nel modulo vince su quella del proprietario', () => {
    expect(moduloDenqr({ ...modulo, lang: 'fr' }, 'abc1234', undefined, null, 'de')).toContain('Envoyer');
  });
});
