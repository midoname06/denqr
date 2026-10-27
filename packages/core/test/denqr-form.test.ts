import { describe, expect, it } from 'vitest';
import { Entitlements, esitoQuizHtml, traduciEtichettaPredefinita, parsePlanFeatures, denqrFormDocument, valutaQuiz, parsePayload, renderDenqrForm, rispostaComeTesto, validaRisposte, type DenqrFormData } from '../src/index.js';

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

describe('limite di moduli per piano', () => {
  const base = {
    dynamic_qr_limit: 12, static_qr_limit: null, scans_per_dynamic_qr: null, analytics_retention_days: 90, download_formats: ['png'],
    folders: true, templates: true, bulk: true, api: true, password_protection: false, expiration: true, smart_url: false, utm: true,
    geofencing: false, white_label: false, custom_domain: false, integrations: false, scan_alerts: false, sso_ready: false,
    team_seats: 1, storage_bytes: 1, file_upload_max_bytes: 1, bulk_batch_limit: 1, api_rate_limit_per_min: 1, webhooks: false,
  };
  const piano = (limite: number | null, usati: number) =>
    Entitlements.from({
      planCode: 'x',
      planName: 'Starter',
      features: parsePlanFeatures({ ...base, denqr_form: true, denqr_form_limit: limite }),
      usage: { denqr_form_limit: usati },
    } as never);
  it('Starter: il primo modulo passa, il secondo no', () => {
    expect(() => piano(1, 0).assertQuota('denqr_form_limit')).not.toThrow();
    expect(() => piano(1, 1).assertQuota('denqr_form_limit')).toThrow(/limite di 1 moduli DenQr Form/);
  });
  it('Pro: cinque moduli, il sesto no', () => {
    expect(() => piano(5, 4).assertQuota('denqr_form_limit')).not.toThrow();
    expect(() => piano(5, 5).assertQuota('denqr_form_limit')).toThrow();
  });
  it('null = illimitati; senza la chiave il limite è 0', () => {
    expect(() => piano(null, 999).assertQuota('denqr_form_limit')).not.toThrow();
    expect(parsePlanFeatures(base).denqr_form_limit).toBe(0);
  });
});

describe('limite di pagine DenQr Page per piano', () => {
  const base = {
    dynamic_qr_limit: 12, static_qr_limit: null, scans_per_dynamic_qr: null, analytics_retention_days: 90, download_formats: ['png'],
    folders: true, templates: true, bulk: true, api: true, password_protection: false, expiration: true, smart_url: false, utm: true,
    geofencing: false, white_label: false, custom_domain: false, integrations: false, scan_alerts: false, sso_ready: false,
    team_seats: 1, storage_bytes: 1, file_upload_max_bytes: 1, bulk_batch_limit: 1, api_rate_limit_per_min: 1, webhooks: false,
  };
  const piano = (limite: number | null, usate: number) =>
    Entitlements.from({
      planCode: 'x',
      planName: 'Starter',
      features: parsePlanFeatures({ ...base, denqr_page: true, denqr_page_limit: limite }),
      usage: { denqr_page_limit: usate },
    } as never);
  it('Starter: cinque pagine, la sesta no', () => {
    expect(() => piano(5, 4).assertQuota('denqr_page_limit')).not.toThrow();
    expect(() => piano(5, 5).assertQuota('denqr_page_limit')).toThrow(/limite di 5 pagine DenQr Page/);
  });
  it('Pro: dieci pagine, l’undicesima no', () => {
    expect(() => piano(10, 9).assertQuota('denqr_page_limit')).not.toThrow();
    expect(() => piano(10, 10).assertQuota('denqr_page_limit')).toThrow();
  });
  it('null = illimitate; senza la chiave il limite è 0', () => {
    expect(() => piano(null, 999).assertQuota('denqr_page_limit')).not.toThrow();
    expect(parsePlanFeatures(base).denqr_page_limit).toBe(0);
  });
});

