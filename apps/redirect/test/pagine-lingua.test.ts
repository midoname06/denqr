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

  it('DenQr Page e modulo in portoghese', () => {
    const html = paginaDenqr(pagina, 'abc1234', undefined, 'pt');
    expect(html).toContain('<html lang="pt">');
    expect(html).toContain('Salvar contato');
    expect(moduloDenqr(modulo, 'abc1234', undefined, null, 'pt')).toContain('Enviar');
  });

  it('la lingua scelta nel modulo vince su quella del proprietario', () => {
    expect(moduloDenqr({ ...modulo, lang: 'fr' }, 'abc1234', undefined, null, 'de')).toContain('Envoyer');
  });
});

describe('lingua delle pagine dei QR', () => {
  it('stati del QR nella lingua del proprietario', async () => {
    const { expiredPage, passwordPage, notFoundPage } = await import('../src/pages/states.js');
    expect(expiredPage('es')).toContain('Este código QR ha caducado');
    expect(expiredPage('es')).toContain('<html lang="es">');
    expect(passwordPage('abc', 'Password non corretta. Riprova.', 'de')).toContain('Falsches Passwort');
    expect(notFoundPage()).toContain('QR&nbsp;Code non trovato');
    expect(expiredPage('pt')).toContain('Este QR&nbsp;Code venceu');
    expect(expiredPage('pt')).toContain('<html lang="pt">');
  });

  it('lingua del browser per i codici inesistenti', async () => {
    const { linguaBrowser } = await import('../src/lingua.js');
    expect(linguaBrowser('fr-FR,fr;q=0.9,en;q=0.8')).toBe('fr');
    expect(linguaBrowser('pt-BR,pt;q=0.9')).toBe('pt');
    expect(linguaBrowser('ja-JP,ja;q=0.9')).toBe('it');
  });

  it('pagina di passaggio del piano Free in inglese', async () => {
    const { brandingPage } = await import('../src/pages/branding.js');
    const html = brandingPage('https://esempio.it', 'https://denqr.com', 'en');
    expect(html).toContain('Taking you to your destination');
    expect(html).toContain('continue here');
  });

  it('evento con date nella lingua della pagina', async () => {
    const { eventPage } = await import('../src/pages/hosted/event.js');
    const html = eventPage({ title: 'Cena', start: '2026-11-07T19:00:00Z', end: '', place: '', description: '', url: '' } as never, { icsUrl: '#' }, 'fr');
    expect(html).toContain('Ajouter au calendrier');
    expect(html).toContain('samedi');
  });
});

describe('modulo chiuso e QR eliminato', async () => {
  const { eliminatoPage, sitoNellaLingua } = await import('../src/pages/states.js');
  it('il modulo dopo la data di chiusura mostra solo il messaggio', () => {
    const html = moduloDenqr({ ...modulo, closesAt: '2020-01-01T00:00:00.000Z', closedTitle: 'Inscripciones cerradas' }, 'abc1234', undefined, null, 'es');
    expect(html).toContain('Inscripciones cerradas');
    expect(html).not.toContain('/abc1234/risposta');
  });
  it('il modulo prima della chiusura resta compilabile', () => {
    const html = moduloDenqr({ ...modulo, closesAt: '2999-01-01T00:00:00.000Z' }, 'abc1234', undefined, null, 'es');
    expect(html).toContain('/abc1234/risposta');
  });
  it('QR eliminato: sito nella lingua giusta', () => {
    expect(sitoNellaLingua('https://denqr.com', 'it')).toBe('https://denqr.com/');
    expect(sitoNellaLingua('https://denqr.com/', 'en')).toBe('https://denqr.com/en');
    const html = eliminatoPage('https://denqr.com', 'fr');
    expect(html).toContain('<html lang="fr">');
    expect(html).toContain('QR&nbsp;Code supprimé');
    expect(html).toContain('location.replace("https://denqr.com/fr")');
  });
});
