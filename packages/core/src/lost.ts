/**
 * DenQr Lost: un QR da attaccare a un oggetto (chiavi, valigia, zaino,
 * animale, bicicletta…). Chi lo trova inquadra il QR e scrive al
 * proprietario dalla pagina pubblica, senza vedere email, telefono o
 * indirizzo del proprietario: il messaggio passa da DenQr.
 *
 * Nella pagina pubblica arrivano solo nome, categoria, descrizione, foto e
 * stato dell'oggetto (`lostDocument`); l'email per le notifiche (`notifyTo`)
 * resta nel payload, che legge solo il server.
 */

import { z } from 'zod';
import { emailDiEsempio, type FormLang } from './denqr-form.js';
import type { PlanFeatures } from './entitlements.js';
import { FIRMA_DENQR_CSS, firmaDenqr } from './firma-denqr.js';
import { linguaVisitatore } from './idealab.js';

export const LOST_CATEGORIE = ['chiavi', 'valigia', 'zaino', 'animale', 'bicicletta', 'altro'] as const;
export type LostCategoria = (typeof LOST_CATEGORIE)[number];
export const LOST_STATI = ['sicuro', 'smarrito', 'ritrovato'] as const;
export type LostStato = (typeof LOST_STATI)[number];

export const LOST_LIMITI = { nome: 80, descrizione: 500, mittente: 60, email: 200, messaggio: 2000, messaggioMin: 2, linkMax: 3, risposta: 2000 } as const;

export interface LostData {
  /** Nome dell'oggetto, es. "Chiavi di casa". */
  nome: string;
  categoria: LostCategoria;
  /** Descrizione pubblica (facoltativa): la vede chi trova l'oggetto. */
  descrizione?: string;
  /** Foto (URL http/https), facoltativa. */
  foto?: string;
  stato?: LostStato;
  /** Email al proprietario a ogni messaggio (entro il tetto mensile del piano). */
  notify?: boolean;
  /** Dove mandarla; vuota = l'email dell'account. Mai nella pagina pubblica. */
  notifyTo?: string;
  lang?: FormLang;
  /** Testi fissi nella lingua di chi apre la pagina (come DenQr IdeaLab). */
  autoLang?: boolean;
  /** Pagina senza "Creato con DenQr" (vale solo sui piani che lo includono). */
  hideBranding?: boolean;
}

