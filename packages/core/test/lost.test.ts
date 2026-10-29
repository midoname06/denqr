import { describe, expect, it } from 'vitest';
import { getPlugin, limitiLost, lostDocument, lostEntroIlPiano, lostFuoriPiano, parsePayload, parsePlanFeatures, validaMessaggioLost, type LostData } from '../src/index.js';

const oggetto: LostData = { nome: 'Chiavi di casa', categoria: 'chiavi', descrizione: 'Portachiavi rosso', stato: 'sicuro', notify: true, notifyTo: 'privata@esempio.it', lang: 'it' };
const opts = { inviaUrl: '/x/lost/messaggio', firmaHref: 'https://denqr.com', privacyHref: 'https://denqr.com/privacy' };

describe('DenQr Lost', () => {
  it('è un tipo ospitato solo dinamico; lo schema pulisce foto, categoria ed email', () => {
    const p = getPlugin('denqrlost');
    expect(p.hostedPage).toBe(true);
    expect(p.supportsStatic).toBe(false);
    const d = parsePayload('denqrlost', { nome: ' Zaino ', categoria: 'astronave', foto: 'javascript:alert(1)', stato: 'boh' });
    expect(d).toMatchObject({ nome: 'Zaino', categoria: 'altro', foto: '', stato: 'sicuro', notify: true });
    expect(() => parsePayload('denqrlost', { nome: '' })).toThrow();
    expect(() => parsePayload('denqrlost', { nome: 'A', notifyTo: 'non-email' })).toThrow();
  });

  it('la pagina pubblica non contiene mai l’email per le notifiche', () => {
    const html = lostDocument(oggetto, opts);
    expect(html).toContain('Chiavi di casa');
    expect(html).toContain('Hai trovato questo oggetto?');
    expect(html).toContain('Avvisa il proprietario');
    expect(html).not.toContain('privata@esempio.it');
    expect(html).not.toContain('notifyTo');
    expect(html).toContain('utm_medium=lost');
  });

  it('avviso per oggetto smarrito o ritrovato; testi nella lingua della pagina; niente HTML iniettato', () => {
    expect(lostDocument({ ...oggetto, stato: 'smarrito' }, opts)).toContain('Oggetto smarrito');
    expect(lostDocument({ ...oggetto, stato: 'ritrovato' }, opts)).toContain('Già ritrovato');
    expect(lostDocument({ ...oggetto, lang: 'en' }, opts)).toContain('Did you find this item?');
    const html = lostDocument({ ...oggetto, nome: '<script>alert(1)</script>' }, opts);
    expect(html).not.toContain('<script>alert(1)');
  });

  it('marchio nascosto solo sui piani che lo includono', () => {
    const base = {
      dynamic_qr_limit: 3, static_qr_limit: null, scans_per_dynamic_qr: 1, analytics_retention_days: 30, download_formats: ['png'], folders: false, templates: false, bulk: false, api: false,
      password_protection: false, expiration: false, smart_url: false, utm: false, geofencing: false, white_label: false, custom_domain: false, integrations: false, scan_alerts: false,
      sso_ready: false, team_seats: 1, storage_bytes: 1, file_upload_max_bytes: 1, bulk_batch_limit: 0, api_rate_limit_per_min: 0, api_requests_per_month: 0,
    };
    const free = limitiLost(parsePlanFeatures(base));
    expect(free).toEqual({ oggetti: 1, emailMese: 5, senzaMarchio: false });
    expect(lostFuoriPiano({ hideBranding: true }, free)).toEqual({ motivo: 'marchio' });
    expect(lostEntroIlPiano({ ...oggetto, hideBranding: true }, free).hideBranding).toBe(false);
    const pro = limitiLost(parsePlanFeatures({ ...base, lost_limit: 25, lost_emails_per_month: 300, lost_hide_branding: true }));
    expect(lostDocument(lostEntroIlPiano({ ...oggetto, hideBranding: true }, pro), opts)).not.toContain('utm_medium=lost');
  });

  it('valida e pulisce i messaggi', () => {
    expect(validaMessaggioLost({ messaggio: '' })).toMatchObject({ ok: false, errori: { messaggio: 'Scrivi un messaggio.' } });
    expect(validaMessaggioLost({ messaggio: 'Ciao', email: 'sbagliata' })).toMatchObject({ ok: false, errori: { email: expect.any(String) } });
    expect(validaMessaggioLost({ messaggio: 'x'.repeat(2001) })).toMatchObject({ ok: false });
    expect(validaMessaggioLost({ messaggio: 'http://a.it http://b.it http://c.it http://d.it' })).toMatchObject({ ok: false });
    const ok = validaMessaggioLost({ messaggio: '  Ho trovato\u0000 le chiavi​  ', nome: ' Luca\nRossi ', email: ' LUCA@Esempio.IT ' });
    expect(ok).toEqual({ ok: true, messaggio: { nome: 'Luca Rossi', email: 'luca@esempio.it', testo: 'Ho trovato le chiavi' } });
    expect(validaMessaggioLost({ messaggio: '' }, 'de')).toMatchObject({ ok: false, errori: { messaggio: 'Schreib eine Nachricht.' } });
  });
});
