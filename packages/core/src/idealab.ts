/**
 * DenQr IdeaLab: un laboratorio di idee che si apre inquadrando un QR. Chi
 * lo apre lascia un'idea (titolo, descrizione e, se il proprietario li
 * chiede, categoria e contatti; oppure in forma anonima); il proprietario le
 * legge in dashboard, le approva o le rifiuta, e quelle approvate e
 * pubblicate compaiono in "Idee della community", dove si possono votare.
 *
 * La pagina pubblica è un DenQr Form con campi fissi: stesso renderer,
 * stesso aspetto e stessa validazione (browser e server), così IdeaLab non
 * ha un secondo motore di moduli da tenere allineato. Le parti in più
 * (interruttore anonimo, sezione community, voti) arrivano dagli agganci
 * `extra` del renderer.
 */

import { denqrFormDocument, validaRisposte, type DenqrFormData, type FormField, type FormLang, type FormRenderOptions } from './denqr-form.js';
import type { PlanFeatures } from './entitlements.js';
import { cssTestata, testataPulita, type Testata } from './testata.js';

export const IDEALAB_LIMITI = { titolo: 120, descrizione: 1000, ideaTitolo: 150, ideaDescrizione: 3000, nome: 100, email: 200, telefono: 40, categorie: 20, categoria: 40 } as const;

/** Stati di un'idea: nuova (appena arrivata), approvata, rifiutata. */
export const IDEA_STATI = ['nuova', 'approvata', 'rifiutata'] as const;
export type IdeaStato = (typeof IDEA_STATI)[number];

/** Email al partecipante: conferma di ricezione, approvazione, rifiuto. */
export const IDEA_EMAIL_TIPI = ['ricevuta', 'approvata', 'rifiutata'] as const;
export type IdeaEmailTipo = (typeof IDEA_EMAIL_TIPI)[number];

export interface IdeaLabData {
  title: string;
  description?: string;
  /** Lingua dei testi fissi della pagina (etichette, pulsante, grazie) e delle email al partecipante. */
  lang?: FormLang;
  /** Testi fissi nella lingua del browser di chi apre la pagina, se è una delle 6; altrimenti `lang`. */
  autoLang?: boolean;
  /** Interruttore "Invia idea in forma anonima" sulla pagina. */
  allowAnonymous?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  /** Email obbligatoria (solo per gli invii non anonimi, e solo se il campo si vede). */
  requireEmail?: boolean;
  categoriesEnabled?: boolean;
  categories?: string[];
  /** Voti pubblici in "Idee della community". */
  voting?: boolean;
  /** Un'idea approvata entra subito in "Idee della community"; altrimenti la pubblica il proprietario. */
  autoPublish?: boolean;
  confirmEmail?: boolean;
  approvalEmail?: boolean;
  rejectionEmail?: boolean;
  /** Pagina pubblica senza "Creato con DenQr" (vale solo sui piani che lo includono). */
  hideBranding?: boolean;
  /** Intestazione personalizzata (sfondo, foto, posizione del testo); assente = quella verde di sempre. */
  testata?: Testata;
}

export type IdeaLabImpostazioni = Required<Omit<IdeaLabData, 'title' | 'description' | 'lang' | 'testata'>>;

/** Valori per i laboratori che non li hanno ancora scelti (anche quelli creati prima delle impostazioni). */
export const IDEALAB_IMPOSTAZIONI_DEFAULT: IdeaLabImpostazioni = {
  autoLang: true,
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
  hideBranding: false,
};

/** Categorie pulite: senza spazi in eccesso, senza doppioni né vuote, entro i limiti. */
export function pulisciCategorie(lista: unknown): string[] {
  if (!Array.isArray(lista)) return [];
  const viste = new Set<string>();
  const out: string[] = [];
  for (const x of lista) {
    const c = String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, IDEALAB_LIMITI.categoria);
    const k = c.toLowerCase();
    if (!c || viste.has(k)) continue;
    viste.add(k);
    out.push(c);
    if (out.length >= IDEALAB_LIMITI.categorie) break;
  }
  return out;
}

/** Le impostazioni del laboratorio, complete (i valori mancanti prendono il default). */
export function idealabImpostazioni(d: Partial<IdeaLabData>): IdeaLabImpostazioni {
  const b = (v: unknown, def: boolean) => (typeof v === 'boolean' ? v : def);
  const D = IDEALAB_IMPOSTAZIONI_DEFAULT;
  const showEmail = b(d.showEmail, D.showEmail);
  return {
    autoLang: b(d.autoLang, D.autoLang),
    allowAnonymous: b(d.allowAnonymous, D.allowAnonymous),
    showEmail,
    showPhone: b(d.showPhone, D.showPhone),
    requireEmail: showEmail && b(d.requireEmail, D.requireEmail),
    categoriesEnabled: b(d.categoriesEnabled, D.categoriesEnabled),
    categories: pulisciCategorie(d.categories),
    voting: b(d.voting, D.voting),
    autoPublish: b(d.autoPublish, D.autoPublish),
    confirmEmail: b(d.confirmEmail, D.confirmEmail),
    approvalEmail: b(d.approvalEmail, D.approvalEmail),
    rejectionEmail: b(d.rejectionEmail, D.rejectionEmail),
    hideBranding: b(d.hideBranding, D.hideBranding),
  };
}

