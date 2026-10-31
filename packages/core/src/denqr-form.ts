/**
 * DenQr Form: un modulo che si apre inquadrando un QR (o dal link), si
 * compila dal telefono e manda le risposte alla dashboard del proprietario.
 *
 * Questo file è l'unica fonte di verità del modulo:
 *  - `FORM_FIELD_KINDS` e `FormField`: i campi possibili;
 *  - `renderDenqrForm` / `denqrFormDocument`: l'HTML della pagina pubblica,
 *    usato tale e quale anche dall'anteprima dell'editor;
 *  - `validaRisposte`: il controllo delle risposte, sul server (redirect) e
 *    nel browser prima dell'invio.
 *
 * Specifica: `docs/denqr-form/REA-SPEC.md`.
 */

import { paesiTelefono } from './telefono.js';
import { firmaDenqr, FIRMA_DENQR_CSS } from './firma-denqr.js';

export const FORM_FIELD_KINDS = [
  'nome',
  'email',
  'telefono',
  'indirizzo',
  'testo',
  'paragrafo',
  'numero',
  'data',
  'ora',
  'scelta',
  'multipla',
  'tendina',
  'stelle',
  'sezione',
] as const;
export type FormFieldKind = (typeof FORM_FIELD_KINDS)[number];

/** Campi con un elenco di opzioni da scegliere. */
export const FORM_KINDS_CON_OPZIONI: readonly FormFieldKind[] = ['scelta', 'multipla', 'tendina'];

/** Lingue del modulo: testi fissi (pulsante, errori, ringraziamento, quiz) nella lingua scelta. */
export const FORM_LINGUE = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português' } as const;
export type FormLang = keyof typeof FORM_LINGUE;

const TESTI = {
  it: { chiusot: 'Modulo chiuso', chiusox: 'Questo modulo non accetta più risposte.', invia: 'Invia', graziet: 'Grazie!', graziex: 'Abbiamo ricevuto le tue risposte.', obbl: 'Questo campo è obbligatorio.', opz: 'Scegli tra le opzioni proposte.', stelle: 'Scegli da 1 a 5 stelle.', num: 'Scrivi un numero.', email: 'Scrivi un indirizzo email valido.', data: 'Scegli una data.', ora: 'Scegli un orario.', tel: 'Scrivi un numero di telefono valido.', vuoto: 'Compila almeno un campo.', rete: 'Connessione assente. Controlla la rete e riprova.', fallito: 'Invio non riuscito. Riprova tra poco.', creato: 'Creato con', modulo: 'Modulo', super: 'Complimenti, hai superato il quiz!', non: 'Non hai raggiunto il punteggio minimo.', giusta: 'Risposta giusta: ', cercapaese: 'Cerca paese o prefisso' },
  en: { chiusot: 'Form closed', chiusox: 'This form is no longer accepting responses.', invia: 'Submit', graziet: 'Thank you!', graziex: 'We received your answers.', obbl: 'This field is required.', opz: 'Choose one of the options.', stelle: 'Choose from 1 to 5 stars.', num: 'Enter a number.', email: 'Enter a valid email address.', data: 'Pick a date.', ora: 'Pick a time.', tel: 'Enter a valid phone number.', vuoto: 'Fill in at least one field.', rete: 'No connection. Check your network and try again.', fallito: 'Could not send. Please try again shortly.', creato: 'Made with', modulo: 'Form', super: 'Congratulations, you passed the quiz!', non: 'You did not reach the minimum score.', giusta: 'Correct answer: ', cercapaese: 'Search country or code' },
  fr: { chiusot: 'Formulaire fermé', chiusox: 'Ce formulaire n’accepte plus de réponses.', invia: 'Envoyer', graziet: 'Merci !', graziex: 'Nous avons bien reçu vos réponses.', obbl: 'Ce champ est obligatoire.', opz: 'Choisissez parmi les options proposées.', stelle: 'Choisissez de 1 à 5 étoiles.', num: 'Saisissez un nombre.', email: 'Saisissez une adresse e-mail valide.', data: 'Choisissez une date.', ora: 'Choisissez une heure.', tel: 'Saisissez un numéro de téléphone valide.', vuoto: 'Remplissez au moins un champ.', rete: 'Pas de connexion. Vérifiez votre réseau et réessayez.', fallito: 'Envoi impossible. Réessayez dans un instant.', creato: 'Créé avec', modulo: 'Formulaire', super: 'Félicitations, vous avez réussi le quiz !', non: 'Vous n’avez pas atteint le score minimum.', giusta: 'Bonne réponse : ', cercapaese: 'Rechercher un pays ou un indicatif' },
  de: { chiusot: 'Formular geschlossen', chiusox: 'Dieses Formular nimmt keine Antworten mehr an.', invia: 'Senden', graziet: 'Danke!', graziex: 'Wir haben Ihre Antworten erhalten.', obbl: 'Dieses Feld ist erforderlich.', opz: 'Wählen Sie eine der Optionen.', stelle: 'Wählen Sie 1 bis 5 Sterne.', num: 'Geben Sie eine Zahl ein.', email: 'Geben Sie eine gültige E-Mail-Adresse ein.', data: 'Wählen Sie ein Datum.', ora: 'Wählen Sie eine Uhrzeit.', tel: 'Geben Sie eine gültige Telefonnummer ein.', vuoto: 'Füllen Sie mindestens ein Feld aus.', rete: 'Keine Verbindung. Prüfen Sie das Netz und versuchen Sie es erneut.', fallito: 'Senden fehlgeschlagen. Bitte gleich nochmal versuchen.', creato: 'Erstellt mit', modulo: 'Formular', super: 'Glückwunsch, Sie haben das Quiz bestanden!', non: 'Die Mindestpunktzahl wurde nicht erreicht.', giusta: 'Richtige Antwort: ', cercapaese: 'Land oder Vorwahl suchen' },
  es: { chiusot: 'Formulario cerrado', chiusox: 'Este formulario ya no acepta respuestas.', invia: 'Enviar', graziet: '¡Gracias!', graziex: 'Hemos recibido tus respuestas.', obbl: 'Este campo es obligatorio.', opz: 'Elige entre las opciones propuestas.', stelle: 'Elige de 1 a 5 estrellas.', num: 'Escribe un número.', email: 'Escribe un correo electrónico válido.', data: 'Elige una fecha.', ora: 'Elige una hora.', tel: 'Escribe un número de teléfono válido.', vuoto: 'Rellena al menos un campo.', rete: 'Sin conexión. Revisa la red e inténtalo de nuevo.', fallito: 'No se pudo enviar. Inténtalo de nuevo en un momento.', creato: 'Creado con', modulo: 'Formulario', super: '¡Enhorabuena, has superado el cuestionario!', non: 'No has alcanzado la puntuación mínima.', giusta: 'Respuesta correcta: ', cercapaese: 'Buscar país o prefijo' },
  pt: { chiusot: 'Formulário encerrado', chiusox: 'Este formulário não aceita mais respostas.', invia: 'Enviar', graziet: 'Obrigado!', graziex: 'Recebemos as suas respostas.', obbl: 'Este campo é obrigatório.', opz: 'Escolha uma das opções.', stelle: 'Escolha de 1 a 5 estrelas.', num: 'Digite um número.', email: 'Digite um e-mail válido.', data: 'Escolha uma data.', ora: 'Escolha um horário.', tel: 'Digite um número de telefone válido.', vuoto: 'Preencha pelo menos um campo.', rete: 'Sem conexão. Verifique a internet e tente de novo.', fallito: 'Não foi possível enviar. Tente de novo em instantes.', creato: 'Criado com', modulo: 'Formulário', super: 'Parabéns, você passou no quiz!', non: 'Você não atingiu a pontuação mínima.', giusta: 'Resposta certa: ', cercapaese: 'Buscar país ou código' },
} as const;
type ChiaveTesto = keyof (typeof TESTI)['it'];
/** Paese del prefisso telefonico quando non si conosce quello di chi risponde. */
const PAESE_DELLA_LINGUA: Record<FormLang, string> = { it: 'IT', en: 'GB', fr: 'FR', de: 'DE', es: 'ES', pt: 'BR' };