describe('quiz con punteggio', () => {
  const quiz: DenqrFormData = {
    title: 'Test',
    quiz: true,
    quizPass: 60,
    quizShowCorrect: true,
    fields: [
      { id: 'a', kind: 'scelta', label: 'Capitale d’Italia?', options: ['Roma', 'Milano'], correct: ['Roma'], points: 2 },
      { id: 'b', kind: 'multipla', label: 'Colori della bandiera', options: ['Verde', 'Bianco', 'Rosso', 'Blu'], correct: ['Verde', 'Bianco', 'Rosso'], points: 3 },
      { id: 'c', kind: 'testo', label: 'Il tuo nome' },
    ],
  };

  it('somma i punti solo delle risposte esatte', () => {
    const e = valutaQuiz(quiz, [{ id: 'a', value: 'Roma' }, { id: 'b', value: ['Verde', 'Bianco'] }])!;
    expect(e).toMatchObject({ punti: 2, totale: 5, percentuale: 40, superato: false });
    expect(e.dettaglio.find((d) => d.id === 'b')).toMatchObject({ giusta: false, corretta: ['Verde', 'Bianco', 'Rosso'] });
  });

  it('la scelta multipla vale solo se è giusta per intero', () => {
    const e = valutaQuiz(quiz, [{ id: 'a', value: 'Roma' }, { id: 'b', value: ['Rosso', 'Verde', 'Bianco'] }])!;
    expect(e).toMatchObject({ punti: 5, totale: 5, percentuale: 100, superato: true });
    expect(valutaQuiz(quiz, [{ id: 'b', value: ['Verde', 'Bianco', 'Rosso', 'Blu'] }])!.punti).toBe(0);
  });

  it('senza risposta data la domanda è sbagliata, senza soglia non c’è verdetto', () => {
    expect(valutaQuiz(quiz, [])!.punti).toBe(0);
    expect(valutaQuiz({ ...quiz, quizPass: 0 }, [{ id: 'a', value: 'Roma' }])!.superato).toBeNull();
  });

  it('non è un quiz se è spento o non ha risposte giuste', () => {
    expect(valutaQuiz({ ...quiz, quiz: false }, [])).toBeNull();
    expect(valutaQuiz({ ...quiz, fields: [{ id: 'a', kind: 'scelta', label: 'x', options: ['1'], correct: [] }] }, [])).toBeNull();
  });

  it('non rivela le risposte giuste se non richiesto', () => {
    const e = valutaQuiz({ ...quiz, quizShowCorrect: false }, [{ id: 'a', value: 'Milano' }])!;
    expect(JSON.stringify(e)).not.toContain('Roma');
  });

  it('la pagina pubblica non contiene mai le risposte giuste', () => {
    const html = denqrFormDocument(quiz, { actionUrl: '/x/risposta' });
    expect(html).not.toContain('correct');
    expect(html).toContain('df-esito');
  });

  it('il risultato in HTML esce con testo sicuro', () => {
    const html = esitoQuizHtml({ quizShowResult: true, quizShowCorrect: true, quizPassText: '<b>Bravo</b>' }, valutaQuiz(quiz, [{ id: 'a', value: 'Roma' }, { id: 'b', value: ['Verde', 'Bianco', 'Rosso'] }])!);
    expect(html).toContain('5<small> / 5');
    expect(html).toContain('&lt;b&gt;Bravo');
  });

  it('lo schema accetta e ripulisce notifiche e quiz', () => {
    const ok = parsePayload('denqrform', { ...quiz, notify: true, notifyTo: 'a@b.it' });
    expect(ok).toMatchObject({ notify: true, notifyTo: 'a@b.it', quiz: true });
    expect(() => parsePayload('denqrform', { ...quiz, notifyTo: 'non-una-email' })).toThrow();
  });
});

describe('lingua del modulo', () => {
  it('pulsante, ringraziamento ed errori seguono la lingua', () => {
    const html = denqrFormDocument({ ...MODULO, lang: 'en' }, { actionUrl: '/x' });
    expect(html).toContain('lang="en"');
    expect(html).toContain('>Submit<');
    expect(html).toContain('Thank you!');
    const r = validaRisposte({ ...MODULO, lang: 'fr' }, {});
    expect(r.ok === false && r.errori.n).toBe('Ce champ est obligatoire.');
  });

  it('di default è italiano, e il testo scritto dall’utente non si tocca', () => {
    expect(denqrFormDocument(MODULO, { actionUrl: '/x' })).toContain('>Invia<');
    expect(denqrFormDocument({ ...MODULO, lang: 'en', submitLabel: 'Prenota' }, { actionUrl: '/x' })).toContain('>Prenota<');
  });

  it('traduce solo le etichette predefinite', () => {
    expect(traduciEtichettaPredefinita('email', 'Email', 'de')).toBe('E-Mail');
    expect(traduciEtichettaPredefinita('nome', 'Nome e cognome', 'en')).toBe('Full name');
    expect(traduciEtichettaPredefinita('nome', 'Full name', 'it')).toBe('Nome e cognome');
    expect(traduciEtichettaPredefinita('email', 'La tua mail aziendale', 'en')).toBeNull();
  });
});