/* Niente virgolette, parentesi o spazi: l'URL finisce in un attributo `src`. */
const URL_FOTO = /^https?:\/\/[^\s"'()\\<>]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Schema del payload del QR `denqrlost` (usato dal plugin del registro). */
export const lostSchema = z.object({
  nome: z.string().trim().min(1, 'Dai un nome all’oggetto').max(LOST_LIMITI.nome),
  categoria: z.enum(LOST_CATEGORIE).optional().default('altro').catch('altro'),
  descrizione: z.string().trim().max(LOST_LIMITI.descrizione).optional().default(''),
  foto: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .catch('')
    .transform((v) => (URL_FOTO.test(v) ? v : '')),
  stato: z.enum(LOST_STATI).optional().default('sicuro').catch('sicuro'),
  notify: z.boolean().optional().default(true).catch(true),
  notifyTo: z
    .string()
    .trim()
    .toLowerCase()
    .max(LOST_LIMITI.email)
    .optional()
    .default('')
    .refine((v) => !v || EMAIL.test(v), 'Scrivi un indirizzo email valido per le notifiche'),
  lang: z.enum(['it', 'en', 'fr', 'de', 'es', 'pt']).optional().default('it').catch('it'),
  autoLang: z.boolean().optional().default(true).catch(true),
  hideBranding: z.boolean().optional().default(false).catch(false),
});

/* ------------------------------------------------------- limiti di piano -- */

export interface LostLimitiPiano {
  /** Oggetti registrati; `null` = illimitati. */
  oggetti: number | null;
  /** Email di notifica al mese; `null` = illimitate. I messaggi arrivano comunque. */
  emailMese: number | null;
  senzaMarchio: boolean;
}

export function limitiLost(f: Pick<PlanFeatures, 'lost_limit' | 'lost_emails_per_month' | 'lost_hide_branding'>): LostLimitiPiano {
  return { oggetti: f.lost_limit, emailMese: f.lost_emails_per_month, senzaMarchio: f.lost_hide_branding };
}

/** Quando i limiti non si conoscono (configurazione in cache da prima del deploy): quelli del Free. */
export const LIMITI_LOST_PRUDENTI: LostLimitiPiano = { oggetti: 1, emailMese: 5, senzaMarchio: false };

/** L'oggetto come lo consente il piano attuale: senza marchio solo dove è incluso. */
export function lostEntroIlPiano<T extends LostData>(d: T, l: LostLimitiPiano): T {
  return { ...d, hideBranding: Boolean(d.hideBranding) && l.senzaMarchio };
}

/** Cosa supera il piano, per rifiutare un salvataggio con un messaggio chiaro. */
export function lostFuoriPiano(d: Partial<LostData>, l: LostLimitiPiano): { motivo: 'marchio' } | null {
  return d.hideBranding && !l.senzaMarchio ? { motivo: 'marchio' } : null;
}

/* ---------------------------------------------------------------- testi -- */

interface Testi {
  categorie: Record<LostCategoria, string>;
  smarrito: string;
  smarritoTesto: string;
  ritrovato: string;
  ritrovatoTesto: string;
  domanda: string;
  domandaTesto: string;
  nome: string;
  nomeSegnaposto: string;
  email: string;
  emailAiuto: string;
  messaggio: string;
  messaggioSegnaposto: string;
  invia: string;
  invio: string;
  privacy: string;
  privacyLink: string;
  grazie: string;
  grazieTesto: string;
  altro: string;
  obbligatorio: string;
  emailSbagliata: string;
  corto: string;
  lungo: string;
  troppiLink: string;
  troppi: string;
  rete: string;
  fallito: string;
  chiuso: string;
  etichetta: string;
}

const TESTI: Record<FormLang, Testi> = {
  it: {
    categorie: { chiavi: 'Chiavi', valigia: 'Valigia', zaino: 'Zaino', animale: 'Animale', bicicletta: 'Bicicletta', altro: 'Oggetto' },
    smarrito: 'Oggetto smarrito',
    smarritoTesto: 'Il proprietario lo sta cercando. Se lo hai trovato, avvisalo qui sotto: ti ringrazierà!',
    ritrovato: 'Già ritrovato',
    ritrovatoTesto: 'Il proprietario ha già ritrovato questo oggetto. Puoi comunque scrivergli qui sotto.',
    domanda: 'Hai trovato questo oggetto?',
    domandaTesto: 'Scrivi al proprietario: riceverà il tuo messaggio senza che tu veda i suoi dati personali.',
    nome: 'Il tuo nome (facoltativo)',
    nomeSegnaposto: 'Come ti chiami',
    email: 'La tua email (facoltativa)',
    emailAiuto: 'Serve solo se vuoi una risposta. L’email del proprietario resta privata.',
    messaggio: 'Messaggio',
    messaggioSegnaposto: 'Es. Ho trovato le tue chiavi al bar della stazione, le ho lasciate alla cassa.',
    invia: 'Avvisa il proprietario',
    invio: 'Invio in corso…',
    privacy: 'Il messaggio arriva al proprietario tramite DenQr ed è conservato per 12 mesi. Nome ed email sono facoltativi e li vede solo lui.',
    privacyLink: 'Informativa privacy',
    grazie: 'Grazie, messaggio inviato!',
    grazieTesto: 'Il proprietario riceverà il tuo messaggio. Se hai lasciato la tua email, potrà risponderti.',
    altro: 'Scrivi un altro messaggio',
    obbligatorio: 'Scrivi un messaggio.',
    emailSbagliata: 'Scrivi un indirizzo email valido.',
    corto: 'Il messaggio è troppo corto.',
    lungo: 'Il messaggio è troppo lungo.',
    troppiLink: 'Il messaggio contiene troppi link.',
    troppi: 'Troppi messaggi in poco tempo. Riprova tra qualche minuto.',
    rete: 'Connessione assente. Controlla la rete e riprova.',
    fallito: 'Qualcosa è andato storto. Riprova tra poco.',
    chiuso: 'Questa pagina non è più attiva.',
    etichetta: 'Mi hai trovato? Inquadra il QR per avvisare il proprietario.',
  },
  en: {
    categorie: { chiavi: 'Keys', valigia: 'Suitcase', zaino: 'Backpack', animale: 'Pet', bicicletta: 'Bicycle', altro: 'Item' },
    smarrito: 'Lost item',
    smarritoTesto: 'The owner is looking for it. If you found it, let them know below: they’ll be grateful!',
    ritrovato: 'Already found',
    ritrovatoTesto: 'The owner has already found this item. You can still write to them below.',
    domanda: 'Did you find this item?',
    domandaTesto: 'Write to the owner: they’ll get your message without you seeing their personal details.',
    nome: 'Your name (optional)',
    nomeSegnaposto: 'What’s your name',
    email: 'Your email (optional)',
    emailAiuto: 'Only needed if you want a reply. The owner’s email stays private.',
    messaggio: 'Message',
    messaggioSegnaposto: 'E.g. I found your keys at the station café and left them at the till.',
    invia: 'Notify the owner',
    invio: 'Sending…',
    privacy: 'Your message reaches the owner through DenQr and is kept for 12 months. Name and email are optional and only the owner sees them.',
    privacyLink: 'Privacy policy',
    grazie: 'Thank you, message sent!',
    grazieTesto: 'The owner will receive your message. If you left your email, they can reply to you.',
    altro: 'Write another message',
    obbligatorio: 'Write a message.',
    emailSbagliata: 'Enter a valid email address.',
    corto: 'The message is too short.',
    lungo: 'The message is too long.',
    troppiLink: 'The message contains too many links.',
    troppi: 'Too many messages in a short time. Please try again in a few minutes.',
    rete: 'No connection. Check your network and try again.',
    fallito: 'Something went wrong. Please try again shortly.',
    chiuso: 'This page is no longer active.',
    etichetta: 'Found me? Scan the QR to notify my owner.',
  },
  fr: {
    categorie: { chiavi: 'Clés', valigia: 'Valise', zaino: 'Sac à dos', animale: 'Animal', bicicletta: 'Vélo', altro: 'Objet' },
    smarrito: 'Objet perdu',
    smarritoTesto: 'Son propriétaire le cherche. Si vous l’avez trouvé, prévenez-le ci-dessous : il vous en sera reconnaissant !',
    ritrovato: 'Déjà retrouvé',
    ritrovatoTesto: 'Le propriétaire a déjà retrouvé cet objet. Vous pouvez quand même lui écrire ci-dessous.',
    domanda: 'Vous avez trouvé cet objet ?',
    domandaTesto: 'Écrivez au propriétaire : il recevra votre message sans que vous voyiez ses données personnelles.',
    nome: 'Votre nom (facultatif)',
    nomeSegnaposto: 'Comment vous appelez-vous',
    email: 'Votre e-mail (facultatif)',
    emailAiuto: 'Utile seulement si vous souhaitez une réponse. L’e-mail du propriétaire reste privé.',
    messaggio: 'Message',
    messaggioSegnaposto: 'Ex. J’ai trouvé vos clés au café de la gare, je les ai laissées à la caisse.',
    invia: 'Prévenir le propriétaire',
    invio: 'Envoi en cours…',
    privacy: 'Votre message parvient au propriétaire via DenQr et est conservé 12 mois. Le nom et l’e-mail sont facultatifs et seul le propriétaire les voit.',
    privacyLink: 'Politique de confidentialité',
    grazie: 'Merci, message envoyé !',
    grazieTesto: 'Le propriétaire recevra votre message. Si vous avez laissé votre e-mail, il pourra vous répondre.',
    altro: 'Écrire un autre message',
    obbligatorio: 'Écrivez un message.',
    emailSbagliata: 'Saisissez une adresse e-mail valide.',
    corto: 'Le message est trop court.',
    lungo: 'Le message est trop long.',
    troppiLink: 'Le message contient trop de liens.',
    troppi: 'Trop de messages en peu de temps. Réessayez dans quelques minutes.',
    rete: 'Pas de connexion. Vérifiez votre réseau et réessayez.',
    fallito: 'Un problème est survenu. Réessayez dans un instant.',
    chiuso: 'Cette page n’est plus active.',
    etichetta: 'Vous m’avez trouvé ? Scannez le QR pour prévenir mon propriétaire.',
  },
  de: {
    categorie: { chiavi: 'Schlüssel', valigia: 'Koffer', zaino: 'Rucksack', animale: 'Haustier', bicicletta: 'Fahrrad', altro: 'Gegenstand' },
    smarrito: 'Verloren',
    smarritoTesto: 'Der Besitzer sucht ihn. Wenn du ihn gefunden hast, gib ihm unten Bescheid – er wird dir dankbar sein!',
    ritrovato: 'Bereits gefunden',
    ritrovatoTesto: 'Der Besitzer hat diesen Gegenstand bereits wiedergefunden. Du kannst ihm trotzdem unten schreiben.',
    domanda: 'Hast du diesen Gegenstand gefunden?',
    domandaTesto: 'Schreib dem Besitzer: Er erhält deine Nachricht, ohne dass du seine persönlichen Daten siehst.',
    nome: 'Dein Name (optional)',
    nomeSegnaposto: 'Wie heißt du',
    email: 'Deine E-Mail (optional)',
    emailAiuto: 'Nur nötig, wenn du eine Antwort möchtest. Die E-Mail des Besitzers bleibt privat.',
    messaggio: 'Nachricht',
    messaggioSegnaposto: 'Z. B. Ich habe deine Schlüssel im Bahnhofscafé gefunden und an der Kasse abgegeben.',
    invia: 'Besitzer benachrichtigen',
    invio: 'Wird gesendet…',
    privacy: 'Deine Nachricht erreicht den Besitzer über DenQr und wird 12 Monate gespeichert. Name und E-Mail sind optional und nur der Besitzer sieht sie.',
    privacyLink: 'Datenschutzerklärung',
    grazie: 'Danke, Nachricht gesendet!',
    grazieTesto: 'Der Besitzer erhält deine Nachricht. Wenn du deine E-Mail hinterlassen hast, kann er dir antworten.',
    altro: 'Weitere Nachricht schreiben',
    obbligatorio: 'Schreib eine Nachricht.',
    emailSbagliata: 'Gib eine gültige E-Mail-Adresse ein.',
    corto: 'Die Nachricht ist zu kurz.',
    lungo: 'Die Nachricht ist zu lang.',
    troppiLink: 'Die Nachricht enthält zu viele Links.',
    troppi: 'Zu viele Nachrichten in kurzer Zeit. Versuch es in ein paar Minuten noch einmal.',
    rete: 'Keine Verbindung. Prüfe dein Netzwerk und versuch es erneut.',
    fallito: 'Etwas ist schiefgelaufen. Versuch es gleich noch einmal.',
    chiuso: 'Diese Seite ist nicht mehr aktiv.',
    etichetta: 'Gefunden? Scanne den QR, um meinen Besitzer zu benachrichtigen.',
  },
  es: {
    categorie: { chiavi: 'Llaves', valigia: 'Maleta', zaino: 'Mochila', animale: 'Mascota', bicicletta: 'Bicicleta', altro: 'Objeto' },
    smarrito: 'Objeto perdido',
    smarritoTesto: 'Su dueño lo está buscando. Si lo has encontrado, avísale aquí abajo: ¡te lo agradecerá!',
    ritrovato: 'Ya encontrado',
    ritrovatoTesto: 'El dueño ya ha encontrado este objeto. Aun así puedes escribirle aquí abajo.',
    domanda: '¿Has encontrado este objeto?',
    domandaTesto: 'Escribe al dueño: recibirá tu mensaje sin que veas sus datos personales.',
    nome: 'Tu nombre (opcional)',
    nomeSegnaposto: 'Cómo te llamas',
    email: 'Tu email (opcional)',
    emailAiuto: 'Solo si quieres una respuesta. El email del dueño sigue siendo privado.',
    messaggio: 'Mensaje',
    messaggioSegnaposto: 'Ej. He encontrado tus llaves en la cafetería de la estación y las he dejado en caja.',
    invia: 'Avisar al dueño',
    invio: 'Enviando…',
    privacy: 'Tu mensaje llega al dueño a través de DenQr y se conserva 12 meses. El nombre y el email son opcionales y solo los ve el dueño.',
    privacyLink: 'Política de privacidad',
    grazie: '¡Gracias, mensaje enviado!',
    grazieTesto: 'El dueño recibirá tu mensaje. Si has dejado tu email, podrá responderte.',
    altro: 'Escribir otro mensaje',
    obbligatorio: 'Escribe un mensaje.',
    emailSbagliata: 'Escribe una dirección de email válida.',
    corto: 'El mensaje es demasiado corto.',
    lungo: 'El mensaje es demasiado largo.',
    troppiLink: 'El mensaje contiene demasiados enlaces.',
    troppi: 'Demasiados mensajes en poco tiempo. Vuelve a intentarlo en unos minutos.',
    rete: 'Sin conexión. Comprueba tu red e inténtalo de nuevo.',
    fallito: 'Algo ha ido mal. Inténtalo de nuevo en un momento.',
    chiuso: 'Esta página ya no está activa.',
    etichetta: '¿Me has encontrado? Escanea el QR para avisar a mi dueño.',
  },
  pt: {
    categorie: { chiavi: 'Chaves', valigia: 'Mala', zaino: 'Mochila', animale: 'Pet', bicicletta: 'Bicicleta', altro: 'Objeto' },
    smarrito: 'Objeto perdido',
    smarritoTesto: 'O dono está procurando por ele. Se você o encontrou, avise aqui embaixo: ele vai agradecer!',
    ritrovato: 'Já encontrado',
    ritrovatoTesto: 'O dono já encontrou este objeto. Mesmo assim, você pode escrever para ele aqui embaixo.',
    domanda: 'Você encontrou este objeto?',
    domandaTesto: 'Escreva para o dono: ele recebe a sua mensagem sem que você veja os dados pessoais dele.',
    nome: 'Seu nome (opcional)',
    nomeSegnaposto: 'Como você se chama',
    email: 'Seu e-mail (opcional)',
    emailAiuto: 'Só se você quiser uma resposta. O e-mail do dono continua privado.',
    messaggio: 'Mensagem',
    messaggioSegnaposto: 'Ex.: Encontrei as suas chaves na lanchonete da estação e deixei no caixa.',
    invia: 'Avisar o dono',
    invio: 'Enviando…',
    privacy: 'A sua mensagem chega ao dono pela DenQr e fica guardada por 12 meses. Nome e e-mail são opcionais e só o dono os vê.',
    privacyLink: 'Política de privacidade',
    grazie: 'Obrigado, mensagem enviada!',
    grazieTesto: 'O dono vai receber a sua mensagem. Se você deixou o seu e-mail, ele poderá responder.',
    altro: 'Escrever outra mensagem',
    obbligatorio: 'Escreva uma mensagem.',
    emailSbagliata: 'Digite um e-mail válido.',
    corto: 'A mensagem é curta demais.',
    lungo: 'A mensagem é longa demais.',
    troppiLink: 'A mensagem tem links demais.',
    troppi: 'Mensagens demais em pouco tempo. Tente de novo em alguns minutos.',
    rete: 'Sem conexão. Verifique a internet e tente de novo.',
    fallito: 'Algo deu errado. Tente de novo em instantes.',
    chiuso: 'Esta página não está mais ativa.',
    etichetta: 'Você me encontrou? Escaneie o QR para avisar o meu dono.',
  },
};

const lingua = (l?: string): FormLang => (l && l in TESTI ? (l as FormLang) : 'it');
export const lostTesti = (lang?: string): Testi => TESTI[lingua(lang)];

/** L'oggetto con i testi fissi nella lingua di chi apre la pagina (stessa regola di DenQr IdeaLab). */
export function lostPerVisitatore<T extends LostData>(d: T, visitatore: { paese?: string | null; acceptLanguage?: string | null }): T {
  return { ...d, lang: linguaVisitatore(d.autoLang !== false, d.lang, visitatore) };
}

/* ------------------------------------------------------------ messaggio -- */

export interface MessaggioLost {
  nome: string | null;
  email: string | null;
  testo: string;
}

/* Caratteri di controllo (tranne a capo e tab) e spazi invisibili usati per aggirare i filtri. */
const CONTROLLO = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFEFF]/g;
const pulisci = (v: unknown, max: number) =>
  String(v ?? '')
    .replace(CONTROLLO, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, max);