const tx = (lang: string | undefined, k: ChiaveTesto): string => (TESTI[(lang as FormLang) in TESTI ? (lang as FormLang) : 'it'] ?? TESTI.it)[k];

/** Testi di default (pulsante, ringraziamento) nella lingua del modulo. */
export const formTestiDefault = (lang: string | undefined) => ({ invia: tx(lang, 'invia'), graziet: tx(lang, 'graziet'), graziex: tx(lang, 'graziex') });

/** Etichette predefinite dei campi nelle varie lingue (quando l'utente non le ha riscritte). */
const ETICHETTE: Record<Exclude<FormLang, 'it'>, Record<string, string>> = {
  en: { nome: 'Full name', email: 'Email', telefono: 'Phone', indirizzo: 'Address', testo: 'Your answer', paragrafo: 'Message', numero: 'How many?', data: 'Date', ora: 'Time', scelta: 'Choose an option', multipla: 'Choose one or more options', tendina: 'Select', stelle: 'How would you rate your experience?', sezione: 'New section' },
  fr: { nome: 'Nom et prénom', email: 'E-mail', telefono: 'Téléphone', indirizzo: 'Adresse', testo: 'Votre réponse', paragrafo: 'Message', numero: 'Combien ?', data: 'Date', ora: 'Heure', scelta: 'Choisissez une option', multipla: 'Choisissez une ou plusieurs options', tendina: 'Sélectionnez', stelle: 'Comment évaluez-vous votre expérience ?', sezione: 'Nouvelle section' },
  de: { nome: 'Vor- und Nachname', email: 'E-Mail', telefono: 'Telefon', indirizzo: 'Adresse', testo: 'Ihre Antwort', paragrafo: 'Nachricht', numero: 'Wie viele?', data: 'Datum', ora: 'Uhrzeit', scelta: 'Option wählen', multipla: 'Eine oder mehrere Optionen wählen', tendina: 'Auswählen', stelle: 'Wie bewerten Sie Ihre Erfahrung?', sezione: 'Neuer Abschnitt' },
  es: { nome: 'Nombre y apellidos', email: 'Correo electrónico', telefono: 'Teléfono', indirizzo: 'Dirección', testo: 'Tu respuesta', paragrafo: 'Mensaje', numero: '¿Cuántos?', data: 'Fecha', ora: 'Hora', scelta: 'Elige una opción', multipla: 'Elige una o más opciones', tendina: 'Selecciona', stelle: '¿Cómo valoras tu experiencia?', sezione: 'Nueva sección' },
  pt: { nome: 'Nome completo', email: 'E-mail', telefono: 'Telefone', indirizzo: 'Endereço', testo: 'Sua resposta', paragrafo: 'Mensagem', numero: 'Quantos?', data: 'Data', ora: 'Horário', scelta: 'Escolha uma opção', multipla: 'Escolha uma ou mais opções', tendina: 'Selecione', stelle: 'Como você avalia a sua experiência?', sezione: 'Nova seção' },
};
/** Se `label` è l'etichetta predefinita di quel tipo in una lingua qualsiasi, la restituisce nella lingua `a`; altrimenti `null`. */
export function traduciEtichettaPredefinita(kind: string, label: string, a: FormLang): string | null {
  const l = label.trim();
  const italiana = (FORM_FIELD_INFO as Record<string, { etichetta: string; nome: string }>)[kind];
  const note = [italiana?.etichetta, italiana?.nome, ...Object.values(ETICHETTE).map((m) => m[kind])].filter(Boolean);
  if (!note.includes(l)) return null;
  return a === 'it' ? italiana?.etichetta ?? null : ETICHETTE[a][kind] ?? null;
}

export interface FormField {
  id: string;
  kind: FormFieldKind;
  label: string;
  help?: string;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  /** Quiz: le risposte giuste (testo delle opzioni) e i punti che valgono. */
  correct?: string[];
  points?: number;
}

export interface DenqrFormData {
  title: string;
  description?: string;
  fields: FormField[];
  submitLabel?: string;
  thanksTitle?: string;
  thanksText?: string;
  /** Chiusura automatica (ISO 8601): da quel momento chi inquadra il QR vede la pagina "chiuso". */
  closesAt?: string;
  /** Chiuso a mano dal proprietario: stessa pagina di chiusura, senza data. */
  closed?: boolean;
  /** Titolo e testo della pagina "chiuso" (vuoti = testi predefiniti nella lingua del modulo). */
  closedTitle?: string;
  closedText?: string;
  /** Colore del pulsante, delle scelte e del bordo attivo. */
  accent?: string;
  /** Sfondo della pagina attorno alla scheda. */
  bgColor?: string;
  /** Logo in cima alla scheda (percorso o URL dell'immagine caricata). */
  logo?: string;
  /** Fascia in testa al modulo: colore pieno, sfumato o immagine. */
  headerType?: 'pieno' | 'sfumato' | 'immagine';
  headerColor?: string;
  headerImage?: string;
  /** Testo della fascia: allineamento, grandezza del titolo, colore (auto = leggibile sul fondo). */
  headerAlign?: 'centro' | 'sinistra';
  headerSize?: 'piccolo' | 'medio' | 'grande';
  /** 'auto' sceglie in base allo sfondo; oppure un colore libero '#RRGGBB' ('chiaro'/'scuro' dei moduli vecchi). */
  headerText?: 'auto' | 'chiaro' | 'scuro' | (string & {});
  /** Immagine di sfondo attorno al modulo, solo su tablet e computer. */
  backdrop?: string;
  /** Lingua dei testi fissi del modulo (default italiano). */
  lang?: FormLang;
  /** Email a ogni risposta: a `notifyTo`, o all'indirizzo del proprietario se vuoto. */
  notify?: boolean;
  notifyTo?: string;
  /** Quiz con punteggio: le risposte giuste stanno sui campi (`correct`, `points`). */
  quiz?: boolean;
  /** Percentuale di punti per essere "superato" (0 = nessuna soglia). */
  quizPass?: number;
  quizShowResult?: boolean;
  quizShowCorrect?: boolean;
  quizPassText?: string;
  quizFailText?: string;
}

/** Campi su cui il quiz può dare un punteggio. */
export const FORM_KINDS_QUIZ: readonly FormFieldKind[] = ['scelta', 'multipla', 'tendina'];
export const FORM_PUNTI_MAX = 100;

export interface EsitoQuiz {
  punti: number;
  totale: number;
  percentuale: number;
  superato: boolean | null;
  /** Per ogni domanda: se è giusta e (se richiesto) qual era la risposta giusta. */
  dettaglio: { id: string; label: string; giusta: boolean; punti: number; corretta?: string[] }[];
}

/**
 * Punteggio del quiz. Una domanda vale `points` (default 1) solo se la
 * risposta coincide esattamente con quelle giuste (scelta multipla: tutte e
 * sole). Il calcolo avviene SEMPRE sul server: le risposte giuste non
 * escono mai nella pagina pubblica.
 */