/* ------------------------------------------------------- limiti di piano -- */

/** Quello che il piano dell'account consente a DenQr IdeaLab (da `plans.features`). */
export interface IdeaLabLimitiPiano {
  /** Laboratori attivi; `null` = illimitati. */
  spazi: number | null;
  /** Idee ricevute al mese, per tutto l'account; `null` = illimitate. */
  ideeMese: number | null;
  /** Categorie per laboratorio; `null` = illimitate. */
  categorie: number | null;
  voti: boolean;
  /** Email ai partecipanti al mese; 0 = nessuna, `null` = illimitate. */
  emailMese: number | null;
  csv: boolean;
  senzaMarchio: boolean;
}

/** Quando i limiti del piano non si conoscono (configurazione in cache da prima del deploy): quelli del Free. */
export const LIMITI_IDEALAB_PRUDENTI: IdeaLabLimitiPiano = { spazi: 1, ideeMese: 20, categorie: 3, voti: false, emailMese: 0, csv: false, senzaMarchio: false };

export function limitiIdeaLab(f: Pick<PlanFeatures, 'idealab_limit' | 'idealab_ideas_per_month' | 'idealab_categories_limit' | 'idealab_voting' | 'idealab_emails_per_month' | 'idealab_csv_export' | 'idealab_hide_branding'>): IdeaLabLimitiPiano {
  return {
    spazi: f.idealab_limit,
    ideeMese: f.idealab_ideas_per_month,
    categorie: f.idealab_categories_limit,
    voti: f.idealab_voting,
    emailMese: f.idealab_emails_per_month,
    csv: f.idealab_csv_export,
    senzaMarchio: f.idealab_hide_branding,
  };
}

/**
 * Il laboratorio come lo consente il piano attuale: dopo un cambio a un
 * piano inferiore le impostazioni salvate restano (si ritrovano tornando su),
 * ma la pagina pubblica usa solo ciò che il piano include: niente voti,
 * le prime N categorie, il marchio DenQr.
 */
export function idealabEntroIlPiano<T extends IdeaLabData>(d: T, l: IdeaLabLimitiPiano): T {
  const categorie = pulisciCategorie(d.categories);
  return {
    ...d,
    voting: Boolean(d.voting) && l.voti,
    categories: l.categorie === null ? categorie : categorie.slice(0, l.categorie),
    hideBranding: Boolean(d.hideBranding) && l.senzaMarchio,
  };
}

/** Cosa del laboratorio supera il piano: per rifiutare un salvataggio con un messaggio chiaro. */
export function idealabFuoriPiano(d: Partial<IdeaLabData>, l: IdeaLabLimitiPiano): { motivo: 'voti' | 'categorie' | 'marchio'; limite?: number } | null {
  if (d.voting && !l.voti) return { motivo: 'voti' };
  if (l.categorie !== null && d.categoriesEnabled && pulisciCategorie(d.categories).length > l.categorie) return { motivo: 'categorie', limite: l.categorie };
  if (d.hideBranding && !l.senzaMarchio) return { motivo: 'marchio' };
  return null;
}

/** Il laboratorio può mandare almeno un'email al partecipante: solo allora ha senso chiedere il consenso. */
export const idealabMandaEmail = (i: IdeaLabImpostazioni) => i.showEmail && (i.confirmEmail || i.approvalEmail || i.rejectionEmail);

/** Categorie mostrate nella tendina (attive e almeno una). */
const categorieAttive = (i: IdeaLabImpostazioni) => (i.categoriesEnabled ? i.categories : []);

interface Testi {
  nome: string;
  email: string;
  emailObbl: string;
  emailAiuto: string;
  telefono: string;
  titolo: string;
  titoloSegnaposto: string;
  categoria: string;
  categoriaSegnaposto: string;
  descrizione: string;
  descrizioneSegnaposto: string;
  anonimo: string;
  anonimoEtichetta: string;
  aggiornamenti: string;
  aggiornamentiEtichetta: string;
  invia: string;
  graziet: string;
  graziex: string;
  community: string;
  communitySub: string;
  communitySubVoti: string;
  approvata: string;
  vota: string;
  votata: string;
  voto1: string;
  voti: string;
  votoNo: string;
  votiChiusi: string;
  troppiVoti: string;
  troppeIdee: string;
  chiuso: string;
  fallito: string;
  pieno: string;
}

