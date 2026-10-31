/**
 * DenQr Quiz: un quiz che si apre inquadrando un QR. Il visitatore risponde
 * a una domanda alla volta (scelta multipla o vero/falso), alla fine vede
 * punteggio, percentuale e risposte giuste; se il proprietario la attiva,
 * c'è una classifica.
 *
 * Le soluzioni non lasciano mai il server prima della fine: la pagina
 * pubblica riceve solo testi e opzioni (`quizPubblico`), e il punteggio lo
 * calcola il redirect (`correggiQuiz`) quando arrivano le risposte.
 */

import { z } from 'zod';
import { emailDiEsempio, type FormLang } from './denqr-form.js';
import type { PlanFeatures } from './entitlements.js';
import { FIRMA_DENQR_CSS, firmaDenqr } from './firma-denqr.js';
import { linguaVisitatore } from './idealab.js';
import { cssTestata, testataPulita, testataSchema, type Testata } from './testata.js';

export const QUIZ_LIMITI = { titolo: 120, descrizione: 1000, domande: 200, testoDomanda: 300, opzione: 150, opzioniMin: 2, opzioniMax: 4, nome: 60, email: 200 } as const;

export const QUIZ_TIPI_DOMANDA = ['multipla', 'vf'] as const;
export type TipoDomandaQuiz = (typeof QUIZ_TIPI_DOMANDA)[number];

export interface DomandaQuiz {
  id: string;
  tipo: TipoDomandaQuiz;
  testo: string;
  /** Scelta multipla: 2-4 risposte. Vero/falso: vuoto (le due risposte sono fisse, nella lingua della pagina). */
  opzioni: string[];
  /** Indice della risposta giusta (vero/falso: 0 = vero, 1 = falso). */
  corretta: number;
}

/** Stili grafici della pagina pubblica: `denqr` è quello di sempre, gli altri vengono dai modelli pronti. */
export const QUIZ_TEMI = ['denqr', 'arcade', 'semaforo', 'lavagna', 'notte', 'pastello', 'ufficio'] as const;
export type TemaQuiz = (typeof QUIZ_TEMI)[number];

export interface QuizData {
  title: string;
  description?: string;
  lang?: FormLang;
  /** Testi fissi nella lingua di chi apre la pagina (come DenQr IdeaLab). */
  autoLang?: boolean;
  domande: DomandaQuiz[];
  /** Classifica pubblica dei partecipanti che accettano di comparire. */
  classifica?: boolean;
  /** Pagina senza "Creato con DenQr" (vale solo sui piani che lo includono). */
  hideBranding?: boolean;
  /** Bozza (false): la pagina pubblica dice che il quiz non è ancora aperto. */
  pubblicato?: boolean;
  /** Stile grafico della pagina; assente = `denqr`. */
  tema?: TemaQuiz;
  /** Intestazione personalizzata (sfondo, foto, posizione del testo); assente = quella dello stile. */
  testata?: Testata;
}