export function valutaQuiz(d: Pick<DenqrFormData, 'fields' | 'quiz' | 'quizPass' | 'quizShowCorrect'>, risposte: { id: string; value: ValoreRisposta }[]): EsitoQuiz | null {
  if (!d.quiz) return null;
  const domande = (d.fields ?? []).filter((f) => FORM_KINDS_QUIZ.includes(f.kind) && (f.correct?.length ?? 0) > 0);
  if (domande.length === 0) return null;
  const date = new Map(risposte.map((r) => [r.id, r.value]));
  let punti = 0;
  let totale = 0;
  const dettaglio: EsitoQuiz['dettaglio'] = [];
  for (const f of domande) {
    const vale = Math.max(0, Math.min(FORM_PUNTI_MAX, Math.round(f.points ?? 1)));
    const giuste = new Set(f.correct);
    const v = date.get(f.id);
    const scelte = new Set(Array.isArray(v) ? v.map(String) : v == null || v === '' ? [] : [String(v)]);
    const giusta = scelte.size === giuste.size && [...scelte].every((x) => giuste.has(x));
    totale += vale;
    if (giusta) punti += vale;
    dettaglio.push({
      id: f.id,
      label: f.label?.trim() || FORM_FIELD_INFO[f.kind].etichetta,
      giusta,
      punti: giusta ? vale : 0,
      ...(d.quizShowCorrect ? { corretta: [...giuste] } : {}),
    });
  }
  const percentuale = totale > 0 ? Math.round((punti / totale) * 100) : 0;
  const soglia = d.quizPass ?? 0;
  return { punti, totale, percentuale, superato: soglia > 0 ? percentuale >= soglia : null, dettaglio };
}

/** Segnaposto predefiniti nelle altre lingue (quando il campo non ne ha uno suo); in italiano restano quelli di FORM_FIELD_INFO. */
const SEGNAPOSTI_LINGUA: Partial<Record<string, Partial<Record<FormFieldKind, string>>>> = {
  en: { nome: 'John Smith', email: 'name@example.com', telefono: '+44 7400 123456', indirizzo: '10 High Street, London', testo: 'Type here', paragrafo: 'Type here', tendina: 'Select…' },
  es: { nome: 'Lucía García', email: 'nombre@ejemplo.es', telefono: '+34 612 34 56 78', indirizzo: 'Calle Mayor 10, Madrid', testo: 'Escribe aquí', paragrafo: 'Escribe aquí', tendina: 'Selecciona…' },
  fr: { nome: 'Camille Martin', email: 'nom@exemple.fr', telefono: '+33 6 12 34 56 78', indirizzo: '10 rue de Rivoli, Paris', testo: 'Écrivez ici', paragrafo: 'Écrivez ici', tendina: 'Sélectionnez…' },
  de: { nome: 'Anna Schmidt', email: 'name@beispiel.de', telefono: '+49 1512 3456789', indirizzo: 'Hauptstraße 10, Berlin', testo: 'Hier schreiben', paragrafo: 'Hier schreiben', tendina: 'Auswählen…' },
  pt: { nome: 'Mariana Souza', email: 'nome@exemplo.com.br', telefono: '+55 11 91234-5678', indirizzo: 'Av. Paulista, 1000, São Paulo', testo: 'Escreva aqui', paragrafo: 'Escreva aqui', tendina: 'Selecione…' },
};

/** Segnaposto predefinito di un campo nella lingua del modulo (null = usa quello italiano di FORM_FIELD_INFO). */
export function segnapostoNellaLingua(kind: FormFieldKind, lang: string | undefined): string | null {
  return SEGNAPOSTI_LINGUA[lang ?? '']?.[kind] ?? null;
}

/** Email di esempio nella lingua della pagina, per i campi email di Quiz, Vote e Lost. */
export const emailDiEsempio = (lang: string | undefined): string => segnapostoNellaLingua('email', lang) ?? FORM_FIELD_INFO.email.segnaposto;

export const FORM_FIELD_INFO: Record<FormFieldKind, { nome: string; etichetta: string; segnaposto: string; gruppo: 'contatto' | 'risposta' | 'scelta' | 'layout' }> = {
  nome: { nome: 'Nome e cognome', etichetta: 'Nome e cognome', segnaposto: 'Mario Rossi', gruppo: 'contatto' },
  email: { nome: 'Email', etichetta: 'Email', segnaposto: 'nome@esempio.it', gruppo: 'contatto' },
  telefono: { nome: 'Telefono', etichetta: 'Telefono', segnaposto: '+39 333 123 4567', gruppo: 'contatto' },
  indirizzo: { nome: 'Indirizzo', etichetta: 'Indirizzo', segnaposto: 'Via Roma 10, Milano', gruppo: 'contatto' },
  testo: { nome: 'Testo breve', etichetta: 'La tua risposta', segnaposto: 'Scrivi qui', gruppo: 'risposta' },
  paragrafo: { nome: 'Testo lungo', etichetta: 'Messaggio', segnaposto: 'Scrivi qui', gruppo: 'risposta' },
  numero: { nome: 'Numero', etichetta: 'Quanti?', segnaposto: '0', gruppo: 'risposta' },
  data: { nome: 'Data', etichetta: 'Data', segnaposto: '', gruppo: 'risposta' },
  ora: { nome: 'Ora', etichetta: 'Ora', segnaposto: '', gruppo: 'risposta' },
  scelta: { nome: 'Scelta singola', etichetta: 'Scegli un’opzione', segnaposto: '', gruppo: 'scelta' },
  multipla: { nome: 'Scelta multipla', etichetta: 'Scegli una o più opzioni', segnaposto: '', gruppo: 'scelta' },
  tendina: { nome: 'Menu a tendina', etichetta: 'Seleziona', segnaposto: 'Seleziona…', gruppo: 'scelta' },
  stelle: { nome: 'Valutazione', etichetta: 'Come valuti la tua esperienza?', segnaposto: '', gruppo: 'scelta' },
  sezione: { nome: 'Titolo di sezione', etichetta: 'Nuova sezione', segnaposto: '', gruppo: 'layout' },
};

export const FORM_LIMITI = {
  campi: 60,
  opzioni: 30,
  testo: 500,
  paragrafo: 5000,
};

/* ------------------------------------------------------------------ util -- */

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const colore = (v: string | undefined, fallback: string) => (v && HEX.test(v) ? v : fallback);