const TESTI: Record<FormLang, Testi> = {
  it: {
    nome: 'Nome (facoltativo)',
    email: 'Email (facoltativa)',
    emailObbl: 'Email',
    emailAiuto: 'La usiamo solo per gli aggiornamenti su questa idea.',
    telefono: 'Telefono (facoltativo)',
    titolo: 'Titolo idea',
    titoloSegnaposto: 'In poche parole',
    categoria: 'Categoria',
    categoriaSegnaposto: 'Scegli una categoria',
    descrizione: 'Descrizione idea',
    descrizioneSegnaposto: 'Racconta la tua idea',
    anonimo: 'Invia idea in forma anonima',
    anonimoEtichetta: 'Invio anonimo',
    aggiornamenti: 'Voglio ricevere aggiornamenti sulla mia idea via email.',
    aggiornamentiEtichetta: 'Aggiornamenti',
    invia: 'Invia idea',
    graziet: 'Grazie!',
    graziex: 'La tua idea è stata inviata.',
    community: 'Idee della community',
    communitySub: 'Le idee approvate dal laboratorio.',
    communitySubVoti: 'Le idee approvate dal laboratorio. Vota quelle che preferisci.',
    approvata: 'Approvata',
    vota: 'Vota',
    votata: 'Votata',
    voto1: '1 voto',
    voti: '{n} voti',
    votoNo: 'Voto non registrato. Riprova tra poco.',
    votiChiusi: 'Le votazioni non sono attive.',
    troppiVoti: 'Troppi voti in poco tempo. Riprova più tardi.',
    troppeIdee: 'Hai inviato troppe idee. Riprova tra qualche minuto.',
    chiuso: 'Questo laboratorio non accetta più idee.',
    fallito: 'Invio non riuscito. Riprova tra poco.',
    pieno: 'Questo laboratorio ha già ricevuto tutte le idee previste per questo mese. Riprova il mese prossimo.',
  },
  en: {
    nome: 'Name (optional)',
    email: 'Email (optional)',
    emailObbl: 'Email',
    emailAiuto: 'We only use it for updates about this idea.',
    telefono: 'Phone (optional)',
    titolo: 'Idea title',
    titoloSegnaposto: 'In a few words',
    categoria: 'Category',
    categoriaSegnaposto: 'Choose a category',
    descrizione: 'Idea description',
    descrizioneSegnaposto: 'Tell us about your idea',
    anonimo: 'Send idea anonymously',
    anonimoEtichetta: 'Anonymous submission',
    aggiornamenti: 'I want to receive email updates about my idea.',
    aggiornamentiEtichetta: 'Updates',
    invia: 'Send idea',
    graziet: 'Thank you!',
    graziex: 'Your idea has been sent.',
    community: 'Community ideas',
    communitySub: 'Ideas approved by the lab.',
    communitySubVoti: 'Ideas approved by the lab. Vote for your favourites.',
    approvata: 'Approved',
    vota: 'Vote',
    votata: 'Voted',
    voto1: '1 vote',
    voti: '{n} votes',
    votoNo: 'Vote not recorded. Please try again shortly.',
    votiChiusi: 'Voting is not open.',
    troppiVoti: 'Too many votes in a short time. Please try again later.',
    troppeIdee: 'You sent too many ideas. Please try again in a few minutes.',
    chiuso: 'This lab is no longer accepting ideas.',
    fallito: 'Sending failed. Please try again shortly.',
    pieno: 'This lab has already received all the ideas planned for this month. Please try again next month.',
  },
  fr: {
    nome: 'Nom (facultatif)',
    email: 'E-mail (facultatif)',
    emailObbl: 'E-mail',
    emailAiuto: 'Nous l’utilisons uniquement pour les nouvelles de cette idée.',
    telefono: 'Téléphone (facultatif)',
    titolo: 'Titre de l’idée',
    titoloSegnaposto: 'En quelques mots',
    categoria: 'Catégorie',
    categoriaSegnaposto: 'Choisissez une catégorie',
    descrizione: 'Description de l’idée',
    descrizioneSegnaposto: 'Racontez votre idée',
    anonimo: 'Envoyer l’idée de façon anonyme',
    anonimoEtichetta: 'Envoi anonyme',
    aggiornamenti: 'Je souhaite recevoir des nouvelles de mon idée par e-mail.',
    aggiornamentiEtichetta: 'Nouvelles',
    invia: 'Envoyer l’idée',
    graziet: 'Merci !',
    graziex: 'Votre idée a bien été envoyée.',
    community: 'Idées de la communauté',
    communitySub: 'Les idées approuvées par le laboratoire.',
    communitySubVoti: 'Les idées approuvées par le laboratoire. Votez pour vos préférées.',
    approvata: 'Approuvée',
    vota: 'Voter',
    votata: 'Votée',
    voto1: '1 vote',
    voti: '{n} votes',
    votoNo: 'Vote non enregistré. Réessayez dans un instant.',
    votiChiusi: 'Les votes ne sont pas ouverts.',
    troppiVoti: 'Trop de votes en peu de temps. Réessayez plus tard.',
    troppeIdee: 'Vous avez envoyé trop d’idées. Réessayez dans quelques minutes.',
    chiuso: 'Ce laboratoire n’accepte plus d’idées.',
    fallito: 'L’envoi a échoué. Réessayez dans un instant.',
    pieno: 'Ce laboratoire a déjà reçu toutes les idées prévues pour ce mois. Réessayez le mois prochain.',
  },
  de: {
    nome: 'Name (optional)',
    email: 'E-Mail (optional)',
    emailObbl: 'E-Mail',
    emailAiuto: 'Wir nutzen sie nur für Neuigkeiten zu dieser Idee.',
    telefono: 'Telefon (optional)',
    titolo: 'Titel der Idee',
    titoloSegnaposto: 'In wenigen Worten',
    categoria: 'Kategorie',
    categoriaSegnaposto: 'Kategorie wählen',
    descrizione: 'Beschreibung der Idee',
    descrizioneSegnaposto: 'Erzählen Sie von Ihrer Idee',
    anonimo: 'Idee anonym senden',
    anonimoEtichetta: 'Anonym senden',
    aggiornamenti: 'Ich möchte per E-Mail Neuigkeiten zu meiner Idee erhalten.',
    aggiornamentiEtichetta: 'Neuigkeiten',
    invia: 'Idee senden',
    graziet: 'Danke!',
    graziex: 'Ihre Idee wurde gesendet.',
    community: 'Ideen der Community',
    communitySub: 'Vom Labor freigegebene Ideen.',
    communitySubVoti: 'Vom Labor freigegebene Ideen. Stimmen Sie für Ihre Favoriten.',
    approvata: 'Freigegeben',
    vota: 'Abstimmen',
    votata: 'Abgestimmt',
    voto1: '1 Stimme',
    voti: '{n} Stimmen',
    votoNo: 'Stimme nicht gespeichert. Bitte gleich noch einmal versuchen.',
    votiChiusi: 'Die Abstimmung ist nicht aktiv.',
    troppiVoti: 'Zu viele Stimmen in kurzer Zeit. Bitte später erneut versuchen.',
    troppeIdee: 'Sie haben zu viele Ideen gesendet. Bitte in ein paar Minuten erneut versuchen.',
    chiuso: 'Dieses Labor nimmt keine Ideen mehr an.',
    fallito: 'Senden fehlgeschlagen. Bitte gleich noch einmal versuchen.',
    pieno: 'Dieses Labor hat bereits alle für diesen Monat vorgesehenen Ideen erhalten. Bitte nächsten Monat erneut versuchen.',
  },
  es: {
    nome: 'Nombre (opcional)',
    email: 'Email (opcional)',
    emailObbl: 'Email',
    emailAiuto: 'Solo lo usamos para darte novedades sobre esta idea.',
    telefono: 'Teléfono (opcional)',
    titolo: 'Título de la idea',
    titoloSegnaposto: 'En pocas palabras',
    categoria: 'Categoría',
    categoriaSegnaposto: 'Elige una categoría',
    descrizione: 'Descripción de la idea',
    descrizioneSegnaposto: 'Cuéntanos tu idea',
    anonimo: 'Enviar la idea de forma anónima',
    anonimoEtichetta: 'Envío anónimo',
    aggiornamenti: 'Quiero recibir novedades sobre mi idea por email.',
    aggiornamentiEtichetta: 'Novedades',
    invia: 'Enviar idea',
    graziet: '¡Gracias!',
    graziex: 'Tu idea ha sido enviada.',
    community: 'Ideas de la comunidad',
    communitySub: 'Las ideas aprobadas por el laboratorio.',
    communitySubVoti: 'Las ideas aprobadas por el laboratorio. Vota tus favoritas.',
    approvata: 'Aprobada',
    vota: 'Votar',
    votata: 'Votada',
    voto1: '1 voto',
    voti: '{n} votos',
    votoNo: 'Voto no registrado. Inténtalo de nuevo en un momento.',
    votiChiusi: 'Las votaciones no están activas.',
    troppiVoti: 'Demasiados votos en poco tiempo. Inténtalo más tarde.',
    troppeIdee: 'Has enviado demasiadas ideas. Inténtalo de nuevo en unos minutos.',
    chiuso: 'Este laboratorio ya no acepta ideas.',
    fallito: 'No se ha podido enviar. Inténtalo de nuevo en un momento.',
    pieno: 'Este laboratorio ya ha recibido todas las ideas previstas para este mes. Inténtalo de nuevo el mes que viene.',
  },
  pt: {
    nome: 'Nome (opcional)',
    email: 'E-mail (opcional)',
    emailObbl: 'E-mail',
    emailAiuto: 'Usamos só para enviar novidades sobre esta ideia.',
    telefono: 'Telefone (opcional)',
    titolo: 'Título da ideia',
    titoloSegnaposto: 'Em poucas palavras',
    categoria: 'Categoria',
    categoriaSegnaposto: 'Escolha uma categoria',
    descrizione: 'Descrição da ideia',
    descrizioneSegnaposto: 'Conte a sua ideia',
    anonimo: 'Enviar a ideia de forma anônima',
    anonimoEtichetta: 'Envio anônimo',
    aggiornamenti: 'Quero receber novidades sobre a minha ideia por e-mail.',
    aggiornamentiEtichetta: 'Novidades',
    invia: 'Enviar ideia',
    graziet: 'Obrigado!',
    graziex: 'A sua ideia foi enviada.',
    community: 'Ideias da comunidade',
    communitySub: 'As ideias aprovadas pelo laboratório.',
    communitySubVoti: 'As ideias aprovadas pelo laboratório. Vote nas suas favoritas.',
    approvata: 'Aprovada',
    vota: 'Votar',
    votata: 'Votada',
    voto1: '1 voto',
    voti: '{n} votos',
    votoNo: 'Voto não registrado. Tente de novo em instantes.',
    votiChiusi: 'As votações não estão ativas.',
    troppiVoti: 'Votos demais em pouco tempo. Tente mais tarde.',
    troppeIdee: 'Você enviou ideias demais. Tente de novo em alguns minutos.',
    chiuso: 'Este laboratório não aceita mais ideias.',
    fallito: 'Não foi possível enviar. Tente de novo em instantes.',
    pieno: 'Este laboratório já recebeu todas as ideias previstas para este mês. Tente de novo no mês que vem.',
  },
};