/**
 * Controlla e pulisce un messaggio dalla pagina pubblica (lo fa il server:
 * il browser può mandare qualunque cosa). Testo obbligatorio, nome ed email
 * facoltativi; troppi link = spam. Il testo si salva com'è e si mostra
 * sempre come testo (mai come HTML), in dashboard e nelle email.
 */
export function validaMessaggioLost(input: Record<string, unknown>, lang?: string): { ok: true; messaggio: MessaggioLost } | { ok: false; errori: Record<string, string> } {
  const t = lostTesti(lang);
  const errori: Record<string, string> = {};
  const crudo = String(input.messaggio ?? '');
  const testo = pulisci(crudo, LOST_LIMITI.messaggio + 1);
  if (!testo) errori.messaggio = t.obbligatorio;
  else if (testo.length < LOST_LIMITI.messaggioMin) errori.messaggio = t.corto;
  else if (testo.length > LOST_LIMITI.messaggio) errori.messaggio = t.lungo;
  else if ((testo.match(/https?:\/\/|www\./gi) ?? []).length > LOST_LIMITI.linkMax) errori.messaggio = t.troppiLink;
  const email = pulisci(input.email, LOST_LIMITI.email).toLowerCase();
  if (email && !EMAIL.test(email)) errori.email = t.emailSbagliata;
  if (Object.keys(errori).length) return { ok: false, errori };
  const nome = pulisci(input.nome, LOST_LIMITI.mittente).replace(/\n/g, ' ');
  return { ok: true, messaggio: { nome: nome || null, email: email || null, testo } };
}