function luminanza(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
/** Testo leggibile sopra un colore: inchiostro sui chiari, bianco sugli scuri. */
const testoSu = (hex: string) => (luminanza(hex) > 0.45 ? '#0E0F0C' : '#FFFFFF');
function alfa(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Campi visibili e compilabili (la sezione è solo un titolo). */
export const formCampiDaCompilare = (d: Pick<DenqrFormData, 'fields'>) => (d.fields ?? []).filter((f) => f.kind !== 'sezione');

/* ------------------------------------------------------------ validazione -- */

export type ValoreRisposta = string | string[] | number;

export interface RispostaCampo {
  id: string;
  label: string;
  kind: FormFieldKind;
  value: ValoreRisposta;
}

export type EsitoValidazione =
  | { ok: true; risposte: RispostaCampo[] }
  | { ok: false; errori: Record<string, string> };

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;
const RE_ORA = /^\d{2}:\d{2}$/;

/**
 * Controlla le risposte contro i campi del modulo. `input` arriva dal
 * browser (JSON) o da un invio classico (`f_<id>`): le chiavi sono gli id
 * dei campi. Le risposte salvate si portano dietro etichetta e tipo, così
 * restano leggibili anche se il modulo cambia dopo.
 */
export function validaRisposte(d: Pick<DenqrFormData, 'fields' | 'lang'>, input: Record<string, unknown>): EsitoValidazione {
  const errori: Record<string, string> = {};
  const risposte: RispostaCampo[] = [];
  for (const f of formCampiDaCompilare(d)) {
    const grezzo = input[f.id];
    const etichetta = f.label?.trim() || FORM_FIELD_INFO[f.kind].etichetta;
    const comeTesto = (v: unknown) => (Array.isArray(v) ? String(v[0] ?? '') : v == null ? '' : String(v)).trim();
    const vuoto = (v: ValoreRisposta | null) => v == null || v === '' || (Array.isArray(v) && v.length === 0);
    let valore: ValoreRisposta | null = null;
    let errore: string | null = null;

    switch (f.kind) {
      case 'multipla': {
        const lista = (Array.isArray(grezzo) ? grezzo : grezzo == null || grezzo === '' ? [] : [grezzo]).map((x) => String(x).trim());
        const ammesse = new Set(f.options ?? []);
        const scelte = [...new Set(lista.filter((x) => ammesse.has(x)))];
        valore = scelte;
        if (lista.length !== scelte.length) errore = tx(d.lang, 'opz');
        break;
      }
      case 'scelta':
      case 'tendina': {
        const v = comeTesto(grezzo);
        valore = v;
        if (v && !(f.options ?? []).includes(v)) errore = tx(d.lang, 'opz');
        break;
      }
      case 'stelle': {
        const v = comeTesto(grezzo);
        if (v) {
          const n = Number(v);
          if (Number.isInteger(n) && n >= 1 && n <= 5) valore = n;
          else errore = tx(d.lang, 'stelle');
        }
        break;
      }
      case 'numero': {
        const v = comeTesto(grezzo).replace(',', '.');
        if (v) {
          const n = Number(v);
          if (Number.isFinite(n) && Math.abs(n) < 1e12) valore = n;
          else errore = tx(d.lang, 'num');
        }
        break;
      }
      case 'email': {
        const v = comeTesto(grezzo).slice(0, 200);
        valore = v;
        if (v && !RE_EMAIL.test(v)) errore = tx(d.lang, 'email');
        break;
      }
      case 'data': {
        const v = comeTesto(grezzo);
        valore = v;
        if (v && !RE_DATA.test(v)) errore = tx(d.lang, 'data');
        break;
      }
      case 'ora': {
        const v = comeTesto(grezzo);
        valore = v;
        if (v && !RE_ORA.test(v)) errore = tx(d.lang, 'ora');
        break;
      }
      case 'telefono': {
        const v = comeTesto(grezzo).slice(0, 40);
        valore = v;
        if (v && v.replace(/[^\d]/g, '').length < 6) errore = tx(d.lang, 'tel');
        break;
      }
      case 'paragrafo':
        valore = comeTesto(grezzo).slice(0, FORM_LIMITI.paragrafo);
        break;
      default:
        valore = comeTesto(grezzo).slice(0, FORM_LIMITI.testo);
    }

    if (!errore && f.required && vuoto(valore)) errore = tx(d.lang, 'obbl');
    if (errore) errori[f.id] = errore;
    else if (!vuoto(valore)) risposte.push({ id: f.id, label: etichetta, kind: f.kind, value: valore! });
  }
  if (Object.keys(errori).length) return { ok: false, errori };
  if (risposte.length === 0) return { ok: false, errori: { _: tx(d.lang, 'vuoto') } };
  return { ok: true, risposte };
}

/** Una risposta come testo semplice (CSV, email, tabella). */
export function rispostaComeTesto(v: ValoreRisposta | undefined | null): string {
  if (v == null) return '';
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

/* --------------------------------------------------------------- render -- */

export interface FormRenderOptions {
  /** Dove inviare le risposte (POST). In anteprima non si invia nulla. */
  actionUrl: string;
  /** Rende assoluto il percorso del logo (l'anteprima `srcDoc` non ha un indirizzo). */
  imageUrl?: (v: string) => string;
  anteprima?: boolean;
  /** Link della firma "Creato con DenQr". */
  firmaHref?: string;
  /** Risultato del quiz già pronto (pagina "grazie" senza JavaScript). */
  esitoHtml?: string;
  /** Paese (ISO) da preselezionare nei campi telefono, di solito dall'IP di chi compila. */
  paese?: string;
  /** Cartella delle bandiere (`<base>/IT.svg`); senza, i campi telefono restano semplici. */
  flagBase?: string;
  /** Niente "Creato con DenQr" sotto la scheda (DenQr IdeaLab sui piani che lo consentono). */
  senzaFirma?: boolean;
  /** Aggiunte di chi riusa il modulo (DenQr IdeaLab): CSS, HTML sotto la scheda, script e classe dell'intestazione. */
  extra?: { css?: string; dopoScheda?: string; script?: string; classeTesta?: string };
}

interface ContestoCampo {
  lang?: string;
  paese?: string;
  flagBase?: string;
}

/** Risultato del quiz come HTML (invio senza JavaScript). Con JavaScript lo disegna lo script. */
export function esitoQuizHtml(d: Pick<DenqrFormData, 'quizShowResult' | 'quizShowCorrect' | 'quizPassText' | 'quizFailText' | 'lang'>, e: EsitoQuiz | null): string {
  if (!e || d.quizShowResult === false) return '';
  const testo = e.superato === true ? d.quizPassText?.trim() || tx(d.lang, 'super') : e.superato === false ? d.quizFailText?.trim() || tx(d.lang, 'non') : '';
  const righe = d.quizShowCorrect
    ? `<ul class="df-dettaglio">${e.dettaglio.map((r) => `<li class="${r.giusta ? 'ok' : 'ko'}">${esc(r.label)}${r.giusta ? '' : `<span>${esc(tx(d.lang, 'giusta'))}${esc((r.corretta ?? []).join(', '))}</span>`}</li>`).join('')}</ul>`
    : '';
  return `<p class="df-punti">${e.punti}<small> / ${e.totale}</small></p>${testo ? `<p class="df-verdetto ${e.superato ? 'ok' : 'ko'}">${esc(testo)}</p>` : ''}${righe}`;
}

export interface FormRendered {
  title: string;
  description: string;
  background: string;
  themeColor: string;
  css: string;
  body: string;
  script: string;
}

const STELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
/** Orologio della pagina "modulo chiuso". */
const OROLOGIO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>';
const SPUNTA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function campoHtml(f: FormField, ctx: ContestoCampo = {}): string {
  const info = FORM_FIELD_INFO[f.kind];
  const id = `c_${esc(f.id)}`;
  const nome = `f_${esc(f.id)}`;
  const etichetta = esc(f.label?.trim() || info.etichetta);
  const obbl = f.required ? ' required' : '';
  const asterisco = f.required ? '<span class="df-obbl" aria-hidden="true">*</span>' : '';
  const aiuto = f.help?.trim() ? `<p class="df-aiuto" id="${id}_a">${esc(f.help)}</p>` : '';
  const descr = f.help?.trim() ? ` aria-describedby="${id}_a"` : '';
  const segnaposto = esc(f.placeholder?.trim() || SEGNAPOSTI_LINGUA[ctx.lang ?? '']?.[f.kind] || info.segnaposto);
  const errore = `<p class="df-errore" id="${id}_e" role="alert" hidden></p>`;
  const obblAttr = f.required ? ' data-obbl="1"' : '';

  if (f.kind === 'sezione') {
    return `<div class="df-sezione"><h2>${etichetta}</h2>${f.help?.trim() ? `<p>${esc(f.help)}</p>` : ''}</div>`;
  }

  const input = (type: string, extra = '') =>
    `<input class="df-input" id="${id}" name="${nome}" type="${type}" placeholder="${segnaposto}"${obbl}${descr}${extra}>`;

  let controllo = '';
  switch (f.kind) {
    case 'nome':
      controllo = input('text', ' autocomplete="name" maxlength="200"');
      break;
    case 'email':
      controllo = input('email', ' autocomplete="email" inputmode="email" maxlength="200"');
      break;
    case 'telefono': {
      /* Prefisso di partenza: il paese di chi apre il modulo; senza (anteprima) quello della lingua del modulo. */
      const dellaLingua = PAESE_DELLA_LINGUA[(ctx.lang as FormLang) in PAESE_DELLA_LINGUA ? (ctx.lang as FormLang) : 'it'];
      const cc = (ctx.paese || dellaLingua).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || dellaLingua;
      const campo = input('tel', ' autocomplete="tel-national" inputmode="tel" maxlength="40"');
      // Senza bandiere (o senza JavaScript) resta il campo semplice di prima.
      controllo = ctx.flagBase
        ? `<div class="df-tel" data-cc="${esc(cc)}" data-flags="${esc(ctx.flagBase)}"><button type="button" class="df-pref" aria-haspopup="listbox" aria-expanded="false"><img class="df-flag" alt="" width="22" height="16"><span class="df-dial"></span><i class="df-freccia" aria-hidden="true"></i></button>${campo}<div class="df-lista" hidden><input type="search" class="df-cerca" placeholder="${esc(tx(ctx.lang, 'cercapaese'))}" aria-label="${esc(tx(ctx.lang, 'cercapaese'))}" autocomplete="off"><ul role="listbox"></ul></div></div>`
        : campo;
      break;
    }
    case 'indirizzo':
      controllo = input('text', ' autocomplete="street-address" maxlength="500"');
      break;
    case 'testo':
      controllo = input('text', ' maxlength="500"');
      break;
    case 'numero':
      controllo = input('text', ' inputmode="decimal"');
      break;
    case 'data':
      controllo = input('date');
      break;
    case 'ora':
      controllo = input('time');
      break;
    case 'paragrafo':
      controllo = `<textarea class="df-input df-area" id="${id}" name="${nome}" rows="4" maxlength="5000" placeholder="${segnaposto}"${obbl}${descr}></textarea>`;
      break;
    case 'tendina':
      controllo = `<div class="df-tendina"><select class="df-input" id="${id}" name="${nome}"${obbl}${descr}><option value="">${segnaposto}</option>${(f.options ?? [])
        .map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)
        .join('')}</select></div>`;
      break;
    case 'scelta':
    case 'multipla': {
      const tipo = f.kind === 'scelta' ? 'radio' : 'checkbox';
      const opzioni = (f.options ?? [])
        .map(
          (o, i) =>
            `<label class="df-opzione"><input type="${tipo}" name="${nome}" value="${esc(o)}"${f.kind === 'scelta' && f.required && i === 0 ? ' required' : ''}><span class="df-segno" aria-hidden="true">${SPUNTA}</span><span>${esc(o)}</span></label>`,
        )
        .join('');
      return `<fieldset class="df-campo" data-campo="${esc(f.id)}"${obblAttr}${descr}><legend class="df-etichetta">${etichetta}${asterisco}</legend>${aiuto}<div class="df-opzioni">${opzioni}</div>${errore}</fieldset>`;
    }
    case 'stelle': {
      const stelle = [5, 4, 3, 2, 1]
        .map(
          (n) =>
            `<input type="radio" id="${id}_${n}" name="${nome}" value="${n}"${f.required && n === 5 ? ' required' : ''}><label for="${id}_${n}" title="${n}/5"><span class="df-sr">${n}/5</span>${STELLA}</label>`,
        )
        .join('');
      return `<fieldset class="df-campo" data-campo="${esc(f.id)}"${obblAttr}${descr}><legend class="df-etichetta">${etichetta}${asterisco}</legend>${aiuto}<div class="df-stelle">${stelle}</div>${errore}</fieldset>`;
    }
  }
  return `<div class="df-campo" data-campo="${esc(f.id)}"${obblAttr}><label class="df-etichetta" for="${id}">${etichetta}${asterisco}</label>${aiuto}${controllo}${errore}</div>`;
}

export function renderDenqrForm(d: DenqrFormData, opts: FormRenderOptions): FormRendered {
  const accento = colore(d.accent, '#163300');
  const sfondo = colore(d.bgColor, '#E8EBE6');
  const suAccento = testoSu(accento);
  const titolo = d.title?.trim() || tx(d.lang, 'modulo');
  const img = (v?: string) => (v?.trim() ? (opts.imageUrl ? opts.imageUrl(v.trim()) : v.trim()) : '');
  const logo = img(d.logo);
  const fondoTesta = colore(d.headerColor, accento);
  const immagineTesta = d.headerType === 'immagine' ? img(d.headerImage) : '';
  const sfondoTesta = immagineTesta
    ? `linear-gradient(rgba(14,15,12,.45),rgba(14,15,12,.55)),url("${immagineTesta.replace(/"/g, '%22')}") center/cover`
    : d.headerType === 'sfumato'
      ? `linear-gradient(135deg,${fondoTesta},${alfa(fondoTesta, 0.72)})`
      : fondoTesta;
  const testoTesta = d.headerText === 'chiaro' ? '#FFFFFF' : d.headerText === 'scuro' ? '#0E0F0C' : /^#[0-9a-f]{6}$/i.test(d.headerText ?? '') ? d.headerText! : immagineTesta ? '#FFFFFF' : testoSu(fondoTesta);
  const allinea = d.headerAlign === 'sinistra' ? 'left' : 'center';
  const titoloPx = d.headerSize === 'piccolo' ? 22 : d.headerSize === 'grande' ? 36 : 28;
  const fondale = img(d.backdrop);
  const campi = (d.fields ?? []).map((f) => campoHtml(f, { lang: d.lang, paese: opts.paese, flagBase: opts.flagBase })).join('');
  const haTelefono = !!opts.flagBase && (d.fields ?? []).some((f) => f.kind === 'telefono');
  const grazieTitolo = d.thanksTitle?.trim() || tx(d.lang, 'graziet');
  const grazieTesto = d.thanksText?.trim() || tx(d.lang, 'graziex');

  const css = `
  .df { min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:24px 16px 40px; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0E0F0C; font-feature-settings:'ss01' on,'cv11' on; }
  .df-scheda { width:100%; max-width:640px; background:#fff; border-radius:28px; box-shadow:0 24px 60px -32px rgba(14,15,12,.35); }
  .df-testa { border-radius:28px 28px 0 0; padding:32px 28px 30px; background:${sfondoTesta}; color:${testoTesta}; text-align:${allinea}; }
  .df-logo { display:block; max-height:64px; max-width:180px; object-fit:contain; margin:0 ${allinea === 'left' ? '0' : 'auto'} 16px; border-radius:12px; }
  .df-testa h1 { margin:0; font-size:${titoloPx}px; line-height:1.15; font-weight:800; letter-spacing:-0.02em; text-wrap:balance; }
  .df-testa p { margin:10px ${allinea === 'left' ? '0' : 'auto'} 0; max-width:46ch; font-size:16px; line-height:1.55; opacity:.88; white-space:pre-line; }
  ${fondale ? `@media (min-width:768px){ body{ background:${sfondo} url("${fondale.replace(/"/g, '%22')}") center/cover fixed !important; } }` : ''}
  .df-corpo { padding:26px 28px 32px; display:flex; flex-direction:column; gap:22px; }
  .df-campo { border:0; margin:0; padding:0; min-width:0; }
  .df-etichetta { display:block; padding:0; margin:0 0 8px; font-size:16px; font-weight:600; line-height:1.4; }
  .df-obbl { color:#C0392B; margin-left:3px; }
  .df-aiuto { margin:-4px 0 8px; font-size:14px; color:#5e615b; line-height:1.45; }
  .df-input { width:100%; min-height:50px; padding:12px 14px; border:1.5px solid #d9dcd5; border-radius:14px; background:#fff; font:inherit; font-size:16px; color:#0E0F0C; transition:border-color .2s, box-shadow .2s; -webkit-appearance:none; appearance:none; }
  .df-input::placeholder { color:#8a8d86; }
  .df-input:focus { outline:none; border-color:${accento}; box-shadow:0 0 0 4px ${alfa(accento, 0.15)}; }
  .df-area { min-height:120px; resize:vertical; line-height:1.5; }
  .df-tendina { position:relative; }
  .df-tendina::after { content:''; position:absolute; right:18px; top:50%; width:8px; height:8px; border-right:2px solid #0E0F0C; border-bottom:2px solid #0E0F0C; transform:translateY(-70%) rotate(45deg); pointer-events:none; }
  .df-tendina .df-input { padding-right:44px; }
  .df-tel { position:relative; display:flex; align-items:stretch; border:1.5px solid #d9dcd5; border-radius:14px; background:#fff; transition:border-color .2s, box-shadow .2s; }
  .df-tel:focus-within { border-color:${accento}; box-shadow:0 0 0 4px ${alfa(accento, 0.15)}; }
  .df-tel .df-input { border:0; box-shadow:none; background:transparent; min-width:0; flex:1; border-radius:0 14px 14px 0; }
  .df-campo.df-ko .df-tel { border-color:#D92D20; }
  .df-pref { flex:none; display:flex; align-items:center; gap:8px; padding:0 12px; border:0; border-right:1.5px solid #ebece8; border-radius:12px 0 0 12px; background:transparent; font:inherit; font-size:16px; color:#0E0F0C; cursor:pointer; }
  .df-pref:hover { background:#f4f6f2; }
  .df-flag { width:22px; height:16px; border-radius:3px; object-fit:cover; box-shadow:0 0 0 1px rgba(0,0,0,.12); }
  .df-freccia { width:7px; height:7px; border-right:2px solid #5e615b; border-bottom:2px solid #5e615b; transform:translateY(-2px) rotate(45deg); }
  .df-lista { position:absolute; z-index:20; left:0; right:0; top:calc(100% + 6px); background:#fff; border:1px solid #d9dcd5; border-radius:16px; box-shadow:0 20px 40px -20px rgba(14,15,12,.4); overflow:hidden; }
  .df-lista[hidden] { display:none; }
  .df-cerca { width:100%; box-sizing:border-box; border:0; border-bottom:1px solid #ebece8; padding:12px 14px; font:inherit; font-size:16px; outline:none; background:transparent; }
  .df-lista ul { list-style:none; margin:0; padding:4px 0; max-height:240px; overflow-y:auto; }
  .df-lista li { display:flex; align-items:center; gap:12px; padding:10px 14px; font-size:15px; cursor:pointer; }
  .df-lista li:hover, .df-lista li[aria-selected=true] { background:#f4f6f2; }
  .df-lista li span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .df-lista li b { font-weight:500; color:#5e615b; }
  .df-opzioni { display:flex; flex-direction:column; gap:8px; }
  .df-opzione { display:flex; align-items:center; gap:12px; min-height:52px; padding:12px 14px; border:1.5px solid #d9dcd5; border-radius:14px; cursor:pointer; font-size:16px; line-height:1.35; transition:border-color .2s, background-color .2s; }
  .df-opzione:hover { border-color:${alfa(accento, 0.5)}; }
  .df-opzione input { position:absolute; opacity:0; width:1px; height:1px; }
  .df-segno { flex:none; display:flex; align-items:center; justify-content:center; width:22px; height:22px; border:1.5px solid #b9bdb4; border-radius:7px; color:transparent; transition:background-color .2s, border-color .2s; }
  .df-opzione input[type=radio] + .df-segno { border-radius:999px; }
  .df-segno svg { width:14px; height:14px; }
  .df-opzione:has(input:checked) { border-color:${accento}; background:${alfa(accento, 0.07)}; }
  .df-opzione input:checked + .df-segno { background:${accento}; border-color:${accento}; color:${suAccento}; }
  .df-opzione:has(input:focus-visible) { box-shadow:0 0 0 4px ${alfa(accento, 0.2)}; }
  .df-stelle { display:inline-flex; flex-direction:row-reverse; gap:4px; }
  .df-stelle input { position:absolute; opacity:0; width:1px; height:1px; }
  .df-stelle label { cursor:pointer; color:#d9dcd5; transition:color .15s, transform .15s; }
  .df-stelle label svg { width:40px; height:40px; fill:currentColor; display:block; }
  .df-stelle label:hover, .df-stelle label:hover ~ label, .df-stelle input:checked ~ label { color:#F5B301; }
  .df-stelle input:focus-visible + label { transform:scale(1.1); }
  .df-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
  .df-sezione { padding-top:8px; border-top:1px solid #ebece8; }
  .df-sezione h2 { margin:14px 0 0; font-size:20px; font-weight:800; letter-spacing:-0.01em; }
  .df-sezione p { margin:6px 0 0; font-size:15px; color:#3a3d38; line-height:1.5; }
  .df-errore { margin:8px 0 0; font-size:14px; font-weight:600; color:#B42318; }
  .df-campo.df-ko .df-input, .df-campo.df-ko .df-opzione { border-color:#D92D20; }
  .df-invia { margin-top:6px; width:100%; min-height:54px; border:0; border-radius:999px; background:${accento}; color:${suAccento}; font:inherit; font-size:17px; font-weight:700; cursor:pointer; transition:transform .15s, opacity .2s; }
  .df-invia:hover { opacity:.92; } .df-invia:active { transform:scale(.99); }
  .df-invia:disabled { opacity:.6; cursor:progress; }
  .df-invia:focus-visible { outline:3px solid ${alfa(accento, 0.35)}; outline-offset:3px; }
  .df-generale { margin:0; font-size:14px; font-weight:600; color:#B42318; text-align:center; }
  .df-grazie { padding:56px 28px 60px; text-align:center; }
  .df-grazie .df-ok { width:72px; height:72px; margin:0 auto; display:flex; align-items:center; justify-content:center; border-radius:999px; background:${accento}; color:${suAccento}; }
  .df-grazie .df-ok svg { width:36px; height:36px; }
  .df-grazie h2 { margin:22px 0 0; font-size:26px; font-weight:800; letter-spacing:-0.02em; }
  .df-grazie p { margin:10px auto 0; max-width:40ch; font-size:16px; color:#3a3d38; line-height:1.55; white-space:pre-line; }
  .df-esito { margin:24px auto 0; max-width:420px; padding:20px; border-radius:20px; background:#f4f6f2; text-align:center; }
  .df-esito[hidden] { display:none; }
  .df-punti { margin:0; font-size:40px; font-weight:800; letter-spacing:-0.02em; line-height:1; }
  .df-punti small { font-size:18px; font-weight:600; color:#5e615b; }
  .df-verdetto { margin:10px 0 0 !important; font-size:16px; font-weight:700; }
  .df-verdetto.ok { color:#1d6b2f; } .df-verdetto.ko { color:#B42318; }
  .df-dettaglio { margin:16px 0 0; padding:0; list-style:none; text-align:left; display:flex; flex-direction:column; gap:8px; }
  .df-dettaglio li { font-size:15px; line-height:1.4; padding:10px 12px; border-radius:12px; background:#fff; }
  .df-dettaglio li.ok::before { content:'✓ '; color:#1d6b2f; font-weight:800; } .df-dettaglio li.ko::before { content:'✕ '; color:#B42318; font-weight:800; }
  .df-dettaglio li span { display:block; margin-top:2px; font-size:14px; color:#5e615b; }
  .df-trappola { position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden; }
  ${FIRMA_DENQR_CSS}
  @media (max-width:480px) { .df { padding:12px 10px 32px; } .df-testa { padding:26px 20px 24px; } .df-corpo { padding:22px 20px 26px; } .df-testa h1 { font-size:${Math.min(titoloPx, 26)}px; } }
  @media (prefers-reduced-motion:reduce) { .df * { transition:none !important; } }${opts.extra?.css ?? ''}`;

  const firma = opts.senzaFirma ? '' : firmaDenqr({ href: opts.firmaHref, lang: d.lang, origine: 'form', anteprima: opts.anteprima });

  const body = `<main class="df"><div class="df-scheda">
  <div id="df-modulo">
    <header class="df-testa${opts.extra?.classeTesta ? ` ${esc(opts.extra.classeTesta)}` : ''}"><div class="tt-blocco">${logo ? `<img class="df-logo" src="${esc(logo)}" alt="">` : ''}<h1>${esc(titolo)}</h1>${d.description?.trim() ? `<p>${esc(d.description)}</p>` : ''}</div></header>
    <form class="df-corpo" method="post" action="${esc(opts.actionUrl)}" novalidate>
      ${campi || '<p class="df-aiuto">Aggiungi un campo per iniziare.</p>'}
      <div class="df-trappola" aria-hidden="true"><label>Sito <input type="text" name="sito" tabindex="-1" autocomplete="off"></label></div>
      <p class="df-generale" id="df-generale" role="alert" hidden></p>
      <button class="df-invia" type="submit">${esc(d.submitLabel?.trim() || tx(d.lang, 'invia'))}</button>
    </form>
  </div>
  <div class="df-grazie" id="df-grazie" hidden><div class="df-ok">${SPUNTA}</div><h2>${esc(grazieTitolo)}</h2><p>${esc(grazieTesto)}</p><div class="df-esito" id="df-esito"${opts.esitoHtml ? '' : ' hidden'}>${opts.esitoHtml ?? ''}</div></div>
</div>${opts.extra?.dopoScheda ?? ''}${firma}</main>`;

  /* Invio con fetch e risposta JSON; senza JavaScript il modulo si invia lo
     stesso (POST classico) e il server risponde con la pagina "grazie". */
  const script = `(function(){
var form=document.querySelector('.df-corpo'); if(!form) return;
var anteprima=${opts.anteprima ? 'true' : 'false'};
function pulisci(){form.querySelectorAll('.df-campo').forEach(function(c){c.classList.remove('df-ko');var e=c.querySelector('.df-errore');if(e){e.hidden=true;e.textContent='';}});var g=document.getElementById('df-generale');g.hidden=true;g.textContent='';}
function mostra(err){var primo=null;Object.keys(err).forEach(function(id){var c=form.querySelector('[data-campo="'+id.replace(/"/g,'')+'"]');if(!c){var g=document.getElementById('df-generale');g.textContent=err[id];g.hidden=false;return;}c.classList.add('df-ko');var e=c.querySelector('.df-errore');if(e){e.textContent=err[id];e.hidden=false;}if(!primo)primo=c;});if(primo){primo.scrollIntoView({behavior:'smooth',block:'center'});var i=primo.querySelector('input,textarea,select');if(i)i.focus({preventScroll:true});}}
var PT=${JSON.stringify({ pass: d.quizPassText?.trim() || tx(d.lang, 'super'), fail: d.quizFailText?.trim() || tx(d.lang, 'non'), giustaT: tx(d.lang, 'giusta'), obbl: tx(d.lang, 'obbl'), rete: tx(d.lang, 'rete'), fallito: tx(d.lang, 'fallito'), show: d.quizShowResult !== false, giuste: !!d.quizShowCorrect }).replace(/</g, '\\u003c')};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function esito(es){var b=document.getElementById('df-esito');if(!b||!es||!PT.show)return;b.textContent='';var p=el('p','df-punti',String(es.punti));p.appendChild(el('small','',' / '+es.totale));b.appendChild(p);if(es.superato!==null){b.appendChild(el('p','df-verdetto '+(es.superato?'ok':'ko'),es.superato?PT.pass:PT.fail));}
if(PT.giuste&&es.dettaglio){var ul=el('ul','df-dettaglio');es.dettaglio.forEach(function(r){var li=el('li',r.giusta?'ok':'ko',r.label);if(!r.giusta&&r.corretta)li.appendChild(el('span','',PT.giustaT+r.corretta.join(', ')));ul.appendChild(li);});b.appendChild(ul);}b.hidden=false;}
function grazie(es){document.getElementById('df-modulo').hidden=true;var g=document.getElementById('df-grazie');g.hidden=false;esito(es);window.scrollTo({top:0,behavior:'smooth'});}
function sistemato(ev){var c=ev.target.closest&&ev.target.closest('.df-ko');if(!c)return;c.classList.remove('df-ko');var e=c.querySelector('.df-errore');if(e){e.hidden=true;e.textContent='';}}
form.addEventListener('input',sistemato);form.addEventListener('change',sistemato);
${haTelefono ? `var PAESI=${JSON.stringify(paesiTelefono(d.lang)).replace(/</g, '\\u003c')};
function bandiere(){document.querySelectorAll('.df-tel').forEach(function(box){
var inp=box.querySelector('.df-input'),btn=box.querySelector('.df-pref'),lista=box.querySelector('.df-lista'),ul=lista.querySelector('ul'),cerca=lista.querySelector('.df-cerca'),flag=box.querySelector('.df-flag'),dial=box.querySelector('.df-dial'),base=box.getAttribute('data-flags');
var nome=inp.name;inp.removeAttribute('name');var nasc=document.createElement('input');nasc.type='hidden';nasc.name=nome;box.appendChild(nasc);
var cc=box.getAttribute('data-cc');
function paese(c){for(var i=0;i<PAESI.length;i++)if(PAESI[i].cc===c)return PAESI[i];return PAESI[0];}
function aggiorna(){var p=paese(cc);flag.src=base+'/'+p.cc+'.svg';dial.textContent='+'+p.prefisso;var n=inp.value.replace(/[^\\d\\s().-]/g,'').trim();nasc.value=n?'+'+p.prefisso+' '+n:'';}
function scegli(c){cc=c;aggiorna();chiudi();inp.focus();}
function disegna(q){q=(q||'').toLowerCase().replace(/^\\+/,'');ul.textContent='';PAESI.forEach(function(p){if(q&&p.nome.toLowerCase().indexOf(q)<0&&p.cc.toLowerCase()!==q&&p.prefisso.indexOf(q)!==0)return;var li=document.createElement('li');li.setAttribute('role','option');li.setAttribute('aria-selected',p.cc===cc?'true':'false');var im=document.createElement('img');im.className='df-flag';im.alt='';im.width=22;im.height=16;im.loading='lazy';im.src=base+'/'+p.cc+'.svg';var sp=document.createElement('span');sp.textContent=p.nome;var b=document.createElement('b');b.textContent='+'+p.prefisso;li.appendChild(im);li.appendChild(sp);li.appendChild(b);li.addEventListener('click',function(){scegli(p.cc);});ul.appendChild(li);});}
function apri(){disegna('');cerca.value='';lista.hidden=false;btn.setAttribute('aria-expanded','true');cerca.focus();}
function chiudi(){lista.hidden=true;btn.setAttribute('aria-expanded','false');}
btn.addEventListener('click',function(){if(lista.hidden)apri();else chiudi();});
cerca.addEventListener('input',function(){disegna(cerca.value);});
document.addEventListener('mousedown',function(e){if(!box.contains(e.target))chiudi();});
box.addEventListener('keydown',function(e){if(e.key==='Escape'){chiudi();btn.focus();}});
inp.addEventListener('input',function(){var v=inp.value.trim();if(v.charAt(0)==='+'){var d=v.replace(/\\D/g,'');for(var n=4;n>0;n--){var pre=d.slice(0,n);var t=PAESI.filter(function(p){return p.prefisso===pre;})[0];if(t){cc=t.cc;inp.value=d.slice(n);break;}}}aggiorna();});
aggiorna();
});}
bandiere();` : ''}

form.addEventListener('submit',function(ev){ev.preventDefault();pulisci();
var dati={};new FormData(form).forEach(function(v,k){if(k.indexOf('f_')!==0)return;var id=k.slice(2);if(dati[id]===undefined)dati[id]=v;else if(Array.isArray(dati[id]))dati[id].push(v);else dati[id]=[dati[id],v];});
form.querySelectorAll('input[type=checkbox]').forEach(function(c){var id=c.name.slice(2);if(dati[id]!==undefined&&!Array.isArray(dati[id]))dati[id]=[dati[id]];});
var mancanti={};form.querySelectorAll('[data-obbl]').forEach(function(c){var id=c.getAttribute('data-campo');var v=dati[id];if(v===undefined||String(v).trim()===''||(Array.isArray(v)&&!v.length))mancanti[id]=PT.obbl;});
if(Object.keys(mancanti).length){mostra(mancanti);return;}
if(anteprima){grazie();return;}
var b=form.querySelector('.df-invia');b.disabled=true;
fetch(form.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({risposte:dati,sito:(form.elements.sito||{}).value||''})})
.then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})
.then(function(x){b.disabled=false;if(x.ok){grazie(x.j&&x.j.esito);return;}mostra(x.j&&x.j.errori?x.j.errori:{_:(x.j&&x.j.messaggio)||PT.fallito});})
.catch(function(){b.disabled=false;mostra({_:PT.rete});});
});
})();`;

  return {
    title: titolo,
    description: d.description?.trim() ?? '',
    background: sfondo,
    themeColor: sfondo,
    css,
    body,
    script: opts.extra?.script ? `${script}\n${opts.extra.script}` : script,
  };
}

/** Documento HTML completo della pagina pubblica del modulo. */
export function denqrFormDocument(d: DenqrFormData, opts: FormRenderOptions & { url?: string }): string {
  const r = renderDenqrForm(d, opts);
  return `<!doctype html>
<html lang="${d.lang && d.lang in FORM_LINGUE ? d.lang : 'it'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(r.title)}</title>
${r.description ? `<meta name="description" content="${esc(r.description.slice(0, 200))}">` : ''}
<meta property="og:title" content="${esc(r.title)}">
${r.description ? `<meta property="og:description" content="${esc(r.description.slice(0, 200))}">` : ''}
${opts.url ? `<meta property="og:url" content="${esc(opts.url)}">` : ''}
<meta name="robots" content="noindex">
<meta name="theme-color" content="${esc(r.themeColor)}">
<style>
  *,*::before,*::after { box-sizing:border-box; }
  html,body { margin:0; min-height:100%; }
  body { background:${r.background}; -webkit-font-smoothing:antialiased; padding-bottom:env(safe-area-inset-bottom); }
  ${r.css}
</style>
</head>
<body>${r.body}<script>${r.script}</script></body>
</html>`;
}

/** Pagina "grazie" per l'invio senza JavaScript (POST classico). */
/** Titolo e testo della pagina "chiuso": quelli del proprietario o i predefiniti nella lingua del modulo. */
export function testiChiusura(d: Pick<DenqrFormData, 'closedTitle' | 'closedText' | 'lang'>): { titolo: string; testo: string } {
  return { titolo: d.closedTitle?.trim() || tx(d.lang, 'chiusot'), testo: d.closedText?.trim() || tx(d.lang, 'chiusox') };
}

/** Il modulo ha superato la data di chiusura scelta dal proprietario. */
export function moduloChiuso(d: Pick<DenqrFormData, 'closesAt' | 'closed'>, ora: Date = new Date()): boolean {
  return motivoChiusura(d, ora) !== null;
}

/** Perché il modulo è chiuso: 'manuale' (interruttore del proprietario), 'scadenza' (data superata) o null se è aperto. */
export function motivoChiusura(d: Pick<DenqrFormData, 'closesAt' | 'closed'>, ora: Date = new Date()): 'manuale' | 'scadenza' | null {
  if (d.closed) return 'manuale';
  if (!d.closesAt) return null;
  const t = Date.parse(d.closesAt);
  return Number.isFinite(t) && t <= ora.getTime() ? 'scadenza' : null;
}

/**
 * Pagina mostrata quando il modulo è chiuso: stessa intestazione e stessi
 * colori del modulo, un orologio al posto della spunta e il messaggio scelto
 * dal proprietario ("Sondaggio chiuso", "Iscrizioni chiuse"…).
 */
export function denqrFormChiusoDocument(d: DenqrFormData, opts: Omit<FormRenderOptions, 'actionUrl' | 'esitoHtml'>): string {
  const { titolo, testo } = testiChiusura(d);
  return denqrFormGrazieDocument({ ...d, thanksTitle: titolo, thanksText: testo }, opts).replace(
    `<div class="df-ok">${SPUNTA}</div>`,
    `<div class="df-ok">${OROLOGIO}</div>`,
  );
}

export function denqrFormGrazieDocument(d: DenqrFormData, opts: Omit<FormRenderOptions, 'actionUrl'>): string {
  const r = renderDenqrForm(d, { ...opts, actionUrl: '#' });
  const corpo = r.body
    .replace('<div id="df-modulo">', '<div id="df-modulo" hidden>')
    .replace('<div class="df-grazie" id="df-grazie" hidden>', '<div class="df-grazie" id="df-grazie">');
  return `<!doctype html><html lang="${d.lang && d.lang in FORM_LINGUE ? d.lang : 'it'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(d.thanksTitle?.trim() || tx(d.lang, 'graziet'))}</title><meta name="robots" content="noindex"><style>*,*::before,*::after{box-sizing:border-box}html,body{margin:0;min-height:100%}body{background:${r.background};-webkit-font-smoothing:antialiased}${r.css}</style></head><body>${corpo}</body></html>`;
}
