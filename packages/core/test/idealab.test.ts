import { describe, expect, it } from 'vitest';
import { estrattoIdea, getPlugin, idealabComeModulo, idealabDocument, idealabImpostazioni, idealabPerVisitatore, linguaIdeaLab, parsePayload, validaIdea } from '../src/index.js';

describe('DenQr IdeaLab', () => {
  const lab = { title: 'Idee per la mensa', description: 'Cosa cambieresti?' };

  it('è un tipo ospitato, solo dinamico; i laboratori vecchi prendono le impostazioni di default', () => {
    const p = getPlugin('idealab');
    expect(p.hostedPage).toBe(true);
    expect(p.supportsStatic).toBe(false);
    expect(parsePayload('idealab', { title: ' Lab ' })).toMatchObject({
      title: 'Lab',
      description: '',
      lang: 'it',
      allowAnonymous: true,
      showEmail: true,
      showPhone: false,
      requireEmail: false,
      categoriesEnabled: false,
      categories: [],
      voting: false,
      autoPublish: true,
      confirmEmail: true,
      approvalEmail: true,
      rejectionEmail: false,
    });
  });

  it('le categorie si puliscono: niente vuote, doppioni o spazi in eccesso', () => {
    expect(parsePayload('idealab', { title: 'Lab', categories: [' Mensa ', '', 'mensa', 'Spazi  comuni'] })).toMatchObject({ categories: ['Mensa', 'Spazi comuni'] });
  });

  it('la pagina ha titolo, descrizione, campi, interruttore anonimo e messaggio di grazie', () => {
    const html = idealabDocument(lab, { actionUrl: 'https://qr.example/abc/idea' });
    expect(html).toContain('Idee per la mensa');
    expect(html).toContain('Cosa cambieresti?');
    expect(html).toContain('Nome (facoltativo)');
    expect(html).toContain('Email (facoltativa)');
    expect(html).toContain('Titolo idea');
    expect(html).toContain('Descrizione idea');
    expect(html).toContain('Invia idea in forma anonima');
    expect(html).toContain('Voglio ricevere aggiornamenti sulla mia idea via email.');
    expect(html).toContain('Invia idea');
    expect(html).toContain('Grazie!');
    expect(html).toContain('La tua idea è stata inviata.');
    expect(html).toContain('action="https://qr.example/abc/idea"');
    /* Senza indirizzi della community (anteprima) la sezione non c'è. */
    expect(html).not.toContain('il-community"');
  });

  it('i campi seguono le impostazioni del proprietario', () => {
    const ids = (d: Parameters<typeof idealabComeModulo>[0]) => idealabComeModulo(d).fields.map((f) => f.id);
    expect(ids(lab)).toEqual(['anonimo', 'nome', 'email', 'titolo', 'descrizione', 'aggiornamenti']);
    expect(ids({ ...lab, allowAnonymous: false, showEmail: false, showPhone: true, categoriesEnabled: true, categories: ['Menu'] })).toEqual(['nome', 'telefono', 'titolo', 'categoria', 'descrizione']);
    /* Nessuna email attiva: la casella del consenso non si mostra. */
    expect(ids({ ...lab, confirmEmail: false, approvalEmail: false, rejectionEmail: false })).not.toContain('aggiornamenti');
    /* Categorie attive ma nessuna scritta: niente tendina vuota. */
    expect(ids({ ...lab, categoriesEnabled: true, categories: [] })).not.toContain('categoria');
  });

  it('la pagina con la community ha la sezione e gli indirizzi per leggerla e votare', () => {
    const html = idealabDocument(lab, { actionUrl: '/abc/idea', communityUrl: '/abc/community', votoUrl: '/abc/voto' });
    expect(html).toContain('Idee della community');
    expect(html).toContain('"/abc/community"');
    expect(html).toContain('"/abc/voto"');
  });

  it('titolo e descrizione obbligatori; contatti e consenso salvati', () => {
    const ko = validaIdea(lab, { nome: 'Ada' });
    expect(ko.ok).toBe(false);
    if (!ko.ok) expect(Object.keys(ko.errori).sort()).toEqual(['descrizione', 'titolo']);

    const ok = validaIdea(lab, { titolo: ' Più verdura ', descrizione: 'Un buffet di insalate' });
    expect(ok).toEqual({
      ok: true,
      idea: { name: null, email: null, phone: null, category: null, anonymous: false, wantsUpdates: false, title: 'Più verdura', description: 'Un buffet di insalate' },
    });

    const conContatti = validaIdea(lab, {
      nome: 'Ada',
      email: ' Ada@Example.com ',
      titolo: 'Idea',
      descrizione: 'Testo',
      aggiornamenti: ['Voglio ricevere aggiornamenti sulla mia idea via email.'],
    });
    expect(conContatti.ok && conContatti.idea).toMatchObject({ name: 'Ada', email: 'ada@example.com', wantsUpdates: true, anonymous: false });

    /* Il consenso senza email non vale. */
    const senzaEmail = validaIdea(lab, { titolo: 'Idea', descrizione: 'Testo', aggiornamenti: ['Voglio ricevere aggiornamenti sulla mia idea via email.'] });
    expect(senzaEmail.ok && senzaEmail.idea.wantsUpdates).toBe(false);

    const emailSbagliata = validaIdea(lab, { email: 'non-una-email', titolo: 'Idea', descrizione: 'Testo' });
    expect(emailSbagliata.ok).toBe(false);
  });

  it('invio anonimo: nessun dato identificativo salvato, email obbligatoria ignorata', () => {
    const d = { ...lab, requireEmail: true, showPhone: true };
    expect(validaIdea(d, { titolo: 'Idea', descrizione: 'Testo' }).ok).toBe(false);
    const anonima = validaIdea(d, {
      anonimo: ['Invia idea in forma anonima'],
      nome: 'Ada',
      email: 'ada@example.com',
      telefono: '+39 333 1234567',
      aggiornamenti: ['Voglio ricevere aggiornamenti sulla mia idea via email.'],
      titolo: 'Idea',
      descrizione: 'Testo',
    });
    expect(anonima).toEqual({
      ok: true,
      idea: { name: null, email: null, phone: null, category: null, anonymous: true, wantsUpdates: false, title: 'Idea', description: 'Testo' },
    });
    /* Anonimato spento dal proprietario: la richiesta non basta a nascondere i dati, e l'email resta obbligatoria. */
    expect(validaIdea({ ...d, allowAnonymous: false }, { anonimo: ['x'], titolo: 'Idea', descrizione: 'Testo' }).ok).toBe(false);
  });

  it('categoria obbligatoria e solo tra quelle del laboratorio', () => {
    const d = { ...lab, categoriesEnabled: true, categories: ['Menu', 'Orari'] };
    expect(validaIdea(d, { titolo: 'Idea', descrizione: 'Testo' }).ok).toBe(false);
    expect(validaIdea(d, { titolo: 'Idea', descrizione: 'Testo', categoria: 'Altro' }).ok).toBe(false);
    const ok = validaIdea(d, { titolo: 'Idea', descrizione: 'Testo', categoria: 'Orari' });
    expect(ok.ok && ok.idea.category).toBe('Orari');
  });

  it('impostazioni: email obbligatoria solo se il campo si vede', () => {
    expect(idealabImpostazioni({ showEmail: false, requireEmail: true }).requireEmail).toBe(false);
  });

  it('testi fissi nella lingua del laboratorio', () => {
    const m = idealabComeModulo({ ...lab, lang: 'en', allowAnonymous: false, showEmail: false });
    expect(m.submitLabel).toBe('Send idea');
    expect(m.fields.map((f) => f.label)).toEqual(['Name (optional)', 'Idea title', 'Idea description']);
  });

  it('estratto delle descrizioni lunghe', () => {
    expect(estrattoIdea('breve')).toBe('breve');
    const lungo = estrattoIdea('parola '.repeat(80), 50);
    expect(lungo.length).toBeLessThanOrEqual(51);
    expect(lungo.endsWith('…')).toBe(true);
  });

  it('lingua automatica: decide il paese del visitatore, poi il browser, poi l’inglese', () => {
    const base = { ...lab, lang: 'it' as const };
    /* Dalla Francia in francese, anche con il telefono in inglese. */
    expect(linguaIdeaLab(base, { paese: 'FR', acceptLanguage: 'en-US' })).toBe('fr');
    expect(linguaIdeaLab(base, { paese: 'de' })).toBe('de');
    expect(linguaIdeaLab(base, { paese: 'MX' })).toBe('es');
    /* Paesi con più lingue: vince quella del browser se è del paese. */
    expect(linguaIdeaLab(base, { paese: 'CH', acceptLanguage: 'fr-CH,fr;q=0.9' })).toBe('fr');
    expect(linguaIdeaLab(base, { paese: 'CH', acceptLanguage: 'en-US' })).toBe('de');
    expect(linguaIdeaLab(base, { paese: 'CA', acceptLanguage: 'fr-CA' })).toBe('fr');
    /* Paese fuori elenco o sconosciuto: browser, poi inglese. */
    expect(linguaIdeaLab(base, { paese: 'JP', acceptLanguage: 'ja-JP,es;q=0.5' })).toBe('es');
    expect(linguaIdeaLab(base, { paese: 'JP', acceptLanguage: 'ja-JP' })).toBe('en');
    expect(linguaIdeaLab(base, {})).toBe('en');
    /* Lingua scelta a mano: quella e basta. */
    expect(linguaIdeaLab({ ...base, autoLang: false }, { paese: 'FR', acceptLanguage: 'fr-FR' })).toBe('it');

    const html = idealabDocument(idealabPerVisitatore(base, { paese: 'FR' }), { actionUrl: '/x/idea' });
    expect(html).toContain('<html lang="fr">');
    expect(html).toContain('Envoyer l’idée');
    /* Il testo del proprietario resta com'è. */
    expect(html).toContain('Idee per la mensa');

    /* Errori di validazione nella stessa lingua della pagina. */
    const ko = validaIdea(idealabPerVisitatore(base, { paese: 'GB' }), {});
    const koEn = validaIdea({ ...lab, lang: 'en' }, {});
    expect(!ko.ok && !koEn.ok && ko.errori.titolo === koEn.errori.titolo).toBe(true);
  });

  it('anteprima della community in dashboard: idee d’esempio senza leggere né inviare nulla', () => {
    const html = idealabDocument({ ...lab, voting: true }, {
      actionUrl: '#',
      anteprima: true,
      communityAnteprima: { voting: true, idee: [{ id: 'a', titolo: 'Idea esempio', estratto: 'Testo', categoria: null, voti: 3, votata: false }] },
    });
    expect(html).toContain('Idee della community');
    expect(html).toContain('"esempio":{"voting":true');
    expect(html).toContain('Idea esempio');
  });
});