describe('testo della fascia', () => {
  it('allineamento, grandezza e colore del titolo', () => {
    const html = denqrFormDocument({ ...MODULO, headerAlign: 'sinistra', headerSize: 'grande', headerText: 'scuro', headerColor: '#163300' }, { actionUrl: '/x' });
    expect(html).toContain('text-align:left');
    expect(html).toContain('font-size:36px');
    expect(html).toMatch(/\.df-testa \{[^}]*color:#0E0F0C/);
  });
  it('colore libero del testo, solo se è un colore valido', () => {
    const html = denqrFormDocument({ ...MODULO, headerText: '#FDE68A', headerColor: '#163300' }, { actionUrl: '/x' });
    expect(html).toMatch(/\.df-testa \{[^}]*color:#FDE68A/);
    const sporco = denqrFormDocument({ ...MODULO, headerText: 'red;}body{display:none', headerColor: '#163300' }, { actionUrl: '/x' });
    expect(sporco).not.toContain('red;}body');
  });
  it('di default centrato, medio, automatico', () => {
    const html = denqrFormDocument(MODULO, { actionUrl: '/x' });
    expect(html).toContain('text-align:center');
    expect(html).toContain('font-size:28px');
  });
});

describe('chiusura del modulo', async () => {
  const { moduloChiuso, denqrFormChiusoDocument } = await import('../src/index.js');
  it('chiuso solo dopo la data scelta', () => {
    const ora = new Date('2026-11-01T10:00:00Z');
    expect(moduloChiuso({ closesAt: '' }, ora)).toBe(false);
    expect(moduloChiuso({ closesAt: '2026-11-01T11:00:00Z' }, ora)).toBe(false);
    expect(moduloChiuso({ closesAt: '2026-11-01T09:59:00Z' }, ora)).toBe(true);
    expect(moduloChiuso({ closesAt: 'non-una-data' }, ora)).toBe(false);
  });
  it('chiusura a mano e motivo', async () => {
    const { motivoChiusura } = await import('../src/index.js');
    const ora = new Date('2026-11-01T10:00:00Z');
    expect(motivoChiusura({ closed: true, closesAt: '' }, ora)).toBe('manuale');
    expect(motivoChiusura({ closed: true, closesAt: '2026-11-01T09:00:00Z' }, ora)).toBe('manuale');
    expect(motivoChiusura({ closesAt: '2026-11-01T09:00:00Z' }, ora)).toBe('scadenza');
    expect(motivoChiusura({ closesAt: '2026-12-01T09:00:00Z' }, ora)).toBeNull();
    expect(moduloChiuso({ closed: true }, ora)).toBe(true);
  });
  it('pagina con il messaggio del proprietario o quello predefinito nella lingua del modulo', () => {
    const mio = denqrFormChiusoDocument({ ...MODULO, closedTitle: 'Sondaggio chiuso', closedText: 'Grazie a chi ha risposto.' }, {});
    expect(mio).toContain('Sondaggio chiuso');
    expect(mio).toContain('Grazie a chi ha risposto.');
    const en = denqrFormChiusoDocument({ ...MODULO, lang: 'en' }, {});
    expect(en).toContain('Form closed');
  });
  it('la data di chiusura si salva solo se valida', () => {
    const base = { ...MODULO };
    expect((parsePayload('denqrform', { ...base, closesAt: '2026-12-31T22:59:00.000Z' }) as DenqrFormData).closesAt).toBe('2026-12-31T22:59:00.000Z');
    expect((parsePayload('denqrform', { ...base, closesAt: 'domani' }) as DenqrFormData).closesAt).toBe('');
  });
});
