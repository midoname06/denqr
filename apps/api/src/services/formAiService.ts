import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { AppError, ErrorCode, FORM_FIELD_KINDS, FORM_KINDS_CON_OPZIONI, FORM_KINDS_QUIZ, FORM_LIMITI, type DenqrFormData, type FormField } from '@qrv/core';
import { chiediClaude, estraiJson } from './menuAiService.js';

/**
 * DenQr Form: un modulo (o un quiz) creato dall'AI a partire da una
 * descrizione. Il modello propone titolo, campi e, per il quiz, le risposte
 * giuste; qui tutto viene ripulito e riportato ai tipi e ai limiti del
 * modulo prima di arrivare all'editor, dove l'utente lo rivede e lo cambia.
 */

const ISTRUZIONI = `Sei un assistente che progetta moduli online (iscrizioni, feedback, prenotazioni, candidature, sondaggi, quiz). Ricevi la descrizione di ciò che serve e rispondi SOLO con un oggetto JSON (nessun testo fuori, nessun blocco di codice) di questa forma:
{"title":"titolo breve del modulo","description":"una o due frasi per chi compila, o \"\"","submitLabel":"testo del pulsante (es. Invia, Prenota, Candidati)","thanksTitle":"titolo del ringraziamento","thanksText":"frase di ringraziamento","quiz":false,"quizPass":0,"fields":[{"kind":"...","label":"domanda o nome del campo","help":"suggerimento facoltativo o \"\"","required":true,"options":[],"correct":[],"points":1}]}
"kind" può essere SOLO uno di: ${FORM_FIELD_KINDS.join(', ')}.
Significato: nome (nome e cognome), email, telefono, indirizzo, testo (risposta breve), paragrafo (risposta lunga), numero, data, ora, scelta (una sola opzione), multipla (più opzioni), tendina (una opzione da un menu lungo), stelle (valutazione da 1 a 5), sezione (solo un titolo che separa le parti, non è una domanda).
Regole: scrivi nella lingua della descrizione (italiano se non è chiaro). Da 4 a 14 campi, solo quelli utili: non chiedere dati superflui. Per scelta, multipla e tendina "options" ha da 2 a 8 opzioni brevi e distinte; per gli altri tipi "options" è []. Segna "required": true solo per ciò che serve davvero. Per un quiz o un test di conoscenze: "quiz": true, usa scelta/multipla/tendina per le domande, e per ognuna metti in "correct" il testo ESATTO delle opzioni giuste (una per "scelta" e "tendina", una o più per "multipla"), "points" da 1 a 5 secondo la difficoltà, "quizPass" la percentuale minima per superarlo (di solito 60). Se non è un quiz: "quiz": false, "quizPass": 0, "correct": [] e "points": 1. Non inventare dati personali né contenuti che la descrizione non suggerisce.`;

const campoAi = z.object({
  kind: z.string().optional().default('testo'),
  label: z.string().optional().default(''),
  help: z.string().optional().default(''),
  required: z.boolean().optional().default(false),
  options: z.array(z.string()).optional().default([]),
  correct: z.array(z.string()).optional().default([]),
  points: z.number().optional().default(1),
});
const moduloAi = z.object({
  title: z.string().optional().default(''),
  description: z.string().optional().default(''),
  submitLabel: z.string().optional().default(''),
  thanksTitle: z.string().optional().default(''),
  thanksText: z.string().optional().default(''),
  quiz: z.boolean().optional().default(false),
  quizPass: z.number().optional().default(0),
  fields: z.array(campoAi).max(60),
});

export const nuovoIdCampo = () => `c${randomBytes(4).toString('hex')}`;

export async function generaModuloConAi(descrizione: string): Promise<Pick<DenqrFormData, 'title' | 'description' | 'fields' | 'submitLabel' | 'thanksTitle' | 'thanksText' | 'quiz' | 'quizPass'>> {
  const testo = await chiediClaude({
    system: ISTRUZIONI,
    content: [{ type: 'text', text: `Descrizione del modulo:\n"""\n${descrizione}\n"""\nProgetta il modulo nel JSON richiesto.` }],
    maxTokens: 4000,
  });
  const letto = moduloAi.safeParse(estraiJson(testo));
  if (!letto.success || letto.data.fields.length === 0) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Non sono riuscito a creare il modulo da questa descrizione: prova a spiegare meglio che cosa deve chiedere.');
  }
  const kindAmmessi = new Set<string>(FORM_FIELD_KINDS);
  const campi: FormField[] = [];
  for (const f of letto.data.fields.slice(0, 25)) {
    const kind = (kindAmmessi.has(f.kind) ? f.kind : 'testo') as FormField['kind'];
    const label = f.label.trim().slice(0, 200);
    if (!label) continue;
    const conOpzioni = FORM_KINDS_CON_OPZIONI.includes(kind);
    const options = conOpzioni ? [...new Set(f.options.map((o) => o.trim().slice(0, 120)).filter(Boolean))].slice(0, FORM_LIMITI.opzioni) : [];
    if (conOpzioni && options.length < 2) continue; // una scelta con meno di 2 opzioni non ha senso
    const correct = FORM_KINDS_QUIZ.includes(kind) && letto.data.quiz ? f.correct.map((o) => o.trim()).filter((o) => options.includes(o)).slice(0, kind === 'multipla' ? options.length : 1) : [];
    campi.push({
      id: nuovoIdCampo(),
      kind,
      label,
      help: kind === 'sezione' || f.help.trim() ? f.help.trim().slice(0, 300) : '',
      required: kind !== 'sezione' && f.required,
      options,
      ...(correct.length ? { correct, points: Math.max(1, Math.min(10, Math.round(f.points || 1))) } : {}),
    } as FormField);
  }
  if (!campi.some((c) => c.kind !== 'sezione')) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il modulo creato è vuoto: riprova con una descrizione più precisa.');
  }
  const haDomande = campi.some((c) => c.correct?.length);
  return {
    title: letto.data.title.trim().slice(0, 120) || 'Nuovo modulo',
    description: letto.data.description.trim().slice(0, 1000),
    submitLabel: letto.data.submitLabel.trim().slice(0, 40),
    thanksTitle: letto.data.thanksTitle.trim().slice(0, 80),
    thanksText: letto.data.thanksText.trim().slice(0, 500),
    fields: campi,
    quiz: letto.data.quiz && haDomande,
    quizPass: letto.data.quiz && haDomande ? Math.max(0, Math.min(100, Math.round(letto.data.quizPass || 60))) : 0,
  };
}