/* --------------------------------------------------------------- pagina -- */

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/* Icone Lucide (tratto 2) per categoria, disegnate in linea: nessuna richiesta esterna. */
const ICONE: Record<LostCategoria, string> = {
  chiavi: "<circle cx='7.5' cy='15.5' r='5.5'/><path d='m21 2-9.6 9.6'/><path d='m15.5 7.5 3 3L22 7l-3-3'/>",
  valigia: "<path d='M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/><rect width='20' height='14' x='2' y='6' rx='2'/>",
  zaino: "<path d='M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z'/><path d='M8 10h8'/><path d='M8 18h8'/><path d='M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6'/><path d='M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2'/>",
  animale: "<circle cx='11' cy='4' r='2'/><circle cx='18' cy='8' r='2'/><circle cx='20' cy='16' r='2'/><path d='M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z'/>",
  bicicletta: "<circle cx='18.5' cy='17.5' r='3.5'/><circle cx='5.5' cy='17.5' r='3.5'/><circle cx='15' cy='5' r='1'/><path d='M12 17.5V14l-3-3 4-3 2 3h2'/>",
  altro: "<path d='M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z'/><path d='M12 22V12'/><path d='m3.3 7 7.7 4.5 7.7-4.5'/>",
};
const svg = (path: string, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const ICONA_ALLARME = "<path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'/><path d='M12 9v4'/><path d='M12 17h.01'/>";
const ICONA_OK = "<path d='M21.801 10A10 10 0 1 1 17 3.335'/><path d='m9 11 3 3L22 4'/>";
const ICONA_INVIA = "<path d='M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z'/><path d='m21.854 2.147-10.94 10.939'/>";
const ICONA_LUCCHETTO = "<rect width='18' height='11' x='3' y='11' rx='2' ry='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>";

/** Icona della categoria (path SVG), anche per l'etichetta da stampare in dashboard. */
export const iconaLost = (c?: string) => ICONE[(LOST_CATEGORIE as readonly string[]).includes(c ?? '') ? (c as LostCategoria) : 'altro'];

const CSS = `
  *,*::before,*::after { box-sizing:border-box; }
  html,body { margin:0; min-height:100%; }
  body { background:#E8EBE6; -webkit-font-smoothing:antialiased; padding-bottom:env(safe-area-inset-bottom); }
  .lo { min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:24px 16px 40px; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0E0F0C; }
  .lo-scheda { width:100%; max-width:560px; background:#fff; border-radius:28px; box-shadow:0 24px 60px -32px rgba(14,15,12,.35); overflow:hidden; animation:lo-su .5s cubic-bezier(.2,.8,.2,1) both; }
  .lo-foto { display:block; width:100%; aspect-ratio:4/3; object-fit:cover; background:#E8EBE6; }
  .lo-testa { display:flex; align-items:center; justify-content:center; height:150px; background:#163300; color:#9FE870; }
  .lo-testa svg { width:64px; height:64px; }
  .lo-avviso { display:flex; gap:12px; align-items:flex-start; margin:20px 24px 0; padding:14px 16px; border-radius:18px; font-size:15px; line-height:1.45; }
  .lo-avviso svg { flex:none; width:22px; height:22px; margin-top:1px; }
  .lo-avviso b { display:block; font-size:16px; margin-bottom:2px; }
  .lo-smarrito { background:#FDE7E5; color:#7A1A12; } .lo-smarrito svg { color:#D03238; }
  .lo-ritrovato { background:#E2F6D5; color:#1d4d14; } .lo-ritrovato svg { color:#1d6b2f; }
  .lo-info { padding:22px 24px 4px; }
  .lo-chip { display:inline-flex; align-items:center; gap:6px; padding:5px 12px 5px 9px; border-radius:999px; background:#f0f1ee; font-size:13px; font-weight:700; color:#3a3d38; }
  .lo-chip svg { width:15px; height:15px; }
  .lo-info h1 { margin:12px 0 0; font-size:28px; line-height:1.15; font-weight:800; letter-spacing:-0.02em; overflow-wrap:anywhere; text-wrap:balance; }
  .lo-info p { margin:10px 0 0; font-size:16px; line-height:1.55; color:#3a3d38; white-space:pre-line; overflow-wrap:anywhere; }
  .lo-corpo { padding:18px 24px 26px; }
  .lo-sez { margin:6px 0 0; padding-top:20px; border-top:1px solid #ebece8; }
  .lo-sez h2 { margin:0; font-size:21px; font-weight:800; letter-spacing:-0.01em; }
  .lo-sez > p { margin:6px 0 18px; font-size:15px; line-height:1.5; color:#5e615b; }
  .lo-campo { margin-bottom:16px; }
  .lo-etichetta { display:block; margin:0 0 7px; font-size:15px; font-weight:600; }
  .lo-aiuto { margin:-3px 0 7px; font-size:13px; color:#5e615b; line-height:1.45; }
  .lo-input { width:100%; min-height:50px; padding:12px 14px; border:1.5px solid #d9dcd5; border-radius:14px; background:#fff; font:inherit; font-size:16px; color:#0E0F0C; transition:border-color .2s, box-shadow .2s; -webkit-appearance:none; appearance:none; }
  textarea.lo-input { min-height:120px; resize:vertical; line-height:1.5; }
  .lo-input:focus { outline:none; border-color:#163300; box-shadow:0 0 0 4px rgba(22,51,0,.15); }
  .lo-input[aria-invalid="true"] { border-color:#B42318; }
  .lo-errore { margin:7px 0 0; font-size:14px; font-weight:600; color:#B42318; }
  .lo-errore[hidden] { display:none; }
  .lo-conta { margin:6px 0 0; text-align:right; font-size:12px; color:#5e615b; font-variant-numeric:tabular-nums; }
  .lo-trappola { position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden; }
  .lo-bottone { display:flex; align-items:center; justify-content:center; gap:10px; width:100%; min-height:56px; border:0; border-radius:999px; background:#9FE870; color:#163300; font:inherit; font-size:17px; font-weight:800; cursor:pointer; transition:transform .15s, opacity .2s, background-color .2s; }
  .lo-bottone svg { width:19px; height:19px; }
  .lo-bottone:hover { background:#8fdc5c; } .lo-bottone:active { transform:scale(.99); }
  .lo-bottone:disabled { opacity:.55; cursor:progress; }
  .lo-bottone:focus-visible { outline:3px solid rgba(22,51,0,.35); outline-offset:3px; }
  .lo-privacy { display:flex; gap:8px; margin:16px 0 0; font-size:13px; line-height:1.5; color:#5e615b; }
  .lo-privacy svg { flex:none; width:15px; height:15px; margin-top:2px; }
  .lo-privacy a { color:#163300; font-weight:600; }
  .lo-grazie { text-align:center; padding:10px 0 4px; animation:lo-su .4s cubic-bezier(.2,.8,.2,1) both; }
  .lo-grazie[hidden], .lo-modulo[hidden] { display:none; }
  .lo-ok { display:flex; align-items:center; justify-content:center; width:72px; height:72px; margin:0 auto; border-radius:999px; background:#E2F6D5; color:#1d6b2f; animation:lo-pop .55s cubic-bezier(.2,1.5,.4,1) both; }
  .lo-ok svg { width:36px; height:36px; }
  .lo-grazie h2 { margin:16px 0 0; font-size:22px; font-weight:800; }
  .lo-grazie p { margin:8px auto 0; max-width:40ch; font-size:15px; line-height:1.55; color:#3a3d38; }
  .lo-link { margin-top:18px; border:0; background:none; font:inherit; font-size:15px; font-weight:700; color:#163300; text-decoration:underline; cursor:pointer; }
  .lo-chiuso { padding:48px 24px 52px; text-align:center; font-size:17px; font-weight:600; color:#3a3d38; }
  @keyframes lo-su { from { opacity:0; transform:translateY(12px); } }
  @keyframes lo-pop { from { opacity:0; transform:scale(.6); } }
  ${FIRMA_DENQR_CSS}
  @media (max-width:480px) { .lo { padding:12px 10px 32px; } .lo-info, .lo-corpo { padding-left:20px; padding-right:20px; } .lo-avviso { margin-left:20px; margin-right:20px; } .lo-info h1 { font-size:24px; } }
  @media (prefers-reduced-motion:reduce) { .lo *, .lo-scheda { animation:none !important; transition:none !important; } }`;

export interface LostRenderOptions {
  /** `POST` del messaggio (JSON o modulo classico). */
  inviaUrl: string;
  firmaHref?: string;
  /** Informativa privacy di DenQr. */
  privacyHref?: string;
  url?: string;
  /** Anteprima in dashboard: niente rete, l'invio mostra solo la conferma. */
  anteprima?: boolean;
  /** Pagina dopo un invio senza JavaScript: mostra subito la conferma. */
  inviato?: boolean;
  /** Errori di un invio senza JavaScript, per campo. */
  errori?: Record<string, string>;
}

/** Documento HTML della pagina pubblica dell'oggetto. Mai l'email per le notifiche. */
export function lostDocument(d: LostData, opts: LostRenderOptions): string {
  const lang = lingua(d.lang);
  const t = TESTI[lang];
  const categoria: LostCategoria = (LOST_CATEGORIE as readonly string[]).includes(d.categoria) ? d.categoria : 'altro';
  const nome = d.nome?.trim() || t.categorie[categoria];
  const foto = d.foto && URL_FOTO.test(d.foto) ? d.foto : '';
  const firma = d.hideBranding ? '' : firmaDenqr({ href: opts.firmaHref, lang, origine: 'lost', anteprima: opts.anteprima });
  const stato: LostStato = d.stato && (LOST_STATI as readonly string[]).includes(d.stato) ? d.stato : 'sicuro';
  const errori = opts.errori ?? {};
  const avviso =
    stato === 'smarrito'
      ? `<div class="lo-avviso lo-smarrito" role="status">${svg(ICONA_ALLARME)}<div><b>${esc(t.smarrito)}</b>${esc(t.smarritoTesto)}</div></div>`
      : stato === 'ritrovato'
        ? `<div class="lo-avviso lo-ritrovato" role="status">${svg(ICONA_OK)}<div><b>${esc(t.ritrovato)}</b>${esc(t.ritrovatoTesto)}</div></div>`
        : '';
  const campoErr = (id: string) => `<p class="lo-errore" id="lo-e-${id}"${errori[id] ? '' : ' hidden'}>${esc(errori[id] ?? '')}</p>`;
  const privacy = `<p class="lo-privacy">${svg(ICONA_LUCCHETTO)}<span>${esc(t.privacy)}${opts.privacyHref ? ` <a href="${esc(opts.privacyHref)}" target="_blank" rel="noopener">${esc(t.privacyLink)}</a>` : ''}</span></p>`;

  const body = `<main class="lo"><div class="lo-scheda">
  ${foto ? `<img class="lo-foto" src="${esc(foto)}" alt="${esc(nome)}">` : `<div class="lo-testa">${svg(ICONE[categoria])}</div>`}
  ${avviso}
  <div class="lo-info">
    <span class="lo-chip">${svg(ICONE[categoria])}${esc(t.categorie[categoria])}</span>
    <h1>${esc(nome)}</h1>
    ${d.descrizione?.trim() ? `<p>${esc(d.descrizione)}</p>` : ''}
  </div>
  <div class="lo-corpo"><section class="lo-sez" aria-labelledby="lo-domanda">
    <form class="lo-modulo" id="lo-modulo" method="post" action="${esc(opts.inviaUrl)}" novalidate${opts.inviato ? ' hidden' : ''}>
      <h2 id="lo-domanda">${esc(t.domanda)}</h2>
      <p>${esc(t.domandaTesto)}</p>
      <div class="lo-campo"><label class="lo-etichetta" for="lo-messaggio">${esc(t.messaggio)} *</label><textarea class="lo-input" id="lo-messaggio" name="messaggio" required maxlength="${LOST_LIMITI.messaggio}" placeholder="${esc(t.messaggioSegnaposto)}" aria-describedby="lo-e-messaggio"${errori.messaggio ? ' aria-invalid="true"' : ''}></textarea>${campoErr('messaggio')}<p class="lo-conta" id="lo-conta" aria-hidden="true">0 / ${LOST_LIMITI.messaggio}</p></div>
      <div class="lo-campo"><label class="lo-etichetta" for="lo-nome">${esc(t.nome)}</label><input class="lo-input" id="lo-nome" name="nome" maxlength="${LOST_LIMITI.mittente}" autocomplete="name" placeholder="${esc(t.nomeSegnaposto)}"></div>
      <div class="lo-campo"><label class="lo-etichetta" for="lo-email">${esc(t.email)}</label><p class="lo-aiuto">${esc(t.emailAiuto)}</p><input class="lo-input" id="lo-email" name="email" type="email" inputmode="email" maxlength="${LOST_LIMITI.email}" autocomplete="email" placeholder="${esc(emailDiEsempio(lang))}" aria-describedby="lo-e-email"${errori.email ? ' aria-invalid="true"' : ''}>${campoErr('email')}</div>
      <div class="lo-trappola" aria-hidden="true"><label>Sito <input type="text" name="sito" tabindex="-1" autocomplete="off"></label></div>
      <p class="lo-errore" id="lo-e-invio" role="alert"${errori.invio ? '' : ' hidden'}>${esc(errori.invio ?? '')}</p>
      <button class="lo-bottone" type="submit" id="lo-invia">${svg(ICONA_INVIA)}<span>${esc(t.invia)}</span></button>
      ${privacy}
    </form>
    <div class="lo-grazie" id="lo-grazie" role="status"${opts.inviato ? '' : ' hidden'}><div class="lo-ok">${svg(ICONA_OK)}</div><h2>${esc(t.grazie)}</h2><p>${esc(t.grazieTesto)}</p><button class="lo-link" type="button" id="lo-altro">${esc(t.altro)}</button></div>
  </section></div>
</div>${firma}</main>`;

  const cfg = { invia: opts.inviaUrl, anteprima: Boolean(opts.anteprima), max: LOST_LIMITI.messaggio, t: { invia: t.invia, invio: t.invio, obbligatorio: t.obbligatorio, emailSbagliata: t.emailSbagliata, rete: t.rete, fallito: t.fallito } };
  const script = `(function(){var C=${JSON.stringify(cfg).replace(/</g, '\\u003c')};
function $(id){return document.getElementById(id);}
var f=$('lo-modulo'),m=$('lo-messaggio'),e=$('lo-email'),b=$('lo-invia'),g=$('lo-grazie');
function err(id,x){var p=$('lo-e-'+id);if(!p)return;p.textContent=x||'';p.hidden=!x;var c=id==='messaggio'?m:id==='email'?e:null;if(c){if(x)c.setAttribute('aria-invalid','true');else c.removeAttribute('aria-invalid');}}
function conta(){$('lo-conta').textContent=m.value.length+' / '+C.max;}
m.addEventListener('input',function(){conta();err('messaggio','');});e.addEventListener('input',function(){err('email','');});conta();
function fatto(){f.reset();conta();f.hidden=true;g.hidden=false;g.scrollIntoView({behavior:'smooth',block:'center'});}
$('lo-altro').addEventListener('click',function(){g.hidden=true;f.hidden=false;m.focus();});
f.addEventListener('submit',function(ev){ev.preventDefault();err('invio','');
var testo=m.value.trim(),mail=e.value.trim();var ko=false;
if(!testo){err('messaggio',C.t.obbligatorio);ko=true;}
if(mail&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(mail)){err('email',C.t.emailSbagliata);ko=true;}
if(ko){(testo?e:m).focus();return;}
if(C.anteprima){fatto();return;}
b.disabled=true;b.lastChild.textContent=C.t.invio;
fetch(C.invia,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({messaggio:testo,nome:$('lo-nome').value.trim(),email:mail,sito:f.elements.sito.value})})
.then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})
.then(function(x){b.disabled=false;b.lastChild.textContent=C.t.invia;if(x.ok){fatto();return;}
var es=x.j&&x.j.errori;if(es){Object.keys(es).forEach(function(k){err(k,es[k]);});return;}err('invio',x.j&&x.j.messaggio||C.t.fallito);})
.catch(function(){b.disabled=false;b.lastChild.textContent=C.t.invia;err('invio',C.t.rete);});});})();`;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(nome)}</title>
<meta property="og:title" content="${esc(nome)}">
${opts.url ? `<meta property="og:url" content="${esc(opts.url)}">` : ''}
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#E8EBE6">
<style>${CSS}</style>
</head>
<body>${body}<script>${script}</script></body></html>`;
}

/** Pagina di un oggetto il cui QR non è attivo (nel Cestino o archiviato per il piano). */
export function lostChiusoDocument(lang?: string): string {
  const t = lostTesti(lang);
  return `<!doctype html><html lang="${lingua(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>DenQr</title><style>${CSS}</style></head><body><main class="lo"><div class="lo-scheda"><p class="lo-chiuso">${esc(t.chiuso)}</p></div></main></body></html>`;
}
