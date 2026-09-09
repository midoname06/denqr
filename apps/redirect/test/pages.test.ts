import { describe, expect, it } from 'vitest';
import { passwordPage, expiredPage, pausedPage, notFoundPage, scanLimitPage, notStartedPage } from '../src/pages/states.js';

describe('pagine pubbliche del redirect', () => {
  it('la pagina password include il form e il codice corretto', () => {
    const html = passwordPage('AbCd12x');
    expect(html).toContain('action="/AbCd12x"');
    expect(html).toContain('type="password"');
  });

  it('mostra il messaggio di errore quando fornito', () => {
    const html = passwordPage('AbCd12x', 'Password non corretta. Riprova.');
    expect(html).toContain('Password non corretta. Riprova.');
  });

  it('esegue l’escape dell’input nella pagina password (anti-XSS)', () => {
    const html = passwordPage('"><script>alert(1)</script>');
    expect(html).not.toContain('<script>alert(1)</script>');
  });

  it.each([
    ['expired', expiredPage],
    ['paused', pausedPage],
    ['not-found', notFoundPage],
    ['scan-limit', scanLimitPage],
    ['not-started', notStartedPage],
  ])('la pagina %s è HTML ben formato con il brand', (_name, fn) => {
    const html = fn();
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('QR');
    expect(html).toContain('</html>');
  });
});