const lingua = (lang?: string): FormLang => (lang && lang in TESTI ? (lang as FormLang) : 'it');

/**
 * Lingue dei paesi (ISO), tra le 6 della pagina: la prima è quella di
 * partenza, le altre valgono se il browser le preferisce (Svizzera, Canada,
 * Belgio, Lussemburgo).
 */
const LINGUE_PAESE: Record<string, FormLang[]> = {
  IT: ['it'], SM: ['it'], VA: ['it'],
  CH: ['de', 'fr', 'it'],
  FR: ['fr'], BE: ['fr', 'de'], LU: ['fr', 'de'], MC: ['fr'], HT: ['fr'],
  SN: ['fr'], CI: ['fr'], CM: ['fr', 'en'], ML: ['fr'], BF: ['fr'], NE: ['fr'], TG: ['fr'], BJ: ['fr'], GA: ['fr'], CG: ['fr'], CD: ['fr'], MG: ['fr'], TN: ['fr'], MA: ['fr'], DZ: ['fr'],
  DE: ['de'], AT: ['de'], LI: ['de'],
  ES: ['es'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'], PE: ['es'], VE: ['es'], EC: ['es'], GT: ['es'], CU: ['es'], BO: ['es'], DO: ['es'], HN: ['es'], PY: ['es'], SV: ['es'], NI: ['es'], CR: ['es'], PA: ['es'], UY: ['es'], PR: ['es', 'en'], GQ: ['es'], AD: ['es', 'fr'],
  BR: ['pt'], PT: ['pt'], AO: ['pt'], MZ: ['pt'], CV: ['pt'], GW: ['pt'], ST: ['pt'], TL: ['pt'],
  GB: ['en'], IE: ['en'], US: ['en', 'es'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], ZA: ['en'], IN: ['en'], NG: ['en'], KE: ['en'], GH: ['en'], SG: ['en'], MT: ['en', 'it'], PH: ['en'], JM: ['en'],
};

/** Le lingue chieste dal browser (Accept-Language), nell'ordine, tra le 6 della pagina. */
function lingueBrowser(acceptLanguage?: string | null): FormLang[] {
  const out: FormLang[] = [];
  for (const parte of (acceptLanguage ?? '').split(',')) {
    const l = parte.trim().slice(0, 2).toLowerCase();
    if (l in TESTI && !out.includes(l as FormLang)) out.push(l as FormLang);
  }
  return out;
}

/**
 * La lingua in cui mostrare il laboratorio a chi lo apre. Con `autoLang`
 * (la scelta "Automatica", predefinita) decide il paese del visitatore: chi
 * apre dalla Francia legge in francese. Nei paesi con più lingue vince quella
 * del browser, se è tra quelle del paese. Paese sconosciuto o fuori elenco:
 * la lingua del browser, se è una delle 6, altrimenti l'inglese (la più
 * capita da chi non parla nessuna delle 6). Con una lingua scelta a mano,
 * quella e basta.
 */
export function linguaIdeaLab(d: Pick<IdeaLabData, 'lang' | 'autoLang'>, visitatore: { paese?: string | null; acceptLanguage?: string | null } = {}): FormLang {
  return linguaVisitatore(idealabImpostazioni(d).autoLang, d.lang, visitatore);
}

/** La stessa regola per ogni pagina con la lingua "Automatica" (IdeaLab, DenQr Quiz): `base` se automatica è spenta. */
export function linguaVisitatore(automatica: boolean, base: string | undefined, visitatore: { paese?: string | null; acceptLanguage?: string | null } = {}): FormLang {
  if (automatica) {
    const browser = lingueBrowser(visitatore.acceptLanguage);
    const delPaese = LINGUE_PAESE[(visitatore.paese ?? '').toUpperCase()];
    if (delPaese) return browser.find((l) => delPaese.includes(l)) ?? delPaese[0]!;
    return browser[0] ?? 'en';
  }
  return lingua(base);
}

/** Il laboratorio con i testi fissi nella lingua di chi lo apre (vedi `linguaIdeaLab`). */
export const idealabPerVisitatore = <T extends IdeaLabData>(d: T, visitatore: { paese?: string | null; acceptLanguage?: string | null }): T => ({ ...d, lang: linguaIdeaLab(d, visitatore) });

/** Testi fissi del laboratorio nella sua lingua (anche per i messaggi del server). */
export const idealabTesti = (lang?: string): Testi => TESTI[lingua(lang)];

/** Campi che identificano il partecipante: spariscono con l'invio anonimo. */
const CAMPI_IDENTITA = new Set(['nome', 'email', 'telefono', 'aggiornamenti']);

/**
 * Il laboratorio come DenQr Form. Con `anonimo` i campi che identificano
 * il partecipante non ci sono proprio: così la validazione li ignora e
 * l'email obbligatoria non blocca un invio anonimo.
 */
export function idealabComeModulo(d: IdeaLabData, opts: { anonimo?: boolean } = {}): DenqrFormData {
  const lang = lingua(d.lang);
  const t = TESTI[lang];
  const imp = idealabImpostazioni(d);
  const categorie = categorieAttive(imp);
  const campi: FormField[] = [];
  if (imp.allowAnonymous) campi.push({ id: 'anonimo', kind: 'multipla', label: t.anonimoEtichetta, options: [t.anonimo], required: false });
  campi.push({ id: 'nome', kind: 'nome', label: t.nome, required: false });
  if (imp.showEmail) {
    campi.push({ id: 'email', kind: 'email', label: imp.requireEmail ? t.emailObbl : t.email, required: imp.requireEmail, help: idealabMandaEmail(imp) ? t.emailAiuto : undefined });
  }
  if (imp.showPhone) campi.push({ id: 'telefono', kind: 'telefono', label: t.telefono, required: false });
  campi.push({ id: 'titolo', kind: 'testo', label: t.titolo, placeholder: t.titoloSegnaposto, required: true });
  if (categorie.length) campi.push({ id: 'categoria', kind: 'tendina', label: t.categoria, placeholder: t.categoriaSegnaposto, options: categorie, required: true });
  campi.push({ id: 'descrizione', kind: 'paragrafo', label: t.descrizione, placeholder: t.descrizioneSegnaposto, required: true });
  if (idealabMandaEmail(imp)) campi.push({ id: 'aggiornamenti', kind: 'multipla', label: t.aggiornamentiEtichetta, options: [t.aggiornamenti], required: false });

  return {
    title: d.title,
    description: d.description ?? '',
    lang,
    fields: opts.anonimo ? campi.filter((f) => f.id !== 'anonimo' && !CAMPI_IDENTITA.has(f.id)) : campi,
    submitLabel: t.invia,
    thanksTitle: t.graziet,
    thanksText: t.graziex,
  };
}

/* --------------------------------------------------------------- pagina -- */

const ACCENTO = '#163300';
/* Icone (Lucide, tratto 2): lampadina nell'intestazione, maschera dell'anonimato, voto, community. */
const svgUri = (path: string, colore: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${colore}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${path}</svg>`)}")`;
const LAMPADINA = "<path d='M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5'/><path d='M9 18h6'/><path d='M10 22h4'/>";
const OCCHIO_CHIUSO = "<path d='M10.7 5.1A10.7 10.7 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.7 2.7'/><path d='M14.1 14.2a3 3 0 0 1-4.2-4.2'/><path d='M17.5 17.5A10.7 10.7 0 0 1 12 19c-7 0-10-7-10-7a13.2 13.2 0 0 1 5.5-5.5'/><path d='m2 2 20 20'/>";
const ICONA_VOTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
const ICONA_SPUNTA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICONA_COMMUNITY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>';

const CSS = `
  .df-scheda { animation:il-su .5s cubic-bezier(.2,.8,.2,1) both; }
  .df-testa::before { content:''; display:block; width:52px; height:52px; margin:0 auto 14px; border-radius:16px; background:rgba(255,255,255,.14) ${svgUri(LAMPADINA, '#9FE870')} center/26px no-repeat; }
  .df-corpo .df-campo { animation:il-su .45s cubic-bezier(.2,.8,.2,1) both; }
  .df-campo[hidden] { display:none; }
  [data-campo="anonimo"] legend, [data-campo="aggiornamenti"] legend { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
  [data-campo="anonimo"] .df-opzione { flex-direction:row-reverse; justify-content:space-between; gap:16px; min-height:60px; border-color:transparent; background:#f4f6f2; font-weight:600; }
  [data-campo="anonimo"] .df-opzione > span:last-child { display:flex; align-items:center; gap:12px; }
  [data-campo="anonimo"] .df-opzione > span:last-child::before { content:''; flex:none; width:36px; height:36px; border-radius:12px; background:#fff ${svgUri(OCCHIO_CHIUSO, ACCENTO)} center/20px no-repeat; }
  [data-campo="anonimo"] .df-segno { position:relative; width:48px; height:28px; border:0; border-radius:999px !important; background:#cfd3ca; }
  [data-campo="anonimo"] .df-segno svg { display:none; }
  [data-campo="anonimo"] .df-segno::after { content:''; position:absolute; top:3px; left:3px; width:22px; height:22px; border-radius:999px; background:#fff; box-shadow:0 1px 3px rgba(14,15,12,.3); transition:transform .25s cubic-bezier(.2,.8,.2,1); }
  [data-campo="anonimo"] input:checked + .df-segno::after { transform:translateX(20px); }
  [data-campo="aggiornamenti"] .df-opzione { border-style:dashed; font-size:15px; }
  .df-grazie:not([hidden]) .df-ok { animation:il-pop .55s cubic-bezier(.2,1.5,.4,1) both; }
  .il-community { width:100%; max-width:640px; margin-top:22px; animation:il-su .5s .1s cubic-bezier(.2,.8,.2,1) both; }
  .il-community[hidden] { display:none; }
  .il-ctesta { display:flex; align-items:center; gap:12px; padding:0 6px; }
  .il-cicona { flex:none; display:flex; align-items:center; justify-content:center; width:40px; height:40px; border-radius:14px; background:${ACCENTO}; color:#9FE870; }
  .il-cicona svg { width:20px; height:20px; }
  .il-ctesta h2 { margin:0; font-size:22px; font-weight:800; letter-spacing:-0.02em; }
  .il-csub { margin:8px 6px 16px; font-size:15px; line-height:1.5; color:#5e615b; }
  .il-lista { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
  .il-idea { background:#fff; border-radius:24px; padding:20px 22px; box-shadow:0 18px 44px -30px rgba(14,15,12,.35); animation:il-su .45s cubic-bezier(.2,.8,.2,1) both; }
  .il-meta { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .il-badge { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:999px; font-size:13px; font-weight:700; line-height:1.3; }
  .il-badge svg { width:12px; height:12px; }
  .il-ok { background:#E2F6D5; color:#1d6b2f; }
  .il-cat { background:#f0f1ee; color:#3a3d38; }
  .il-idea h3 { margin:12px 0 0; font-size:18px; font-weight:700; line-height:1.35; letter-spacing:-0.01em; overflow-wrap:anywhere; }
  .il-idea p { margin:6px 0 0; font-size:15px; line-height:1.55; color:#3a3d38; overflow-wrap:anywhere; white-space:pre-line; }
  .il-piede { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:16px; }
  .il-voti { font-size:14px; color:#5e615b; }
  .il-voti b { font-size:18px; color:#0E0F0C; font-variant-numeric:tabular-nums; margin-right:4px; }
  .il-vota { display:inline-flex; align-items:center; gap:8px; min-height:44px; padding:0 18px; border:1.5px solid ${ACCENTO}; border-radius:999px; background:#fff; color:${ACCENTO}; font:inherit; font-size:15px; font-weight:700; cursor:pointer; transition:background-color .2s, color .2s, transform .15s; }
  .il-vota svg { width:16px; height:16px; transition:transform .25s cubic-bezier(.2,1.5,.4,1); }
  .il-vota:hover { background:#f4f6f2; }
  .il-vota:active { transform:scale(.97); }
  .il-vota[aria-pressed="true"] { background:${ACCENTO}; color:#fff; }
  .il-vota[aria-pressed="true"] svg { transform:translateY(-2px); }
  .il-vota:disabled { opacity:.6; cursor:progress; }
  .il-vota:focus-visible { outline:3px solid rgba(22,51,0,.3); outline-offset:3px; }
  .il-cerr { margin:12px 6px 0; font-size:14px; font-weight:600; color:#B42318; }
  .il-cerr[hidden] { display:none; }
  @keyframes il-su { from { opacity:0; transform:translateY(12px); } }
  @keyframes il-pop { from { opacity:0; transform:scale(.6); } }
  @media (max-width:480px) { .il-idea { padding:18px; border-radius:20px; } .il-ctesta h2 { font-size:20px; } }
  @media (prefers-reduced-motion:reduce) { .df-scheda, .df-corpo .df-campo, .df-ok, .il-community, .il-idea { animation:none !important; } .il-vota, .il-vota svg { transition:none !important; } }`;

/** Interruttore anonimo: nasconde e disattiva i campi che identificano (fuori dall'invio e dai controlli). */
const SCRIPT_ANONIMO = `(function(){var f=document.querySelector('.df-corpo');if(!f)return;var a=f.querySelector('[data-campo="anonimo"] input');if(!a)return;
var ids=${JSON.stringify([...CAMPI_IDENTITA])};
function applica(){var on=a.checked;ids.forEach(function(id){var c=f.querySelector('[data-campo="'+id+'"]');if(!c)return;c.hidden=on;c.classList.remove('df-ko');
if(on&&c.hasAttribute('data-obbl')){c.setAttribute('data-obbl-prima','1');c.removeAttribute('data-obbl');}
if(!on&&c.hasAttribute('data-obbl-prima')){c.setAttribute('data-obbl','1');c.removeAttribute('data-obbl-prima');}
c.querySelectorAll('input,select,textarea,button').forEach(function(i){i.disabled=on;});});}
a.addEventListener('change',applica);applica();})();`;

function scriptCommunity(t: Testi, communityUrl: string, votoUrl: string, esempio?: CommunityAnteprima): string {
  const cfg = { url: communityUrl, voto: votoUrl, esempio: esempio ?? null, t: { vota: t.vota, votata: t.votata, voto1: t.voto1, voti: t.voti, approvata: t.approvata, sub: t.communitySub, subVoti: t.communitySubVoti, no: t.votoNo }, iv: ICONA_VOTO, is: ICONA_SPUNTA };
  return `(function(){var C=${JSON.stringify(cfg).replace(/</g, '\\u003c')};
var sez=document.getElementById('il-community'),lista=document.getElementById('il-lista'),err=document.getElementById('il-cerr'),sub=document.getElementById('il-csub');if(!sez)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function conta(n){return n===1?C.t.voto1:C.t.voti.replace('{n}',String(n));}
function voti(span,n){span.textContent='';var b=el('b','',String(n));span.appendChild(b);span.appendChild(document.createTextNode(conta(n).replace(String(n),'').trim()));}
function bottone(btn,votata){btn.setAttribute('aria-pressed',votata?'true':'false');btn.innerHTML=C.iv;btn.appendChild(document.createTextNode(votata?C.t.votata:C.t.vota));}
function errore(m){err.textContent=m||'';err.hidden=!m;}
function disegna(dati){lista.textContent='';sub.textContent=dati.voting?C.t.subVoti:C.t.sub;
dati.idee.forEach(function(i,k){var li=el('li','il-idea');li.style.animationDelay=Math.min(k,8)*40+'ms';var meta=el('div','il-meta');var ok=el('span','il-badge il-ok');ok.innerHTML=C.is;ok.appendChild(document.createTextNode(C.t.approvata));meta.appendChild(ok);if(i.categoria)meta.appendChild(el('span','il-badge il-cat',i.categoria));li.appendChild(meta);li.appendChild(el('h3','',i.titolo));if(i.estratto)li.appendChild(el('p','',i.estratto));
var piede=el('div','il-piede');var v=el('span','il-voti');voti(v,i.voti);piede.appendChild(v);
if(dati.voting){var b=el('button','il-vota');b.type='button';bottone(b,i.votata);b.addEventListener('click',function(){
if(C.esempio){i.votata=!i.votata;i.voti+=i.votata?1:-1;bottone(b,i.votata);voti(v,i.voti);return;}
b.disabled=true;errore('');
fetch(C.voto,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({idea:i.id})}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});}).then(function(x){b.disabled=false;if(!x.ok){errore(x.j&&x.j.messaggio||C.t.no);return;}i.votata=!!x.j.votata;i.voti=x.j.voti;bottone(b,i.votata);voti(v,i.voti);}).catch(function(){b.disabled=false;errore(C.t.no);});});piede.appendChild(b);}
li.appendChild(piede);lista.appendChild(li);});sez.hidden=dati.idee.length===0;}
if(C.esempio){disegna(C.esempio);return;}
fetch(C.url,{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.idee)disegna(d);}).catch(function(){});})();`;
}

export interface IdeaLabRenderOptions extends FormRenderOptions {
  url?: string;
  /** Dove leggere le idee della community (GET, JSON); senza, la sezione non c'è (anteprima). */
  communityUrl?: string;
  /** Dove inviare i voti (POST, JSON). */
  votoUrl?: string;
  /** Anteprima in dashboard: idee d'esempio al posto di quelle vere; il voto si accende e si spegne senza inviare nulla. */
  communityAnteprima?: CommunityAnteprima;
}

/** Le idee della community come le restituisce `GET /<codice>/community` (e l'anteprima in dashboard). */
export interface CommunityAnteprima {
  voting: boolean;
  idee: { id: string; titolo: string; estratto: string; categoria: string | null; voti: number; votata: boolean }[];
}

/** Documento HTML della pagina pubblica del laboratorio. */
export function idealabDocument(d: IdeaLabData, opts: IdeaLabRenderOptions): string {
  const t = TESTI[lingua(d.lang)];
  const esempio = opts.communityAnteprima;
  const community =
    (opts.communityUrl && opts.votoUrl) || esempio
      ? `<section class="il-community" id="il-community" hidden aria-labelledby="il-ct"><div class="il-ctesta"><span class="il-cicona">${ICONA_COMMUNITY}</span><h2 id="il-ct">${t.community.replace(/[<>&"]/g, '')}</h2></div><p class="il-csub" id="il-csub"></p><ul class="il-lista" id="il-lista"></ul><p class="il-cerr" id="il-cerr" role="status" hidden></p></section>`
      : '';
  const script = SCRIPT_ANONIMO + (community ? `\n${scriptCommunity(t, opts.communityUrl ?? '#', opts.votoUrl ?? '#', esempio)}` : '');
  const testata = testataPulita(d.testata);
  const css = CSS + cssTestata(testata, '.df-testa', `rgba(255,255,255,.14) ${svgUri(LAMPADINA, '#9FE870')} center/26px no-repeat`);
  return denqrFormDocument(idealabComeModulo(d), { ...opts, senzaFirma: opts.senzaFirma ?? Boolean(d.hideBranding), extra: { css, dopoScheda: community, script, classeTesta: testata ? 'tt' : undefined } });
}

/* ---------------------------------------------------------- validazione -- */

export interface IdeaInviata {
  name: string | null;
  email: string | null;
  phone: string | null;
  category: string | null;
  anonymous: boolean;
  wantsUpdates: boolean;
  title: string;
  description: string;
}

const spuntato = (v: unknown) => (Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '' && v !== false);

/**
 * Controlla un'idea inviata (stessi messaggi del modulo, nella lingua del
 * laboratorio). L'invio anonimo, se il laboratorio lo consente, scarta
 * qualunque dato identificativo arrivato comunque col modulo.
 */
export function validaIdea(d: IdeaLabData, input: Record<string, unknown>): { ok: true; idea: IdeaInviata } | { ok: false; errori: Record<string, string> } {
  const imp = idealabImpostazioni(d);
  const anonimo = imp.allowAnonymous && spuntato(input.anonimo);
  const esito = validaRisposte(idealabComeModulo(d, { anonimo }), input);
  if (!esito.ok) return esito;
  const valore = (id: string) => String(esito.risposte.find((r) => r.id === id)?.value ?? '').trim();
  const email = anonimo || !imp.showEmail ? '' : valore('email').toLowerCase().slice(0, IDEALAB_LIMITI.email);
  return {
    ok: true,
    idea: {
      name: anonimo ? null : valore('nome').slice(0, IDEALAB_LIMITI.nome) || null,
      email: email || null,
      phone: anonimo || !imp.showPhone ? null : valore('telefono').slice(0, IDEALAB_LIMITI.telefono) || null,
      category: valore('categoria') || null,
      anonymous: anonimo,
      wantsUpdates: !anonimo && Boolean(email) && idealabMandaEmail(imp) && esito.risposte.some((r) => r.id === 'aggiornamenti'),
      title: valore('titolo').slice(0, IDEALAB_LIMITI.ideaTitolo),
      description: valore('descrizione').slice(0, IDEALAB_LIMITI.ideaDescrizione),
    },
  };
}

/** Anteprima pubblica di una descrizione (le card della community). */
export function estrattoIdea(testo: string, max = 220): string {
  const t = testo.trim();
  return t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, '')}…`;
}
