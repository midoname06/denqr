import { describe, expect, it } from 'vitest';
import { getPlugin, limitiVote, parsePayload, parsePlanFeatures, riepilogoVoti, risultatiPubblici, statoVoto, stesseOpzioni, validaVoto, voteDocument, voteEntroIlPiano, voteFuoriPiano, type VoteData } from '../src/index.js';

const voto: VoteData = {
  titolo: 'Pranzo di squadra',
  domanda: 'Dove andiamo venerdì?',
  opzioni: [
    { id: 'a', testo: 'Pizzeria' },
    { id: 'b', testo: 'Sushi' },
    { id: 'c', testo: 'Trattoria' },
  ],
  stato: 'attiva',
  anonimo: true,
  votoUnico: true,
  risultati: 'dopo_voto',
  lang: 'it',
};
const opts = { votaUrl: '/x/voto', risultatiUrl: '/x/voto/risultati', codiceUrl: '/x/voto/codice', gettone: 'g', firmaHref: 'https://denqr.com' };
const base = {
  dynamic_qr_limit: 3, static_qr_limit: null, scans_per_dynamic_qr: 1, analytics_retention_days: 30, download_formats: ['png'], folders: false, templates: false, bulk: false, api: false,
  password_protection: false, expiration: false, smart_url: false, utm: false, geofencing: false, white_label: false, custom_domain: false, integrations: false, scan_alerts: false,
  sso_ready: false, team_seats: 1, storage_bytes: 1, file_upload_max_bytes: 1, bulk_batch_limit: 0, api_rate_limit_per_min: 0, api_requests_per_month: 0,
};

describe('DenQr Vote', () => {
  it('è un tipo ospitato solo dinamico; lo schema controlla risposte e stato', () => {
    const p = getPlugin('denqrvote');
    expect(p.hostedPage).toBe(true);
    expect(p.supportsStatic).toBe(false);
    expect(() => parsePayload('denqrvote', { ...voto, opzioni: [{ id: 'a', testo: 'Solo una' }] })).toThrow();
    expect(() => parsePayload('denqrvote', { ...voto, opzioni: Array.from({ length: 16 }, (_, i) => ({ id: `o${i}`, testo: `R${i}` })) })).toThrow();
    const d = parsePayload('denqrvote', { ...voto, stato: 'boh', risultati: 'x', chiusura: 'non è una data' });
    expect(d).toMatchObject({ stato: 'bozza', risultati: 'dopo_voto', chiusura: '' });
  });

  it('stato effettivo e visibilità dei risultati', () => {
    const passata = new Date(Date.now() - 1000).toISOString();
    expect(statoVoto({ stato: 'attiva', chiusura: passata })).toBe('chiusa');
    expect(statoVoto({ stato: 'bozza', chiusura: passata })).toBe('bozza');
    expect(risultatiPubblici({ risultati: 'alla_chiusura', stato: 'attiva' })).toBe(false);
    expect(risultatiPubblici({ risultati: 'alla_chiusura', stato: 'chiusa' })).toBe(true);
    expect(risultatiPubblici({ risultati: 'mai', stato: 'chiusa' })).toBe(false);
    expect(stesseOpzioni(voto.opzioni, [...voto.opzioni])).toBe(true);
    expect(stesseOpzioni(voto.opzioni, [{ id: 'a', testo: 'Pizzeria' }, { id: 'b', testo: 'Ramen' }, { id: 'c', testo: 'Trattoria' }])).toBe(false);
  });

  it('percentuali intere che sommano a 100 e risposta in testa', () => {
    const r = riepilogoVoti(voto.opzioni, { a: 1, b: 1, c: 1 });
    expect(r.totale).toBe(3);
    expect(r.opzioni.reduce((s, o) => s + o.percentuale, 0)).toBe(100);
    expect(riepilogoVoti(voto.opzioni, { a: 5, b: 2 }).inTesta).toEqual(['a']);
    expect(riepilogoVoti(voto.opzioni, {}).inTesta).toEqual([]);
    expect(r.inTesta).toEqual([]);
    expect(riepilogoVoti(voto.opzioni, { a: 2, b: 2 }).inTesta).toEqual(['a', 'b']);
  });

  it('valida il voto: risposta esistente, nome se non anonimo, email e codice se verificato', () => {
    expect(validaVoto(voto, { opzione: 'z' })).toMatchObject({ ok: false, errori: { opzione: expect.any(String) } });
    expect(validaVoto(voto, { opzione: 'b', nome: 'Ignorato' })).toEqual({ ok: true, voto: { opzione: 'b', nome: null, email: null, codice: null } });
    expect(validaVoto({ ...voto, anonimo: false }, { opzione: 'b' })).toMatchObject({ ok: false, errori: { nome: expect.any(String) } });
    expect(validaVoto({ ...voto, verificato: true }, { opzione: 'b', email: 'a@b.it', codice: '12' })).toMatchObject({ ok: false, errori: { codice: expect.any(String) } });
    expect(validaVoto({ ...voto, verificato: true }, { opzione: 'b', email: 'A@B.it', codice: '123 456' })).toMatchObject({ ok: true, voto: { email: 'a@b.it', codice: '123456' } });
  });

  it('pagina pubblica: domanda e risposte, stati chiusi, niente HTML iniettato, marchio secondo il piano', () => {
    const html = voteDocument(voto, opts);
    expect(html).toContain('Dove andiamo venerdì?');
    expect(html).toContain('Conferma voto');
    expect(html).toContain('utm_medium=vote');
    expect(voteDocument({ ...voto, stato: 'pausa' }, opts)).toContain('Votazione in pausa');
    expect(voteDocument({ ...voto, stato: 'bozza' }, opts)).not.toContain('id="vt-conferma"');
    expect(voteDocument({ ...voto, titolo: '<img src=x onerror=alert(1)>' }, opts)).not.toContain('<img src=x');
    const free = limitiVote(parsePlanFeatures(base));
    expect(free).toMatchObject({ votazioni: 1, opzioni: 4, votiMese: 50, schermoIntero: false, csv: false, senzaMarchio: false });
    expect(voteFuoriPiano({ ...voto, opzioni: Array.from({ length: 5 }, (_, i) => ({ id: `o${i}`, testo: `R${i}` })) }, free)).toEqual({ motivo: 'opzioni', limite: 4 });
    expect(voteEntroIlPiano({ ...voto, hideBranding: true }, free).hideBranding).toBe(false);
    const pro = limitiVote(parsePlanFeatures({ ...base, vote_limit: 20, vote_options_limit: 15, vote_votes_per_month: 5000, vote_fullscreen: true, vote_csv_export: true, vote_hide_branding: true }));
    expect(voteDocument(voteEntroIlPiano({ ...voto, hideBranding: true }, pro), opts)).not.toContain('utm_medium=vote');
  });
});