const domandaSchema = z
  .object({
    id: z.string().trim().min(1).max(40),
    tipo: z.enum(QUIZ_TIPI_DOMANDA),
    testo: z.string().trim().min(1, 'Scrivi il testo della domanda').max(QUIZ_LIMITI.testoDomanda),
    opzioni: z.array(z.string().trim().max(QUIZ_LIMITI.opzione)).max(QUIZ_LIMITI.opzioniMax).optional().default([]),
    corretta: z.number().int().min(0),
  })
  .transform((d) => (d.tipo === 'vf' ? { ...d, opzioni: [] } : d))
  .superRefine((d, ctx) => {
    if (d.tipo === 'vf') {
      if (d.corretta > 1) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Scegli se la risposta giusta è Vero o Falso' });
      return;
    }
    if (d.opzioni.length < QUIZ_LIMITI.opzioniMin || d.opzioni.some((o) => !o)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Ogni domanda a scelta multipla ha da 2 a 4 risposte, tutte scritte' });
    if (d.corretta >= d.opzioni.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Scegli la risposta giusta' });
  });

/** Schema del payload del QR `denqrquiz` (usato dal plugin del registro). */
export const quizSchema = z.object({
  title: z.string().trim().min(1, 'Dai un titolo al quiz').max(QUIZ_LIMITI.titolo),
  description: z.string().trim().max(QUIZ_LIMITI.descrizione).optional().default(''),
  lang: z.enum(['it', 'en', 'fr', 'de', 'es', 'pt']).optional().default('it').catch('it'),
  autoLang: z.boolean().optional().default(true).catch(true),
  domande: z
    .array(domandaSchema)
    .max(QUIZ_LIMITI.domande)
    .optional()
    .default([])
    .superRefine((lista, ctx) => {
      if (new Set(lista.map((d) => d.id)).size !== lista.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Due domande hanno lo stesso identificativo' });
    }),
  classifica: z.boolean().optional().default(false).catch(false),
  hideBranding: z.boolean().optional().default(false).catch(false),
  pubblicato: z.boolean().optional().default(false).catch(false),
  tema: z.enum(QUIZ_TEMI).optional().default('denqr').catch('denqr'),
  testata: testataSchema,
});

/* ------------------------------------------------------- limiti di piano -- */

export interface QuizLimitiPiano {
  /** Quiz attivi; `null` = illimitati. */
  quiz: number | null;
  /** Domande per quiz; `null` = illimitate. */
  domande: number | null;
  /** Partecipazioni completate al mese, per tutto l'account; `null` = illimitate. */
  partecipazioniMese: number | null;
  /** Classifica e statistiche per domanda. */
  statisticheComplete: boolean;
  senzaMarchio: boolean;
}

export function limitiQuiz(f: Pick<PlanFeatures, 'quiz_limit' | 'quiz_questions_limit' | 'quiz_attempts_per_month' | 'quiz_full_stats' | 'quiz_hide_branding'>): QuizLimitiPiano {
  return {
    quiz: f.quiz_limit,
    domande: f.quiz_questions_limit,
    partecipazioniMese: f.quiz_attempts_per_month,
    statisticheComplete: f.quiz_full_stats,
    senzaMarchio: f.quiz_hide_branding,
  };
}

/** Quando i limiti non si conoscono (configurazione in cache da prima del deploy): quelli del Free. */
export const LIMITI_QUIZ_PRUDENTI: QuizLimitiPiano = { quiz: 1, domande: 5, partecipazioniMese: 30, statisticheComplete: false, senzaMarchio: false };

/**
 * Il quiz come lo consente il piano attuale: dopo un passaggio a un piano
 * inferiore le domande salvate restano tutte (si ritrovano tornando su), ma
 * la pagina pubblica usa solo le prime N, senza classifica se il piano non
 * la include e con il marchio DenQr.
 */
export function quizEntroIlPiano<T extends QuizData>(d: T, l: QuizLimitiPiano): T {
  return {
    ...d,
    domande: l.domande === null ? d.domande : d.domande.slice(0, l.domande),
    classifica: Boolean(d.classifica) && l.statisticheComplete,
    hideBranding: Boolean(d.hideBranding) && l.senzaMarchio,
  };
}

/** Cosa del quiz supera il piano: per rifiutare un salvataggio con un messaggio chiaro. */
export function quizFuoriPiano(d: Partial<QuizData>, l: QuizLimitiPiano): { motivo: 'domande' | 'classifica' | 'marchio'; limite?: number } | null {
  if (l.domande !== null && (d.domande?.length ?? 0) > l.domande) return { motivo: 'domande', limite: l.domande };
  if (d.classifica && !l.statisticheComplete) return { motivo: 'classifica' };
  if (d.hideBranding && !l.senzaMarchio) return { motivo: 'marchio' };
  return null;
}

/* ---------------------------------------------------------------- testi -- */

interface Testi {
  domandeN: string;
  domanda1: string;
  nome: string;
  nomeSegnaposto: string;
  email: string;
  emailAiuto: string;
  anonimo: string;
  inClassifica: string;
  inClassificaAnonimo: string;
  inizia: string;
  domandaDi: string;
  vero: string;
  falso: string;
  indietro: string;
  avanti: string;
  concludi: string;
  invio: string;
  risultato: string;
  giusteDi: string;
  giusta1: string;
  tuaRisposta: string;
  rispostaGiusta: string;
  nessunaRisposta: string;
  classifica: string;
  tu: string;
  anonimoNome: string;
  punti: string;
  tempo: string;
  nonPubblicato: string;
  nonPubblicatoTesto: string;
  emailSbagliata: string;
  rete: string;
  fallito: string;
  troppi: string;
  pieno: string;
  scaduto: string;
  ottimo: string;
  bene: string;
  grazie: string;
}

const TESTI: Record<FormLang, Testi> = {
  it: {
    domandeN: '{n} domande', domanda1: '1 domanda',
    nome: 'Nome (facoltativo)', nomeSegnaposto: 'Come vuoi comparire', email: 'Email (facoltativa)', emailAiuto: 'La vede solo chi ha creato il quiz, non è pubblica.',
    anonimo: 'Partecipa in forma anonima', inClassifica: 'Mostra il mio nome in classifica', inClassificaAnonimo: 'Compari in classifica come “Anonimo”',
    inizia: 'Inizia il quiz', domandaDi: 'Domanda {n} di {t}', vero: 'Vero', falso: 'Falso', indietro: 'Indietro', avanti: 'Avanti', concludi: 'Concludi', invio: 'Calcolo il punteggio…',
    risultato: 'Il tuo risultato', giusteDi: '{n} risposte giuste su {t}', giusta1: '1 risposta giusta su {t}', tuaRisposta: 'La tua risposta', rispostaGiusta: 'Risposta giusta', nessunaRisposta: 'Nessuna risposta',
    classifica: 'Classifica', tu: 'Tu', anonimoNome: 'Anonimo', punti: 'punti', tempo: 'Tempo',
    nonPubblicato: 'Quiz non ancora aperto', nonPubblicatoTesto: 'Chi l’ha creato non l’ha ancora pubblicato. Riprova più tardi.',
    emailSbagliata: 'Scrivi un indirizzo email valido.', rete: 'Connessione assente. Controlla la rete e riprova.', fallito: 'Qualcosa è andato storto. Riprova tra poco.',
    troppi: 'Troppi tentativi in poco tempo. Riprova tra qualche minuto.', pieno: 'Questo quiz ha raggiunto le partecipazioni previste per questo mese. Riprova il mese prossimo.', scaduto: 'Il tempo per questo tentativo è scaduto: ricomincia il quiz.',
    ottimo: 'Ottimo lavoro!', bene: 'Bel risultato!', grazie: 'Grazie per aver partecipato!',
  },
  en: {
    domandeN: '{n} questions', domanda1: '1 question',
    nome: 'Name (optional)', nomeSegnaposto: 'How you want to appear', email: 'Email (optional)', emailAiuto: 'Only the quiz creator sees it, it’s not public.',
    anonimo: 'Take part anonymously', inClassifica: 'Show my name on the leaderboard', inClassificaAnonimo: 'Appear on the leaderboard as “Anonymous”',
    inizia: 'Start the quiz', domandaDi: 'Question {n} of {t}', vero: 'True', falso: 'False', indietro: 'Back', avanti: 'Next', concludi: 'Finish', invio: 'Calculating your score…',
    risultato: 'Your result', giusteDi: '{n} correct answers out of {t}', giusta1: '1 correct answer out of {t}', tuaRisposta: 'Your answer', rispostaGiusta: 'Correct answer', nessunaRisposta: 'No answer',
    classifica: 'Leaderboard', tu: 'You', anonimoNome: 'Anonymous', punti: 'points', tempo: 'Time',
    nonPubblicato: 'Quiz not open yet', nonPubblicatoTesto: 'The creator hasn’t published it yet. Please try again later.',
    emailSbagliata: 'Enter a valid email address.', rete: 'No connection. Check your network and try again.', fallito: 'Something went wrong. Please try again shortly.',
    troppi: 'Too many attempts in a short time. Please try again in a few minutes.', pieno: 'This quiz has reached its participations for this month. Please try again next month.', scaduto: 'The time for this attempt has run out: start the quiz again.',
    ottimo: 'Great job!', bene: 'Nice result!', grazie: 'Thanks for taking part!',
  },
  fr: {
    domandeN: '{n} questions', domanda1: '1 question',
    nome: 'Nom (facultatif)', nomeSegnaposto: 'Comment vous voulez apparaître', email: 'E-mail (facultatif)', emailAiuto: 'Seul le créateur du quiz le voit, il n’est pas public.',
    anonimo: 'Participer de façon anonyme', inClassifica: 'Afficher mon nom dans le classement', inClassificaAnonimo: 'Apparaître dans le classement comme « Anonyme »',
    inizia: 'Commencer le quiz', domandaDi: 'Question {n} sur {t}', vero: 'Vrai', falso: 'Faux', indietro: 'Retour', avanti: 'Suivant', concludi: 'Terminer', invio: 'Calcul du score…',
    risultato: 'Votre résultat', giusteDi: '{n} bonnes réponses sur {t}', giusta1: '1 bonne réponse sur {t}', tuaRisposta: 'Votre réponse', rispostaGiusta: 'Bonne réponse', nessunaRisposta: 'Aucune réponse',
    classifica: 'Classement', tu: 'Vous', anonimoNome: 'Anonyme', punti: 'points', tempo: 'Temps',
    nonPubblicato: 'Quiz pas encore ouvert', nonPubblicatoTesto: 'Son créateur ne l’a pas encore publié. Réessayez plus tard.',
    emailSbagliata: 'Saisissez une adresse e-mail valide.', rete: 'Pas de connexion. Vérifiez votre réseau et réessayez.', fallito: 'Un problème est survenu. Réessayez dans un instant.',
    troppi: 'Trop de tentatives en peu de temps. Réessayez dans quelques minutes.', pieno: 'Ce quiz a atteint les participations prévues pour ce mois. Réessayez le mois prochain.', scaduto: 'Le temps de cette tentative est écoulé : recommencez le quiz.',
    ottimo: 'Excellent travail !', bene: 'Beau résultat !', grazie: 'Merci d’avoir participé !',
  },
  de: {
    domandeN: '{n} Fragen', domanda1: '1 Frage',
    nome: 'Name (optional)', nomeSegnaposto: 'Wie Sie erscheinen möchten', email: 'E-Mail (optional)', emailAiuto: 'Nur die Person, die das Quiz erstellt hat, sieht sie. Sie ist nicht öffentlich.',
    anonimo: 'Anonym teilnehmen', inClassifica: 'Meinen Namen in der Rangliste zeigen', inClassificaAnonimo: 'In der Rangliste als „Anonym“ erscheinen',
    inizia: 'Quiz starten', domandaDi: 'Frage {n} von {t}', vero: 'Wahr', falso: 'Falsch', indietro: 'Zurück', avanti: 'Weiter', concludi: 'Abschließen', invio: 'Punktzahl wird berechnet…',
    risultato: 'Ihr Ergebnis', giusteDi: '{n} richtige Antworten von {t}', giusta1: '1 richtige Antwort von {t}', tuaRisposta: 'Ihre Antwort', rispostaGiusta: 'Richtige Antwort', nessunaRisposta: 'Keine Antwort',
    classifica: 'Rangliste', tu: 'Sie', anonimoNome: 'Anonym', punti: 'Punkte', tempo: 'Zeit',
    nonPubblicato: 'Quiz noch nicht geöffnet', nonPubblicatoTesto: 'Es wurde noch nicht veröffentlicht. Bitte später erneut versuchen.',
    emailSbagliata: 'Geben Sie eine gültige E-Mail-Adresse ein.', rete: 'Keine Verbindung. Prüfen Sie Ihr Netzwerk und versuchen Sie es erneut.', fallito: 'Etwas ist schiefgelaufen. Bitte gleich noch einmal versuchen.',
    troppi: 'Zu viele Versuche in kurzer Zeit. Bitte in ein paar Minuten erneut versuchen.', pieno: 'Dieses Quiz hat die Teilnahmen für diesen Monat erreicht. Bitte nächsten Monat erneut versuchen.', scaduto: 'Die Zeit für diesen Versuch ist abgelaufen: Starten Sie das Quiz neu.',
    ottimo: 'Großartig!', bene: 'Schönes Ergebnis!', grazie: 'Danke fürs Mitmachen!',
  },
  es: {
    domandeN: '{n} preguntas', domanda1: '1 pregunta',
    nome: 'Nombre (opcional)', nomeSegnaposto: 'Cómo quieres aparecer', email: 'Email (opcional)', emailAiuto: 'Solo lo ve quien ha creado el quiz, no es público.',
    anonimo: 'Participar de forma anónima', inClassifica: 'Mostrar mi nombre en la clasificación', inClassificaAnonimo: 'Aparecer en la clasificación como “Anónimo”',
    inizia: 'Empezar el quiz', domandaDi: 'Pregunta {n} de {t}', vero: 'Verdadero', falso: 'Falso', indietro: 'Atrás', avanti: 'Siguiente', concludi: 'Terminar', invio: 'Calculando la puntuación…',
    risultato: 'Tu resultado', giusteDi: '{n} respuestas correctas de {t}', giusta1: '1 respuesta correcta de {t}', tuaRisposta: 'Tu respuesta', rispostaGiusta: 'Respuesta correcta', nessunaRisposta: 'Sin respuesta',
    classifica: 'Clasificación', tu: 'Tú', anonimoNome: 'Anónimo', punti: 'puntos', tempo: 'Tiempo',
    nonPubblicato: 'Quiz todavía no abierto', nonPubblicatoTesto: 'Quien lo ha creado aún no lo ha publicado. Inténtalo más tarde.',
    emailSbagliata: 'Escribe una dirección de email válida.', rete: 'Sin conexión. Revisa tu red e inténtalo de nuevo.', fallito: 'Algo ha ido mal. Inténtalo de nuevo en un momento.',
    troppi: 'Demasiados intentos en poco tiempo. Inténtalo en unos minutos.', pieno: 'Este quiz ha alcanzado las participaciones previstas para este mes. Inténtalo el mes que viene.', scaduto: 'El tiempo de este intento ha terminado: vuelve a empezar el quiz.',
    ottimo: '¡Excelente!', bene: '¡Buen resultado!', grazie: '¡Gracias por participar!',
  },
  pt: {
    domandeN: '{n} perguntas', domanda1: '1 pergunta',
    nome: 'Nome (opcional)', nomeSegnaposto: 'Como você quer aparecer', email: 'E-mail (opcional)', emailAiuto: 'Só quem criou o quiz vê, não é público.',
    anonimo: 'Participar de forma anônima', inClassifica: 'Mostrar o meu nome no ranking', inClassificaAnonimo: 'Aparecer no ranking como “Anônimo”',
    inizia: 'Começar o quiz', domandaDi: 'Pergunta {n} de {t}', vero: 'Verdadeiro', falso: 'Falso', indietro: 'Voltar', avanti: 'Próxima', concludi: 'Concluir', invio: 'Calculando a pontuação…',
    risultato: 'Seu resultado', giusteDi: '{n} respostas certas de {t}', giusta1: '1 resposta certa de {t}', tuaRisposta: 'Sua resposta', rispostaGiusta: 'Resposta certa', nessunaRisposta: 'Sem resposta',
    classifica: 'Ranking', tu: 'Você', anonimoNome: 'Anônimo', punti: 'pontos', tempo: 'Tempo',
    nonPubblicato: 'Quiz ainda não aberto', nonPubblicatoTesto: 'Quem o criou ainda não o publicou. Tente mais tarde.',
    emailSbagliata: 'Digite um e-mail válido.', rete: 'Sem conexão. Verifique a internet e tente de novo.', fallito: 'Algo deu errado. Tente de novo em instantes.',
    troppi: 'Tentativas demais em pouco tempo. Tente de novo em alguns minutos.', pieno: 'Este quiz atingiu as participações previstas para este mês. Tente no mês que vem.', scaduto: 'O tempo desta tentativa acabou: comece o quiz de novo.',
    ottimo: 'Excelente!', bene: 'Bom resultado!', grazie: 'Obrigado por participar!',
  },
};

const lingua = (l?: string): FormLang => (l && l in TESTI ? (l as FormLang) : 'it');
export const quizTesti = (lang?: string): Testi => TESTI[lingua(lang)];

/** Il quiz con i testi fissi nella lingua di chi lo apre (stessa regola di DenQr IdeaLab). */
export function quizPerVisitatore<T extends QuizData>(d: T, visitatore: { paese?: string | null; acceptLanguage?: string | null }): T {
  return { ...d, lang: linguaVisitatore(d.autoLang !== false, d.lang, visitatore) };
}

/* ------------------------------------------------------ pubblico e voto -- */

/** Le risposte di una domanda come le vede il visitatore (vero/falso nella sua lingua). */
export function opzioniDomanda(d: DomandaQuiz, lang?: string): string[] {
  const t = quizTesti(lang);
  return d.tipo === 'vf' ? [t.vero, t.falso] : d.opzioni;
}

export interface DomandaPubblica {
  id: string;
  testo: string;
  opzioni: string[];
}

/** Il quiz senza soluzioni: l'unica forma che arriva al browser di chi partecipa. */
export function quizPubblico(d: QuizData): DomandaPubblica[] {
  return d.domande.map((q) => ({ id: q.id, testo: q.testo, opzioni: opzioniDomanda(q, d.lang) }));
}

export interface RispostaCorretta {
  id: string;
  testo: string;
  opzioni: string[];
  /** Indice scelto dal visitatore; `null` se non ha risposto. */
  scelta: number | null;
  corretta: number;
  giusta: boolean;
}

export interface EsitoQuizDenqr {
  punti: number;
  totale: number;
  /** 0-100, intero. */
  percentuale: number;
  dettaglio: RispostaCorretta[];
}

/**
 * Corregge le risposte (sul server). Ogni domanda vale un punto; una
 * risposta assente o fuori dalle opzioni conta come sbagliata. `risposte`
 * arriva dal browser: si legge solo l'indice scelto per gli id del quiz.
 */
export function correggiQuiz(d: QuizData, risposte: unknown): EsitoQuizDenqr {
  const date = risposte && typeof risposte === 'object' && !Array.isArray(risposte) ? (risposte as Record<string, unknown>) : {};
  const dettaglio = d.domande.map((q) => {
    const opzioni = opzioniDomanda(q, d.lang);
    const grezza = date[q.id];
    const scelta = typeof grezza === 'number' && Number.isInteger(grezza) && grezza >= 0 && grezza < opzioni.length ? grezza : null;
    return { id: q.id, testo: q.testo, opzioni, scelta, corretta: q.corretta, giusta: scelta === q.corretta };
  });
  const punti = dettaglio.filter((r) => r.giusta).length;
  const totale = dettaglio.length;
  return { punti, totale, percentuale: totale ? Math.round((punti / totale) * 100) : 0, dettaglio };
}

/** "1:05" (minuti:secondi) per la classifica. */
export function durataQuiz(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* --------------------------------------------------------------- pagina -- */

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const ICONA_QUIZ = "<path d='M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3'/><path d='M12 17h.01'/><circle cx='12' cy='12' r='10'/>";
const svgUri = (path: string, colore: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${colore}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${path}</svg>`)}")`;


/* ---------------------------------------------------------------- temi -- */

/**
 * Ogni tema è un insieme di variabili CSS più qualche decorazione disegnata
 * solo con CSS (nessuna immagine esterna): la struttura della pagina resta la
 * stessa, cambiano colori, forme e carattere dei titoli.
 */
interface StileTema {
  /** Colore della barra del browser sul telefono. */
  barra: string;
  /** Colore dell'icona in testata e del suo fondo. */
  icona: [colore: string, fondo: string];
  v: Record<string, string>;
  extra?: string;
}

const BASE_TEMA: Record<string, string> = {
  bg: '#E8EBE6',
  testa: '#163300',
  'testa-testo': '#fff',
  pri: '#163300',
  'pri-testo': '#fff',
  btn: 'var(--qz-pri)',
  'btn-testo': 'var(--qz-pri-testo)',
  acc: '#9FE870',
  barra: 'var(--qz-acc)',
  'chip-fondo': 'color-mix(in srgb,var(--qz-acc) 18%,transparent)',
  'chip-testo': 'var(--qz-acc)',
  titoli: 'inherit',
  'titoli-domanda': 'inherit',
  spaziatura: '-0.02em',
  maiuscolo: 'none',
  raggio: '28px',
  'raggio-scelta': '16px',
  'raggio-bottone': '999px',
  'raggio-barra': '999px',
  bordo: '0',
  ombra: '0 24px 60px -32px rgba(14,15,12,.35)',
  'scelta-bordo': '1.5px solid #d9dcd5',
  'scelta-ombra': 'none',
  'bottone-bordo': '0',
  'bottone-ombra': 'none',
};

const PIXEL = "'Courier New',ui-monospace,SFMono-Regular,Menlo,monospace";
const GESSO = "'Chalkboard SE','Marker Felt','Comic Sans MS','Segoe Print',cursive";

const TEMI: Record<TemaQuiz, StileTema> = {
  denqr: { barra: '#E8EBE6', icona: ['#9FE870', 'rgba(255,255,255,.14)'], v: {} },
  /* Sala giochi anni '80: blu notte a quadretti, bordi neri spessi, ombre piene, scritte a blocchi. */
  arcade: {
    barra: '#1B1F4B',
    icona: ['#FFD23F', 'rgba(14,15,12,.35)'],
    v: {
      bg: 'linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px) 0 0/26px 26px,#1B1F4B',
      testa: '#3B5BFF radial-gradient(#fff 1.4px,transparent 1.6px) 0 0/30px 30px',
      pri: '#0E0F0C', 'pri-testo': '#FFD23F', btn: '#FFD23F', 'btn-testo': '#0E0F0C', acc: '#FFD23F',
      barra: 'repeating-linear-gradient(90deg,#FF4D6D 0 14px,transparent 14px 18px)',
      'chip-fondo': '#0E0F0C', 'chip-testo': '#FFD23F',
      titoli: PIXEL, 'titoli-domanda': PIXEL, spaziatura: '.04em', maiuscolo: 'uppercase',
      raggio: '10px', 'raggio-scelta': '6px', 'raggio-bottone': '6px', 'raggio-barra': '0',
      bordo: '4px solid #0E0F0C', ombra: '10px 10px 0 #0E0F0C',
      'scelta-bordo': '3px solid #0E0F0C', 'scelta-ombra': '3px 3px 0 #0E0F0C',
      'bottone-bordo': '3px solid #0E0F0C', 'bottone-ombra': '4px 4px 0 #0E0F0C',
    },
    extra: `.qz-testa { border-bottom:4px solid #0E0F0C; } .qz-scelta[aria-pressed="true"] { background:#FFF6CC; } .qz-testa h1 { text-shadow:3px 3px 0 #0E0F0C; } .qz-classifica { box-shadow:8px 8px 0 #0E0F0C; }`,
  },
  /* Strada al tramonto: semaforo in testata, strisce pedonali sotto, barra dal rosso al verde. */
  semaforo: {
    barra: '#FBE3D3',
    icona: ['#fff', 'transparent'],
    v: {
      bg: 'linear-gradient(180deg,#FBE3D3 0%,#F7D3C4 55%,#E7DAD6 100%)',
      testa: '#2E2A3B', pri: '#2E2A3B', acc: '#3DD66B',
      barra: 'linear-gradient(90deg,#FF5A4E,#FFC83D,#3DD66B)',
      'chip-fondo': 'rgba(61,214,107,.16)', 'chip-testo': '#7BEA9C',
      raggio: '24px', 'raggio-scelta': '14px',
    },
    extra: `.qz-testa { padding-bottom:40px; }
  .qz-testa::before { width:132px; height:44px; border-radius:22px; background:radial-gradient(circle at 24px 50%,#FF5A4E 11px,transparent 12px),radial-gradient(circle at 66px 50%,#FFC83D 11px,transparent 12px),radial-gradient(circle at 108px 50%,#3DD66B 11px,transparent 12px),#1A1724; box-shadow:inset 0 0 0 3px #46405A; }
  .qz-testa::after { content:''; position:absolute; left:0; right:0; bottom:0; height:12px; background:repeating-linear-gradient(90deg,#fff 0 22px,#2E2A3B 22px 38px); opacity:.9; }`,
  },
  /* Aula: quaderno a quadretti intorno, lavagna verde con la mensola di legno, titoli col gesso. */
  lavagna: {
    barra: '#F6F3EA',
    icona: ['#F7D94C', 'rgba(255,255,255,.1)'],
    v: {
      bg: 'linear-gradient(#DCE5F1 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,#DCE5F1 1px,transparent 1px) 0 0/22px 22px,#F6F3EA',
      testa: 'radial-gradient(ellipse at 22% 28%,rgba(255,255,255,.1),transparent 55%),radial-gradient(ellipse at 80% 75%,rgba(255,255,255,.07),transparent 50%),#2D4B3C',
      'testa-testo': '#F4F1E6', pri: '#2D4B3C', acc: '#F7D94C',
      'chip-fondo': 'rgba(247,217,76,.16)', 'chip-testo': '#F7D94C',
      titoli: GESSO, spaziatura: '0', raggio: '18px', 'raggio-scelta': '12px',
    },
    extra: `.qz-testa { border-bottom:12px solid #B07A44; box-shadow:inset 0 -3px 0 rgba(0,0,0,.18); } .qz-testa h1 { font-weight:700; }`,
  },
  /* Serata quiz: cielo stellato intorno, testata viola-rosa, dettagli oro. */
  notte: {
    barra: '#0E1433',
    icona: ['#FFD23F', 'rgba(255,255,255,.16)'],
    v: {
      bg: 'radial-gradient(1.5px 1.5px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 32% 72%,#fff,transparent),radial-gradient(1.5px 1.5px at 68% 34%,#fff,transparent),radial-gradient(1px 1px at 86% 82%,#fff,transparent),radial-gradient(1.2px 1.2px at 52% 8%,#fff,transparent),radial-gradient(1px 1px at 92% 22%,#fff,transparent),linear-gradient(160deg,#0E1433 0%,#2A1B5E 100%)',
      testa: 'linear-gradient(135deg,#6D35F2 0%,#C23BD4 55%,#FF4F9A 100%)',
      pri: '#4B23C9', acc: '#FFC93C',
      'chip-fondo': 'rgba(255,255,255,.18)', 'chip-testo': '#FFE9A8',
      ombra: '0 30px 80px -30px rgba(0,0,0,.7)',
    },
    extra: `.qz-testa h1 { font-weight:900; }`,
  },
  /* Pastello: macchie di colore morbide, angoli molto arrotondati, toni menta e pesca. */
  pastello: {
    barra: '#FFF3E4',
    icona: ['#1F3B2D', 'rgba(31,59,45,.1)'],
    v: {
      bg: 'radial-gradient(circle at 8% 12%,#FFD9C7 0 140px,transparent 141px),radial-gradient(circle at 94% 78%,#CDEFE0 0 190px,transparent 191px),radial-gradient(circle at 78% 6%,#FFF0B8 0 80px,transparent 81px),#FFF3E4',
      testa: '#BFE8D4', 'testa-testo': '#1F3B2D', pri: '#1F3B2D', acc: '#FF9E7A',
      'chip-fondo': 'rgba(31,59,45,.1)', 'chip-testo': '#1F3B2D',
      raggio: '34px', 'raggio-scelta': '20px',
      ombra: '0 24px 60px -34px rgba(31,59,45,.4)',
    },
  },
  /* Ufficio: blu deciso, righe sottili in testata, forme pulite. */
  ufficio: {
    barra: '#EEF2F9',
    icona: ['#fff', 'rgba(255,255,255,.16)'],
    v: {
      bg: '#EEF2F9',
      testa: 'repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 2px,transparent 2px 14px),#1D4ED8',
      pri: '#1D4ED8', acc: '#60A5FA',
      'chip-fondo': 'rgba(255,255,255,.16)', 'chip-testo': '#DBEAFE',
      raggio: '20px', 'raggio-scelta': '12px', 'raggio-bottone': '12px',
      ombra: '0 24px 60px -36px rgba(29,78,216,.45)',
    },
  },
};

const temaValido = (t?: string): TemaQuiz => ((QUIZ_TEMI as readonly string[]).includes(t ?? '') ? (t as TemaQuiz) : 'denqr');

/** I colori principali di un tema, per disegnarne il campione in dashboard. */
export function coloriTemaQuiz(tema?: string): { sfondo: string; testa: string; testaTesto: string; accento: string; bottone: string; bottoneTesto: string; titoli: string } {
  const v = { ...BASE_TEMA, ...TEMI[temaValido(tema)].v };
  const r = (x: string): string => (x.startsWith('var(--qz-') ? r(v[x.slice(9, -1)] ?? '') : x);
  return { sfondo: r(v.bg!), testa: r(v.testa!), testaTesto: r(v['testa-testo']!), accento: r(v.acc!), bottone: r(v.btn!), bottoneTesto: r(v['btn-testo']!), titoli: r(v.titoli!) };
}

/** Le variabili e le decorazioni del tema, da mettere dopo il CSS di base. */
function cssTema(tema?: string): string {
  const t = TEMI[temaValido(tema)];
  const v = { ...BASE_TEMA, ...t.v, icona: `${t.icona[1]} ${svgUri(ICONA_QUIZ, t.icona[0])} center/26px no-repeat` };
  return `:root{${Object.entries(v)
    .map(([k, x]) => `--qz-${k}:${x};`)
    .join('')}}${t.extra ?? ''}`;
}

const CSS = `
  *,*::before,*::after { box-sizing:border-box; }
  html,body { margin:0; min-height:100%; }
  body { background:var(--qz-bg); background-attachment:fixed; -webkit-font-smoothing:antialiased; padding-bottom:env(safe-area-inset-bottom); }
  .qz { min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:24px 16px 40px; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0E0F0C; }
  .qz-scheda { width:100%; max-width:640px; background:#fff; border-radius:var(--qz-raggio); border:var(--qz-bordo); box-shadow:var(--qz-ombra); overflow:hidden; animation:qz-su .5s cubic-bezier(.2,.8,.2,1) both; }
  .qz-testa { position:relative; padding:32px 28px 30px; background:var(--qz-testa); color:var(--qz-testa-testo); text-align:center; }
  .qz-testa::before { content:''; display:block; width:52px; height:52px; margin:0 auto 14px; border-radius:16px; background:var(--qz-icona); }
  .qz-testa h1 { margin:0; font-family:var(--qz-titoli); font-size:28px; line-height:1.15; font-weight:800; letter-spacing:var(--qz-spaziatura); text-transform:var(--qz-maiuscolo); text-wrap:balance; }
  .qz-testa p { margin:10px auto 0; max-width:46ch; font-size:16px; line-height:1.55; opacity:.88; white-space:pre-line; }
  .qz-chip { display:inline-block; margin-top:14px; padding:5px 12px; border-radius:999px; background:var(--qz-chip-fondo); color:var(--qz-chip-testo); font-size:13px; font-weight:700; }
  .qz-corpo { padding:26px 28px 30px; }
  .qz-vista[hidden] { display:none; }
  .qz-vista { animation:qz-su .35s cubic-bezier(.2,.8,.2,1) both; }
  .qz-campo { margin-bottom:18px; }
  .qz-campo[hidden] { display:none; }
  .qz-etichetta { display:block; margin:0 0 8px; font-size:16px; font-weight:600; }
  .qz-aiuto { margin:-4px 0 8px; font-size:14px; color:#5e615b; line-height:1.45; }
  .qz-input { width:100%; min-height:50px; padding:12px 14px; border:1.5px solid #d9dcd5; border-radius:14px; background:#fff; font:inherit; font-size:16px; color:#0E0F0C; transition:border-color .2s, box-shadow .2s; -webkit-appearance:none; appearance:none; }
  .qz-input:focus { outline:none; border-color:var(--qz-pri); box-shadow:0 0 0 4px color-mix(in srgb,var(--qz-pri) 15%,transparent); }
  .qz-errore { margin:8px 0 0; font-size:14px; font-weight:600; color:#B42318; }
  .qz-errore[hidden] { display:none; }
  .qz-scelta { display:flex; align-items:center; gap:12px; min-height:56px; padding:12px 16px; margin-bottom:10px; border:var(--qz-scelta-bordo); border-radius:var(--qz-raggio-scelta); box-shadow:var(--qz-scelta-ombra); cursor:pointer; font-size:16px; line-height:1.35; background:#fff; width:100%; text-align:left; font-family:inherit; color:inherit; transition:border-color .2s, background-color .2s, transform .15s; }
  .qz-scelta:hover { border-color:color-mix(in srgb,var(--qz-pri) 50%,transparent); }
  .qz-scelta:active { transform:scale(.99); }
  .qz-scelta[aria-pressed="true"] { border-color:var(--qz-pri); background:color-mix(in srgb,var(--qz-pri) 8%,#fff); }
  .qz-scelta:focus-visible { outline:3px solid color-mix(in srgb,var(--qz-pri) 30%,transparent); outline-offset:2px; }
  .qz-lettera { flex:none; display:flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:calc(var(--qz-raggio-scelta) * .62); background:#f0f1ee; font-weight:800; font-size:14px; transition:background-color .2s, color .2s; }
  .qz-scelta[aria-pressed="true"] .qz-lettera { background:var(--qz-pri); color:var(--qz-pri-testo); }
  .qz-interruttore { display:flex; align-items:center; justify-content:space-between; gap:16px; min-height:56px; padding:10px 16px; margin-bottom:12px; border-radius:16px; background:#f4f6f2; font-weight:600; cursor:pointer; }
  .qz-interruttore input { position:absolute; opacity:0; width:1px; height:1px; }
  .qz-leva { position:relative; flex:none; width:48px; height:28px; border-radius:999px; background:#cfd3ca; transition:background-color .2s; }
  .qz-leva::after { content:''; position:absolute; top:3px; left:3px; width:22px; height:22px; border-radius:999px; background:#fff; box-shadow:0 1px 3px rgba(14,15,12,.3); transition:transform .25s cubic-bezier(.2,.8,.2,1); }
  .qz-interruttore input:checked + .qz-leva { background:var(--qz-pri); }
  .qz-interruttore input:checked + .qz-leva::after { transform:translateX(20px); }
  .qz-interruttore input:focus-visible + .qz-leva { box-shadow:0 0 0 4px color-mix(in srgb,var(--qz-pri) 20%,transparent); }
  .qz-bottone { width:100%; min-height:54px; border:var(--qz-bottone-bordo); border-radius:var(--qz-raggio-bottone); background:var(--qz-btn); color:var(--qz-btn-testo); box-shadow:var(--qz-bottone-ombra); font:inherit; font-size:17px; font-weight:700; cursor:pointer; transition:transform .15s, opacity .2s; }
  .qz-bottone:hover { opacity:.92; } .qz-bottone:active { transform:scale(.99); }
  .qz-bottone:disabled { opacity:.45; cursor:not-allowed; }
  .qz-bottone:focus-visible { outline:3px solid color-mix(in srgb,var(--qz-pri) 35%,transparent); outline-offset:3px; }
  .qz-piede { display:flex; gap:10px; margin-top:8px; }
  .qz-piede .qz-bottone { flex:1; }
  .qz-indietro { flex:none; min-height:54px; padding:0 18px; border:1.5px solid #d9dcd5; border-radius:var(--qz-raggio-bottone); background:#fff; font:inherit; font-size:16px; font-weight:700; color:#0E0F0C; cursor:pointer; }
  .qz-indietro[hidden] { display:none; }
  .qz-avanzamento { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px; font-size:14px; font-weight:700; color:#5e615b; }
  .qz-barra { height:8px; border-radius:var(--qz-raggio-barra); background:#f0f1ee; overflow:hidden; margin-bottom:22px; }
  .qz-barra span { display:block; height:100%; border-radius:var(--qz-raggio-barra); background:var(--qz-barra); transition:width .35s cubic-bezier(.2,.8,.2,1); }
  .qz-domanda { margin:0 0 18px; font-family:var(--qz-titoli-domanda); font-size:21px; line-height:1.35; font-weight:800; letter-spacing:-0.01em; overflow-wrap:anywhere; }
  .qz-attesa { padding:40px 0; text-align:center; font-weight:600; color:#5e615b; }
  .qz-esito { text-align:center; }
  .qz-anello { width:132px; height:132px; margin:4px auto 0; border-radius:999px; display:flex; flex-direction:column; align-items:center; justify-content:center; background:conic-gradient(var(--qz-acc) calc(var(--p) * 1%), #f0f1ee 0); animation:qz-pop .6s cubic-bezier(.2,1.4,.4,1) both; }
  .qz-anello div { width:104px; height:104px; border-radius:999px; background:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .qz-anello b { font-size:34px; line-height:1; letter-spacing:-0.02em; }
  .qz-anello small { margin-top:4px; font-size:14px; font-weight:700; color:#5e615b; }
  .qz-esito h2 { margin:18px 0 4px; font-family:var(--qz-titoli); font-size:24px; font-weight:800; letter-spacing:-0.02em; }
  .qz-esito p { margin:0; color:#3a3d38; }
  .qz-revisione { list-style:none; margin:24px 0 0; padding:0; display:flex; flex-direction:column; gap:10px; text-align:left; }
  .qz-revisione li { padding:14px 16px; border-radius:16px; background:#f4f6f2; animation:qz-su .4s cubic-bezier(.2,.8,.2,1) both; }
  .qz-revisione h3 { margin:0; font-size:16px; line-height:1.4; display:flex; gap:8px; overflow-wrap:anywhere; }
  .qz-segno { flex:none; display:inline-flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:999px; font-size:13px; font-weight:800; }
  .qz-ok .qz-segno { background:#E2F6D5; color:#1d6b2f; } .qz-ko .qz-segno { background:#FDE7E5; color:#B42318; }
  .qz-revisione p { margin:6px 0 0 30px; font-size:14px; color:#5e615b; }
  .qz-revisione p b { color:#0E0F0C; }
  .qz-classifica { width:100%; max-width:640px; margin-top:20px; background:#fff; border-radius:var(--qz-raggio); border:var(--qz-bordo); padding:20px 22px; box-shadow:0 18px 44px -30px rgba(14,15,12,.35); animation:qz-su .5s .1s cubic-bezier(.2,.8,.2,1) both; }
  .qz-classifica[hidden] { display:none; }
  .qz-classifica h2 { margin:0 0 12px; font-size:20px; font-weight:800; }
  .qz-classifica ol { list-style:none; margin:0; padding:0; }
  .qz-classifica li { display:flex; align-items:center; gap:12px; padding:10px 0; border-top:1px solid #ebece8; font-size:15px; }
  .qz-classifica li:first-child { border-top:0; }
  .qz-classifica li.qz-tu { background:color-mix(in srgb,var(--qz-acc) 30%,#fff); margin:0 -10px; padding:10px; border-radius:12px; border-top-color:transparent; }
  .qz-pos { flex:none; width:28px; height:28px; border-radius:999px; display:flex; align-items:center; justify-content:center; background:#f0f1ee; font-weight:800; font-size:13px; }
  .qz-classifica li:nth-child(1) .qz-pos { background:var(--qz-pri); color:var(--qz-pri-testo); }
  .qz-nome { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; }
  .qz-num { font-variant-numeric:tabular-nums; color:#5e615b; }
  .qz-num b { color:#0E0F0C; }
  .qz-chiuso { padding:56px 28px 60px; text-align:center; }
  .qz-chiuso h2 { margin:0; font-size:24px; font-weight:800; } .qz-chiuso p { margin:10px auto 0; max-width:40ch; color:#3a3d38; line-height:1.55; }
  @keyframes qz-su { from { opacity:0; transform:translateY(12px); } }
  @keyframes qz-pop { from { opacity:0; transform:scale(.6); } }
  ${FIRMA_DENQR_CSS}
  @media (max-width:480px) { .qz { padding:12px 10px 32px; } .qz-testa { padding:26px 20px 24px; } .qz-corpo { padding:22px 20px 26px; } .qz-testa h1 { font-size:24px; } .qz-domanda { font-size:19px; } }
  @media (prefers-reduced-motion:reduce) { .qz *, .qz-scheda, .qz-classifica { animation:none !important; transition:none !important; } }`;

export interface QuizRenderOptions {
  /** `POST` per iniziare un tentativo (riceve l'id e il gettone per concluderlo). */
  inizioUrl: string;
  /** `POST` con le risposte: il server corregge e risponde con l'esito. */
  fineUrl: string;
  firmaHref?: string;
  url?: string;
  /**
   * Anteprima in dashboard: niente rete. Solo qui la pagina riceve le
   * soluzioni, per mostrare l'esito; la pagina pubblica non le ha mai.
   */
  anteprima?: boolean;
}

/** Documento HTML della pagina pubblica del quiz. */
export function quizDocument(d: QuizData, opts: QuizRenderOptions): string {
  const lang = lingua(d.lang);
  const t = TESTI[lang];
  const titolo = d.title?.trim() || 'Quiz';
  const firma = d.hideBranding ? '' : firmaDenqr({ href: opts.firmaHref, lang, origine: 'quiz', anteprima: opts.anteprima });
  const domande = quizPubblico({ ...d, lang });
  const testata = testataPulita(d.testata);
  const head = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
${d.description?.trim() ? `<meta name="description" content="${esc(d.description.slice(0, 200))}">` : ''}
<meta property="og:title" content="${esc(titolo)}">
${opts.url ? `<meta property="og:url" content="${esc(opts.url)}">` : ''}
<meta name="robots" content="noindex">
<meta name="theme-color" content="${TEMI[temaValido(d.tema)].barra}">
<style>${CSS}${cssTema(d.tema)}${cssTestata(testata, '.qz-testa', 'var(--qz-icona)')}</style>
</head>`;
  const testa = `<header class="qz-testa${testata ? ' tt' : ''}"><div class="tt-blocco"><h1>${esc(titolo)}</h1>${d.description?.trim() ? `<p>${esc(d.description)}</p>` : ''}${domande.length ? `<span class="qz-chip">${esc(domande.length === 1 ? t.domanda1 : t.domandeN.replace('{n}', String(domande.length)))}</span>` : ''}</div></header>`;

  if (d.pubblicato === false && !opts.anteprima) {
    return `${head}<body><main class="qz"><div class="qz-scheda">${testa}<div class="qz-chiuso"><h2>${esc(t.nonPubblicato)}</h2><p>${esc(t.nonPubblicatoTesto)}</p></div></div>${firma}</main></body></html>`;
  }

  const classifica = Boolean(d.classifica);
  const corpo = `<div class="qz-corpo">
  <section class="qz-vista" id="qz-inizio">
    <label class="qz-interruttore"><span>${esc(t.anonimo)}</span><input type="checkbox" id="qz-anonimo"><span class="qz-leva" aria-hidden="true"></span></label>
    <div class="qz-campo" id="qz-c-nome"><label class="qz-etichetta" for="qz-nome">${esc(t.nome)}</label><input class="qz-input" id="qz-nome" maxlength="${QUIZ_LIMITI.nome}" autocomplete="nickname" placeholder="${esc(t.nomeSegnaposto)}"></div>
    <div class="qz-campo" id="qz-c-email"><label class="qz-etichetta" for="qz-email">${esc(t.email)}</label><p class="qz-aiuto">${esc(t.emailAiuto)}</p><input class="qz-input" id="qz-email" type="email" inputmode="email" maxlength="${QUIZ_LIMITI.email}" autocomplete="email" placeholder="${esc(emailDiEsempio(lang))}"><p class="qz-errore" id="qz-e-email" hidden></p></div>
    ${classifica ? `<label class="qz-interruttore"><span id="qz-t-classifica">${esc(t.inClassifica)}</span><input type="checkbox" id="qz-mostra" checked><span class="qz-leva" aria-hidden="true"></span></label>` : ''}
    <p class="qz-errore" id="qz-e-inizio" role="alert" hidden></p>
    <button class="qz-bottone" type="button" id="qz-via"${domande.length ? '' : ' disabled'}>${esc(t.inizia)}</button>
  </section>
  <section class="qz-vista" id="qz-domande" hidden>
    <div class="qz-avanzamento"><span id="qz-conta"></span><span id="qz-perc"></span></div>
    <div class="qz-barra" aria-hidden="true"><span id="qz-barra"></span></div>
    <h2 class="qz-domanda" id="qz-testo"></h2>
    <div id="qz-scelte" role="group"></div>
    <p class="qz-errore" id="qz-e-fine" role="alert" hidden></p>
    <div class="qz-piede"><button class="qz-indietro" type="button" id="qz-indietro">${esc(t.indietro)}</button><button class="qz-bottone" type="button" id="qz-avanti" disabled></button></div>
  </section>
  <section class="qz-vista qz-attesa" id="qz-attesa" hidden>${esc(t.invio)}</section>
  <section class="qz-vista qz-esito" id="qz-esito" hidden></section>
</div>`;

  const cfg = {
    domande,
    classifica,
    inizio: opts.inizioUrl,
    fine: opts.fineUrl,
    anteprima: Boolean(opts.anteprima),
    /* Solo in anteprima (dashboard): servono a mostrare l'esito senza server. */
    soluzioni: opts.anteprima ? d.domande.map((q) => q.corretta) : null,
    t: {
      domandaDi: t.domandaDi, avanti: t.avanti, concludi: t.concludi, risultato: t.risultato, giusteDi: t.giusteDi, giusta1: t.giusta1, tuaRisposta: t.tuaRisposta, rispostaGiusta: t.rispostaGiusta,
      nessunaRisposta: t.nessunaRisposta, classifica: t.classifica, tu: t.tu, anonimoNome: t.anonimoNome, punti: t.punti, emailSbagliata: t.emailSbagliata, rete: t.rete,
      fallito: t.fallito, ottimo: t.ottimo, bene: t.bene, grazie: t.grazie, inClassifica: t.inClassifica, inClassificaAnonimo: t.inClassificaAnonimo,
    },
  };

  const script = `(function(){var C=${JSON.stringify(cfg).replace(/</g, '\\u003c')};
function $(id){return document.getElementById(id);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function mostra(id){['qz-inizio','qz-domande','qz-attesa','qz-esito'].forEach(function(v){$(v).hidden=v!==id;});window.scrollTo({top:0,behavior:'smooth'});}
function errore(id,m){var e=$(id);e.textContent=m||'';e.hidden=!m;}
var anon=$('qz-anonimo'),cl=$('qz-mostra');
function applicaAnonimo(){var on=anon.checked;$('qz-c-nome').hidden=on;$('qz-c-email').hidden=on;if(cl)$('qz-t-classifica').textContent=on?C.t.inClassificaAnonimo:C.t.inClassifica;}
anon.addEventListener('change',applicaAnonimo);applicaAnonimo();
var tentativo=null,gettone=null,i=0,risposte={},inizioLocale=0;
function disegna(){var q=C.domande[i],n=C.domande.length;$('qz-conta').textContent=C.t.domandaDi.replace('{n}',i+1).replace('{t}',n);var p=Math.round(i/n*100);$('qz-perc').textContent=p+'%';$('qz-barra').style.width=p+'%';$('qz-testo').textContent=q.testo;
var box=$('qz-scelte');box.textContent='';q.opzioni.forEach(function(o,k){var b=el('button','qz-scelta');b.type='button';b.setAttribute('aria-pressed',risposte[q.id]===k?'true':'false');b.appendChild(el('span','qz-lettera',String.fromCharCode(65+k)));b.appendChild(el('span','',o));b.addEventListener('click',function(){risposte[q.id]=k;box.querySelectorAll('.qz-scelta').forEach(function(x,j){x.setAttribute('aria-pressed',j===k?'true':'false');});$('qz-avanti').disabled=false;});box.appendChild(b);});
$('qz-indietro').hidden=i===0;var ultima=i===n-1;$('qz-avanti').textContent=ultima?C.t.concludi:C.t.avanti;$('qz-avanti').disabled=risposte[q.id]===undefined;errore('qz-e-fine','');}
function json(url,body){return fetch(url,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});});}
$('qz-via').addEventListener('click',function(){errore('qz-e-inizio','');errore('qz-e-email','');
var email=anon.checked?'':$('qz-email').value.trim();if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){errore('qz-e-email',C.t.emailSbagliata);return;}
if(C.anteprima){inizioLocale=Date.now();i=0;risposte={};mostra('qz-domande');disegna();return;}
var b=this;b.disabled=true;json(C.inizio,{nome:anon.checked?'':$('qz-nome').value.trim(),email:email,anonimo:anon.checked,classifica:cl?cl.checked:false}).then(function(x){b.disabled=false;if(!x.ok){errore('qz-e-inizio',x.j&&x.j.messaggio||C.t.fallito);return;}tentativo=x.j.tentativo;gettone=x.j.gettone;i=0;risposte={};mostra('qz-domande');disegna();}).catch(function(){b.disabled=false;errore('qz-e-inizio',C.t.rete);});});
$('qz-indietro').addEventListener('click',function(){if(i>0){i--;disegna();}});
$('qz-avanti').addEventListener('click',function(){if(i<C.domande.length-1){i++;disegna();return;}concludi();});
function concludi(){if(C.anteprima){var dett=C.domande.map(function(q,k){var s=risposte[q.id];return {testo:q.testo,opzioni:q.opzioni,scelta:s===undefined?null:s,corretta:C.soluzioni[k],giusta:s===C.soluzioni[k]};});var p=dett.filter(function(r){return r.giusta;}).length;esito({punti:p,totale:dett.length,percentuale:dett.length?Math.round(p/dett.length*100):0,dettaglio:dett,classifica:C.classifica?{voci:[{pos:1,nome:anon.checked?null:($('qz-nome').value.trim()||null),punti:p,totale:dett.length,durata:Math.round((Date.now()-inizioLocale)/1000),tu:true}]}:null});return;}
mostra('qz-attesa');json(C.fine,{tentativo:tentativo,gettone:gettone,risposte:risposte}).then(function(x){if(!x.ok){mostra('qz-domande');errore('qz-e-fine',x.j&&x.j.messaggio||C.t.fallito);return;}esito(x.j);}).catch(function(){mostra('qz-domande');errore('qz-e-fine',C.t.rete);});}
function tempo(s){s=Math.max(0,s|0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function esito(e){var box=$('qz-esito');box.textContent='';var anello=el('div','qz-anello');anello.style.setProperty('--p',e.percentuale);var dentro=el('div');dentro.appendChild(el('b','',e.punti+'/'+e.totale));dentro.appendChild(el('small','',e.percentuale+'%'));anello.appendChild(dentro);box.appendChild(anello);
box.appendChild(el('h2','',e.percentuale>=80?C.t.ottimo:e.percentuale>=50?C.t.bene:C.t.grazie));box.appendChild(el('p','',(e.punti===1?C.t.giusta1:C.t.giusteDi).replace('{n}',e.punti).replace('{t}',e.totale)));
var ul=el('ul','qz-revisione');e.dettaglio.forEach(function(r,k){var li=el('li',r.giusta?'qz-ok':'qz-ko');li.style.animationDelay=Math.min(k,10)*40+'ms';var h=el('h3');h.appendChild(el('span','qz-segno',r.giusta?'✓':'✕'));h.appendChild(el('span','',r.testo));li.appendChild(h);
var p1=el('p');p1.appendChild(document.createTextNode(C.t.tuaRisposta+': '));p1.appendChild(el('b','',r.scelta===null?C.t.nessunaRisposta:r.opzioni[r.scelta]));li.appendChild(p1);
if(!r.giusta){var p2=el('p');p2.appendChild(document.createTextNode(C.t.rispostaGiusta+': '));p2.appendChild(el('b','',r.opzioni[r.corretta]));li.appendChild(p2);}ul.appendChild(li);});box.appendChild(ul);
var sez=$('qz-classifica');if(e.classifica&&e.classifica.voci&&e.classifica.voci.length){sez.textContent='';sez.appendChild(el('h2','',C.t.classifica));var ol=el('ol');e.classifica.voci.forEach(function(v){var li=el('li',v.tu?'qz-tu':'');li.appendChild(el('span','qz-pos',String(v.pos)));li.appendChild(el('span','qz-nome',(v.nome||C.t.anonimoNome)+(v.tu?' · '+C.t.tu:'')));var n=el('span','qz-num');n.appendChild(el('b','',v.punti+'/'+v.totale));n.appendChild(document.createTextNode(' · '+tempo(v.durata)));li.appendChild(n);ol.appendChild(li);});sez.appendChild(ol);sez.hidden=false;}
mostra('qz-esito');$('qz-barra').style.width='100%';}
})();`;

  return `${head}<body><main class="qz"><div class="qz-scheda">${testa}${corpo}</div><section class="qz-classifica" id="qz-classifica" aria-live="polite" hidden></section>${firma}</main><script>${script}</script></body></html>`;
}
