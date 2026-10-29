import { describe, expect, it } from 'vitest';
import { QUIZ_TEMI, coloriTemaQuiz, correggiQuiz, getPlugin, limitiQuiz, parsePayload, parsePlanFeatures, quizDocument, quizEntroIlPiano, quizFuoriPiano, quizPubblico, type QuizData } from '../src/index.js';

const quiz: QuizData = {
  title: 'Capitali',
  description: 'Quante ne sai?',
  lang: 'it',
  pubblicato: true,
  domande: [
    { id: 'q1', tipo: 'multipla', testo: 'Capitale della Francia?', opzioni: ['Lione', 'Parigi', 'Nizza'], corretta: 1 },
    { id: 'q2', tipo: 'vf', testo: 'Roma è la capitale d’Italia.', opzioni: [], corretta: 0 },
    { id: 'q3', tipo: 'multipla', testo: 'Capitale della Spagna?', opzioni: ['Madrid', 'Siviglia'], corretta: 0 },
  ],
};
const opts = { inizioUrl: '/x/quiz/inizio', fineUrl: '/x/quiz/fine', firmaHref: 'https://denqr.com' };

describe('DenQr Quiz', () => {
  it('è un tipo ospitato, solo dinamico; lo schema pulisce e controlla le domande', () => {
    const p = getPlugin('denqrquiz');
    expect(p.hostedPage).toBe(true);
    expect(p.supportsStatic).toBe(false);
    expect(parsePayload('denqrquiz', { title: ' Quiz ' })).toMatchObject({ title: 'Quiz', domande: [], classifica: false, pubblicato: false, autoLang: true });
    /* Vero/falso: le risposte sono fisse, quelle inviate si scartano. */
    expect(parsePayload('denqrquiz', { title: 'Q', domande: [{ id: 'a', tipo: 'vf', testo: 'Sì?', opzioni: ['x', 'y', 'z'], corretta: 1 }] })).toMatchObject({ domande: [{ opzioni: [] }] });
  });

  it('rifiuta domande incomplete: risposte mancanti, giusta fuori dalle opzioni, id doppi', () => {
    const prova = (domande: unknown[]) => () => parsePayload('denqrquiz', { title: 'Q', domande });
    expect(prova([{ id: 'a', tipo: 'multipla', testo: 'Q?', opzioni: ['Solo una'], corretta: 0 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'multipla', testo: 'Q?', opzioni: ['A', ''], corretta: 0 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'multipla', testo: 'Q?', opzioni: ['A', 'B'], corretta: 2 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'multipla', testo: 'Q?', opzioni: ['A', 'B', 'C', 'D', 'E'], corretta: 0 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'vf', testo: 'Q?', corretta: 2 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'multipla', testo: '', opzioni: ['A', 'B'], corretta: 0 }])).toThrow();
    expect(prova([{ id: 'a', tipo: 'vf', testo: 'Q?', corretta: 0 }, { id: 'a', tipo: 'vf', testo: 'R?', corretta: 1 }])).toThrow();
  });

  it('la pagina pubblica non contiene le soluzioni', () => {
    expect(quizPubblico(quiz)).toEqual([
      { id: 'q1', testo: 'Capitale della Francia?', opzioni: ['Lione', 'Parigi', 'Nizza'] },
      { id: 'q2', testo: 'Roma è la capitale d’Italia.', opzioni: ['Vero', 'Falso'] },
      { id: 'q3', testo: 'Capitale della Spagna?', opzioni: ['Madrid', 'Siviglia'] },
    ]);
    const html = quizDocument(quiz, opts);
    expect(html).toContain('Capitali');
    expect(html).toContain('Inizia il quiz');
    expect(html).not.toContain('"corretta"');
    expect(html).toContain('"soluzioni":null');
    /* Solo l'anteprima in dashboard le riceve. */
    expect(quizDocument(quiz, { ...opts, anteprima: true })).toContain('"soluzioni":[1,0,0]');
  });

  it('corregge sul server: un punto per risposta giusta, le risposte assurde contano come sbagliate', () => {
    const e = correggiQuiz(quiz, { q1: 1, q2: 1, q3: 7, extra: 0 });
    expect(e).toMatchObject({ punti: 1, totale: 3, percentuale: 33 });
    expect(e.dettaglio.map((r) => [r.scelta, r.giusta])).toEqual([[1, true], [1, false], [null, false]]);
    expect(correggiQuiz(quiz, 'non un oggetto')).toMatchObject({ punti: 0, totale: 3 });
    expect(correggiQuiz(quiz, { q1: '1' }).dettaglio[0]!.scelta).toBeNull();
  });

  it('bozza: la pagina dice che il quiz non è ancora aperto', () => {
    const html = quizDocument({ ...quiz, pubblicato: false }, opts);
    expect(html).toContain('Quiz non ancora aperto');
    expect(html).not.toContain('Capitale della Francia?');
  });

  it('limiti di piano: domande, classifica e marchio', () => {
    const base = parsePlanFeatures({
      dynamic_qr_limit: 3, static_qr_limit: null, scans_per_dynamic_qr: 1, analytics_retention_days: 30, download_formats: ['png'], folders: false, templates: false, bulk: false, api: false,
      password_protection: false, expiration: false, smart_url: false, utm: false, geofencing: false, white_label: false, custom_domain: false, integrations: false, scan_alerts: false,
      sso_ready: false, team_seats: 1, storage_bytes: 1, file_upload_max_bytes: 1, bulk_batch_limit: 0, api_rate_limit_per_min: 0,
    });
    const free = limitiQuiz(base);
    expect(free).toEqual({ quiz: 1, domande: 5, partecipazioniMese: 30, statisticheComplete: false, senzaMarchio: false });
    const lungo = { ...quiz, classifica: true, hideBranding: true, domande: Array.from({ length: 7 }, (_, i) => ({ id: `d${i}`, tipo: 'vf' as const, testo: `D${i}`, opzioni: [], corretta: 0 })) };
    expect(quizFuoriPiano(lungo, free)).toEqual({ motivo: 'domande', limite: 5 });
    expect(quizFuoriPiano({ ...lungo, domande: lungo.domande.slice(0, 5) }, free)).toEqual({ motivo: 'classifica' });
    const pagina = quizEntroIlPiano(lungo, free);
    expect(pagina.domande).toHaveLength(5);
    expect(pagina.classifica).toBe(false);
    expect(pagina.hideBranding).toBe(false);
    expect(quizDocument(pagina, opts)).toContain('utm_medium=quiz');
    const pro = limitiQuiz(parsePlanFeatures({ ...base, quiz_limit: 10, quiz_questions_limit: 100, quiz_attempts_per_month: 3000, quiz_full_stats: true, quiz_hide_branding: true }));
    expect(quizFuoriPiano(lungo, pro)).toBeNull();
    expect(quizDocument(quizEntroIlPiano(lungo, pro), opts)).not.toContain('utm_medium=quiz');
  });

  it('testi fissi nella lingua della pagina', () => {
    const html = quizDocument({ ...quiz, lang: 'en' }, opts);
    expect(html).toContain('Start the quiz');
    expect(quizPubblico({ ...quiz, lang: 'en' })[1]!.opzioni).toEqual(['True', 'False']);
  });

  it('stili della pagina: lo schema accetta solo quelli noti, la pagina ne usa colori e caratteri', () => {
    expect(parsePayload('denqrquiz', { ...quiz, tema: 'arcade' }).tema).toBe('arcade');
    expect(parsePayload('denqrquiz', { ...quiz, tema: 'inventato' }).tema).toBe('denqr');
    expect(parsePayload('denqrquiz', quiz).tema).toBe('denqr');
    const arcade = quizDocument({ ...quiz, tema: 'arcade' }, opts);
    expect(arcade).toContain('--qz-btn:#FFD23F');
    expect(arcade).toContain('<meta name="theme-color" content="#1B1F4B">');
    expect(arcade).toContain('"soluzioni":null');
    for (const t of QUIZ_TEMI) {
      const c = coloriTemaQuiz(t);
      expect(Object.values(c).every((x) => x && !x.includes('var('))).toBe(true);
      expect(quizDocument({ ...quiz, tema: t }, opts)).not.toContain('var(--qz-undefined');
    }
    expect(coloriTemaQuiz().bottone).toBe('#163300');
  });
});
