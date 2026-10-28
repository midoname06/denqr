/**
 * DenQr IdeaLab: un laboratorio di idee che si apre inquadrando un QR. Chi
 * lo apre lascia un'idea (titolo e descrizione, nome facoltativo); il
 * proprietario le legge in dashboard e le approva o le rifiuta.
 *
 * La pagina pubblica è un DenQr Form con tre campi fissi: stesso renderer,
 * stesso aspetto e stessa validazione (browser e server), così IdeaLab non
 * ha un secondo motore di moduli da tenere allineato.
 */

import { denqrFormDocument, validaRisposte, type DenqrFormData, type FormLang, type FormRenderOptions } from './denqr-form.js';

export const IDEALAB_LIMITI = { titolo: 120, descrizione: 1000, ideaTitolo: 150, ideaDescrizione: 3000, nome: 100 } as const;

/** Stati di un'idea: nuova (appena arrivata), approvata, rifiutata. */
export const IDEA_STATI = ['nuova', 'approvata', 'rifiutata'] as const;
export type IdeaStato = (typeof IDEA_STATI)[number];

export interface IdeaLabData {
  title: string;
  description?: string;
  /** Lingua dei testi fissi della pagina (etichette, pulsante, grazie). */
  lang?: FormLang;
}

const TESTI: Record<FormLang, { nome: string; titolo: string; titoloSegnaposto: string; descrizione: string; descrizioneSegnaposto: string; invia: string; graziet: string; graziex: string }> = {
  it: { nome: 'Nome (facoltativo)', titolo: 'Titolo idea', titoloSegnaposto: 'In poche parole', descrizione: 'Descrizione idea', descrizioneSegnaposto: 'Racconta la tua idea', invia: 'Invia idea', graziet: 'Grazie!', graziex: 'La tua idea è stata inviata.' },
  en: { nome: 'Name (optional)', titolo: 'Idea title', titoloSegnaposto: 'In a few words', descrizione: 'Idea description', descrizioneSegnaposto: 'Tell us about your idea', invia: 'Send idea', graziet: 'Thank you!', graziex: 'Your idea has been sent.' },
  fr: { nome: 'Nom (facultatif)', titolo: 'Titre de l’idée', titoloSegnaposto: 'En quelques mots', descrizione: 'Description de l’idée', descrizioneSegnaposto: 'Racontez votre idée', invia: 'Envoyer l’idée', graziet: 'Merci !', graziex: 'Votre idée a bien été envoyée.' },
  de: { nome: 'Name (optional)', titolo: 'Titel der Idee', titoloSegnaposto: 'In wenigen Worten', descrizione: 'Beschreibung der Idee', descrizioneSegnaposto: 'Erzählen Sie von Ihrer Idee', invia: 'Idee senden', graziet: 'Danke!', graziex: 'Ihre Idee wurde gesendet.' },
  es: { nome: 'Nombre (opcional)', titolo: 'Título de la idea', titoloSegnaposto: 'En pocas palabras', descrizione: 'Descripción de la idea', descrizioneSegnaposto: 'Cuéntanos tu idea', invia: 'Enviar idea', graziet: '¡Gracias!', graziex: 'Tu idea ha sido enviada.' },
};

const lingua = (lang?: string): FormLang => (lang && lang in TESTI ? (lang as FormLang) : 'it');

/** Il laboratorio come DenQr Form: nome facoltativo, titolo e descrizione dell'idea obbligatori. */
export function idealabComeModulo(d: IdeaLabData): DenqrFormData {
  const lang = lingua(d.lang);
  const t = TESTI[lang];
  return {
    title: d.title,
    description: d.description ?? '',
    lang,
    fields: [
      { id: 'nome', kind: 'nome', label: t.nome, required: false },
      { id: 'titolo', kind: 'testo', label: t.titolo, placeholder: t.titoloSegnaposto, required: true },
      { id: 'descrizione', kind: 'paragrafo', label: t.descrizione, placeholder: t.descrizioneSegnaposto, required: true },
    ],
    submitLabel: t.invia,
    thanksTitle: t.graziet,
    thanksText: t.graziex,
  };
}

/** Documento HTML della pagina pubblica del laboratorio. */
export function idealabDocument(d: IdeaLabData, opts: FormRenderOptions & { url?: string }): string {
  return denqrFormDocument(idealabComeModulo(d), opts);
}

export interface IdeaInviata {
  name: string | null;
  title: string;
  description: string;
}

/** Controlla un'idea inviata (stessi messaggi del modulo, nella lingua del laboratorio). */
export function validaIdea(d: IdeaLabData, input: Record<string, unknown>): { ok: true; idea: IdeaInviata } | { ok: false; errori: Record<string, string> } {
  const esito = validaRisposte(idealabComeModulo(d), input);
  if (!esito.ok) return esito;
  const valore = (id: string) => String(esito.risposte.find((r) => r.id === id)?.value ?? '').trim();
  return {
    ok: true,
    idea: {
      name: valore('nome').slice(0, IDEALAB_LIMITI.nome) || null,
      title: valore('titolo').slice(0, IDEALAB_LIMITI.ideaTitolo),
      description: valore('descrizione').slice(0, IDEALAB_LIMITI.ideaDescrizione),
    },
  };
}
