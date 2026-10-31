/**
 * DenQr Vote: votazioni live con QR Code. Chi inquadra il QR sceglie una
 * risposta e conferma; il voto lo valida e lo conta il server (redirect),
 * una riga per voto, così i voti simultanei non si perdono e il conteggio
 * non si può manipolare dal browser. I risultati si leggono dal database.
 *
 * Non è uno strumento certificato per elezioni ufficiali: per i voti
 * anonimi gettone, cookie e limiti per rete riducono gli abusi ma non
 * garantiscono un voto per persona. La modalità "partecipante verificato"
 * chiede un codice ricevuto via email: un voto per indirizzo.
 */

import { z } from 'zod';
import { emailDiEsempio, type FormLang } from './denqr-form.js';
import type { PlanFeatures } from './entitlements.js';
import { FIRMA_DENQR_CSS, firmaDenqr } from './firma-denqr.js';
import { linguaVisitatore } from './idealab.js';

export const VOTE_LIMITI = { titolo: 120, domanda: 300, descrizione: 1000, opzione: 120, opzioniMin: 2, opzioniMax: 15, nome: 60, email: 200, codice: 6 } as const;
export const VOTE_STATI = ['bozza', 'attiva', 'pausa', 'chiusa'] as const;
export type StatoVoto = (typeof VOTE_STATI)[number];
/** Quando chi vota vede i risultati: subito dopo il voto, solo a votazione chiusa, mai. */
export const VOTE_RISULTATI = ['dopo_voto', 'alla_chiusura', 'mai'] as const;
export type RisultatiVoto = (typeof VOTE_RISULTATI)[number];

export interface OpzioneVoto {
  id: string;
  testo: string;
}

export interface VoteData {
  titolo: string;
  domanda: string;
  descrizione?: string;
  opzioni: OpzioneVoto[];
  stato?: StatoVoto;
  /** Chiusura automatica (ISO); vuota = la chiude il proprietario. */
  chiusura?: string;
  /** Senza nome. Spento: chi vota scrive il suo nome (lo vede solo il proprietario). */
  anonimo?: boolean;
  /** Un voto per partecipante (cookie e gettone; con la verifica, uno per email). */
  votoUnico?: boolean;
  /** Partecipante verificato: codice via email prima di votare, un voto per indirizzo. */
  verificato?: boolean;
  risultati?: RisultatiVoto;
  lang?: FormLang;
  autoLang?: boolean;
  hideBranding?: boolean;
}

const opzioneSchema = z.object({
  id: z.string().trim().min(1).max(40),
  testo: z.string().trim().min(1, 'Scrivi tutte le risposte').max(VOTE_LIMITI.opzione),
});

/** Schema del payload del QR `denqrvote` (usato dal plugin del registro). */
export const voteSchema = z.object({
  titolo: z.string().trim().min(1, 'Dai un titolo alla votazione').max(VOTE_LIMITI.titolo),
  domanda: z.string().trim().min(1, 'Scrivi la domanda').max(VOTE_LIMITI.domanda),
  descrizione: z.string().trim().max(VOTE_LIMITI.descrizione).optional().default(''),
  opzioni: z
    .array(opzioneSchema)
    .min(VOTE_LIMITI.opzioniMin, 'Servono almeno 2 risposte')
    .max(VOTE_LIMITI.opzioniMax, 'Al massimo 15 risposte')
    .superRefine((l, ctx) => {
      if (new Set(l.map((o) => o.id)).size !== l.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Due risposte hanno lo stesso identificativo' });
    }),
  stato: z.enum(VOTE_STATI).optional().default('bozza').catch('bozza'),
  chiusura: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default('')
    .catch('')
    .transform((v) => (v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : '')),
  anonimo: z.boolean().optional().default(true).catch(true),
  votoUnico: z.boolean().optional().default(true).catch(true),
  verificato: z.boolean().optional().default(false).catch(false),
  risultati: z.enum(VOTE_RISULTATI).optional().default('dopo_voto').catch('dopo_voto'),
  lang: z.enum(['it', 'en', 'fr', 'de', 'es', 'pt']).optional().default('it').catch('it'),
  autoLang: z.boolean().optional().default(true).catch(true),
  hideBranding: z.boolean().optional().default(false).catch(false),
});

/** Stato vero adesso: una votazione attiva o in pausa oltre la data di chiusura è chiusa. */
export function statoVoto(d: Pick<VoteData, 'stato' | 'chiusura'>, ora = new Date()): StatoVoto {
  const s: StatoVoto = d.stato && (VOTE_STATI as readonly string[]).includes(d.stato) ? d.stato : 'bozza';
  if ((s === 'attiva' || s === 'pausa') && d.chiusura && Date.parse(d.chiusura) <= ora.getTime()) return 'chiusa';
  return s;
}

/** In corso = conta nel limite di votazioni attive del piano. */
export const votoInCorso = (s: StatoVoto) => s === 'attiva' || s === 'pausa';

/** Chi vota può vedere i risultati adesso? */
export function risultatiPubblici(d: Pick<VoteData, 'risultati' | 'stato' | 'chiusura'>, ora = new Date()): boolean {
  const r = d.risultati ?? 'dopo_voto';
  if (r === 'mai') return false;
  if (r === 'alla_chiusura') return statoVoto(d, ora) === 'chiusa';
  return true;
}

/** Le risposte sono le stesse (testo e ordine)? Dopo il primo voto non si cambiano. */
export function stesseOpzioni(a: OpzioneVoto[] | undefined, b: OpzioneVoto[] | undefined): boolean {
  const x = a ?? [];
  const y = b ?? [];
  return x.length === y.length && x.every((o, i) => o.id === y[i]?.id && o.testo.trim() === y[i]?.testo.trim());
}

/* ------------------------------------------------------- limiti di piano -- */

export interface VoteLimitiPiano {
  /** Votazioni in corso; `null` = illimitate. */
  votazioni: number | null;
  /** Risposte per votazione (tetto 15). */
  opzioni: number;
  /** Voti al mese per tutto l'account; `null` = illimitati. */
  votiMese: number | null;
  schermoIntero: boolean;
  csv: boolean;
  senzaMarchio: boolean;
}

export function limitiVote(f: Pick<PlanFeatures, 'vote_limit' | 'vote_options_limit' | 'vote_votes_per_month' | 'vote_fullscreen' | 'vote_csv_export' | 'vote_hide_branding'>): VoteLimitiPiano {
  return {
    votazioni: f.vote_limit,
    opzioni: Math.min(VOTE_LIMITI.opzioniMax, f.vote_options_limit ?? VOTE_LIMITI.opzioniMax),
    votiMese: f.vote_votes_per_month,
    schermoIntero: f.vote_fullscreen,
    csv: f.vote_csv_export,
    senzaMarchio: f.vote_hide_branding,
  };
}

/** Quando i limiti non si conoscono (configurazione in cache da prima del deploy): quelli del Free. */
export const LIMITI_VOTE_PRUDENTI: VoteLimitiPiano = { votazioni: 1, opzioni: 4, votiMese: 50, schermoIntero: false, csv: false, senzaMarchio: false };

/** La votazione come la consente il piano: senza marchio solo dove è incluso. */
export function voteEntroIlPiano<T extends VoteData>(d: T, l: VoteLimitiPiano): T {
  return { ...d, hideBranding: Boolean(d.hideBranding) && l.senzaMarchio };
}

/** Cosa supera il piano, per rifiutare un salvataggio con un messaggio chiaro. */
export function voteFuoriPiano(d: Partial<VoteData>, l: VoteLimitiPiano): { motivo: 'opzioni' | 'marchio'; limite?: number } | null {
  if ((d.opzioni?.length ?? 0) > l.opzioni) return { motivo: 'opzioni', limite: l.opzioni };
  if (d.hideBranding && !l.senzaMarchio) return { motivo: 'marchio' };
  return null;
}

/* ------------------------------------------------------------ risultati -- */

export interface RisultatiVotazione {
  totale: number;
  opzioni: { id: string; testo: string; voti: number; percentuale: number }[];
  /** Id delle risposte più votate (più d'una a pari merito); vuoto senza voti o se sono tutte alla pari. */
  inTesta: string[];
}

/** Dai conteggi per risposta al riepilogo: percentuali intere che sommano a 100 (resti più grandi). */
export function riepilogoVoti(opzioni: OpzioneVoto[], conti: Record<string, number>): RisultatiVotazione {
  const righe = opzioni.map((o) => ({ id: o.id, testo: o.testo, voti: Math.max(0, conti[o.id] ?? 0) }));
  const totale = righe.reduce((a, r) => a + r.voti, 0);
  const esatte = righe.map((r) => (totale ? (r.voti / totale) * 100 : 0));
  const intere = esatte.map(Math.floor);
  let resto = totale ? 100 - intere.reduce((a, b) => a + b, 0) : 0;
  [...esatte.keys()]
    .sort((a, b) => esatte[b]! - intere[b]! - (esatte[a]! - intere[a]!))
    .forEach((i) => {
      if (resto > 0) {
        intere[i]! += 1;
        resto -= 1;
      }
    });
  const max = Math.max(0, ...righe.map((r) => r.voti));
  /* Nessuno in testa senza voti, o quando tutte le risposte sono alla pari. */
  const tuttePari = righe.length > 1 && righe.every((r) => r.voti === max);
  return { totale, opzioni: righe.map((r, i) => ({ ...r, percentuale: intere[i]! })), inTesta: max > 0 && !tuttePari ? righe.filter((r) => r.voti === max).map((r) => r.id) : [] };
}

/* ---------------------------------------------------------------- testi -- */

interface Testi {
  conferma: string;
  invio: string;
  scegli: string;
  nome: string;
  nomeSegnaposto: string;
  nomeObbligatorio: string;
  email: string;
  emailAiuto: string;
  inviaCodice: string;
  codiceInviato: string;
  codice: string;
  codiceObbligatorio: string;
  emailSbagliata: string;
  grazie: string;
  grazieTesto: string;
  giaVotato: string;
  giaVotatoTesto: string;
  risultati: string;
  voti1: string;
  votiN: string;
  inTesta: string;
  dalVivo: string;
  nascosti: string;
  bozza: string;
  bozzaTesto: string;
  pausa: string;
  pausaTesto: string;
  chiusa: string;
  chiusaTesto: string;
  chiudeIl: string;
  nota: string;
  notaVerificato: string;
  rete: string;
  fallito: string;
  troppi: string;
  piena: string;
  scaduto: string;
  codiceSbagliato: string;
  giaVotatoEmail: string;
  troppiCodici: string;
  nonAttiva: string;
}

const TESTI: Record<FormLang, Testi> = {
  it: {
    conferma: 'Conferma voto', invio: 'Invio in corso…', scegli: 'Scegli una risposta.',
    nome: 'Il tuo nome', nomeSegnaposto: 'Nome e cognome', nomeObbligatorio: 'Scrivi il tuo nome.',
    email: 'La tua email', emailAiuto: 'Ti mandiamo un codice di 6 cifre per confermare che sei tu.', inviaCodice: 'Invia codice', codiceInviato: 'Codice inviato: controlla la posta (anche lo spam).', codice: 'Codice ricevuto via email', codiceObbligatorio: 'Scrivi il codice che hai ricevuto.', emailSbagliata: 'Scrivi un indirizzo email valido.',
    grazie: 'Grazie! Il tuo voto è stato registrato.', grazieTesto: 'Hai votato:', giaVotato: 'Hai già votato', giaVotatoTesto: 'Da questo dispositivo il voto è già stato registrato.',
    risultati: 'Risultati', voti1: '1 voto', votiN: '{n} voti', inTesta: 'In testa', dalVivo: 'Si aggiornano da soli', nascosti: 'I risultati saranno visibili alla chiusura della votazione.',
    bozza: 'Votazione non ancora aperta', bozzaTesto: 'Chi l’ha creata non l’ha ancora avviata. Riprova più tardi.', pausa: 'Votazione in pausa', pausaTesto: 'Per ora non si può votare. Riprova tra poco.', chiusa: 'Votazione chiusa', chiusaTesto: 'Non si accettano più voti.', chiudeIl: 'Si chiude il {data}',
    nota: 'Votazione anonima, non certificata: un voto per dispositivo, senza registrazione.', notaVerificato: 'Un voto per indirizzo email verificato. Non è un sistema certificato per elezioni ufficiali.',
    rete: 'Connessione assente. Controlla la rete e riprova.', fallito: 'Qualcosa è andato storto. Riprova tra poco.',
    troppi: 'Troppi voti da questa rete in poco tempo. Riprova più tardi.', piena: 'Questa votazione non accetta nuovi voti per questo mese.', scaduto: 'La pagina è aperta da troppo tempo: ricaricala e vota di nuovo.', codiceSbagliato: 'Codice non valido o scaduto. Richiedine uno nuovo.', giaVotatoEmail: 'Con questa email è già stato registrato un voto.', troppiCodici: 'Troppi codici richiesti. Riprova tra qualche minuto.', nonAttiva: 'La votazione non accetta voti in questo momento.',
  },
  en: {
    conferma: 'Confirm vote', invio: 'Sending…', scegli: 'Choose an answer.',
    nome: 'Your name', nomeSegnaposto: 'First and last name', nomeObbligatorio: 'Enter your name.',
    email: 'Your email', emailAiuto: 'We’ll send you a 6-digit code to confirm it’s you.', inviaCodice: 'Send code', codiceInviato: 'Code sent: check your inbox (and spam).', codice: 'Code received by email', codiceObbligatorio: 'Enter the code you received.', emailSbagliata: 'Enter a valid email address.',
    grazie: 'Thank you! Your vote has been recorded.', grazieTesto: 'You voted:', giaVotato: 'You’ve already voted', giaVotatoTesto: 'A vote has already been recorded from this device.',
    risultati: 'Results', voti1: '1 vote', votiN: '{n} votes', inTesta: 'Leading', dalVivo: 'Updating live', nascosti: 'Results will be visible when voting closes.',
    bozza: 'Voting not open yet', bozzaTesto: 'The creator hasn’t started it yet. Please try again later.', pausa: 'Voting paused', pausaTesto: 'You can’t vote right now. Please try again shortly.', chiusa: 'Voting closed', chiusaTesto: 'No more votes are being accepted.', chiudeIl: 'Closes on {data}',
    nota: 'Anonymous, uncertified vote: one vote per device, no sign-up.', notaVerificato: 'One vote per verified email address. Not a certified system for official elections.',
    rete: 'No connection. Check your network and try again.', fallito: 'Something went wrong. Please try again shortly.',
    troppi: 'Too many votes from this network in a short time. Please try again later.', piena: 'This vote isn’t accepting new votes this month.', scaduto: 'This page has been open too long: reload it and vote again.', codiceSbagliato: 'Invalid or expired code. Request a new one.', giaVotatoEmail: 'A vote has already been recorded with this email.', troppiCodici: 'Too many codes requested. Please try again in a few minutes.', nonAttiva: 'This vote isn’t accepting votes right now.',
  },
  fr: {
    conferma: 'Confirmer le vote', invio: 'Envoi en cours…', scegli: 'Choisissez une réponse.',
    nome: 'Votre nom', nomeSegnaposto: 'Prénom et nom', nomeObbligatorio: 'Saisissez votre nom.',
    email: 'Votre e-mail', emailAiuto: 'Nous vous envoyons un code à 6 chiffres pour confirmer que c’est bien vous.', inviaCodice: 'Envoyer le code', codiceInviato: 'Code envoyé : vérifiez votre boîte de réception (et les spams).', codice: 'Code reçu par e-mail', codiceObbligatorio: 'Saisissez le code reçu.', emailSbagliata: 'Saisissez une adresse e-mail valide.',
    grazie: 'Merci ! Votre vote a été enregistré.', grazieTesto: 'Vous avez voté :', giaVotato: 'Vous avez déjà voté', giaVotatoTesto: 'Un vote a déjà été enregistré depuis cet appareil.',
    risultati: 'Résultats', voti1: '1 vote', votiN: '{n} votes', inTesta: 'En tête', dalVivo: 'Mise à jour en direct', nascosti: 'Les résultats seront visibles à la clôture du vote.',
    bozza: 'Vote pas encore ouvert', bozzaTesto: 'Son créateur ne l’a pas encore lancé. Réessayez plus tard.', pausa: 'Vote en pause', pausaTesto: 'Il n’est pas possible de voter pour le moment. Réessayez dans un instant.', chiusa: 'Vote clôturé', chiusaTesto: 'Les votes ne sont plus acceptés.', chiudeIl: 'Clôture le {data}',
    nota: 'Vote anonyme, non certifié : un vote par appareil, sans inscription.', notaVerificato: 'Un vote par adresse e-mail vérifiée. Ce n’est pas un système certifié pour des élections officielles.',
    rete: 'Pas de connexion. Vérifiez votre réseau et réessayez.', fallito: 'Un problème est survenu. Réessayez dans un instant.',
    troppi: 'Trop de votes depuis ce réseau en peu de temps. Réessayez plus tard.', piena: 'Ce vote n’accepte plus de nouveaux votes ce mois-ci.', scaduto: 'La page est ouverte depuis trop longtemps : rechargez-la et votez à nouveau.', codiceSbagliato: 'Code non valide ou expiré. Demandez-en un nouveau.', giaVotatoEmail: 'Un vote a déjà été enregistré avec cet e-mail.', troppiCodici: 'Trop de codes demandés. Réessayez dans quelques minutes.', nonAttiva: 'Ce vote n’accepte pas de votes pour le moment.',
  },
  de: {
    conferma: 'Stimme bestätigen', invio: 'Wird gesendet…', scegli: 'Wähle eine Antwort.',
    nome: 'Dein Name', nomeSegnaposto: 'Vor- und Nachname', nomeObbligatorio: 'Gib deinen Namen ein.',
    email: 'Deine E-Mail', emailAiuto: 'Wir senden dir einen 6-stelligen Code, um zu bestätigen, dass du es bist.', inviaCodice: 'Code senden', codiceInviato: 'Code gesendet: Sieh in deinem Posteingang nach (auch im Spam).', codice: 'Per E-Mail erhaltener Code', codiceObbligatorio: 'Gib den erhaltenen Code ein.', emailSbagliata: 'Gib eine gültige E-Mail-Adresse ein.',
    grazie: 'Danke! Deine Stimme wurde gezählt.', grazieTesto: 'Du hast gewählt:', giaVotato: 'Du hast bereits abgestimmt', giaVotatoTesto: 'Von diesem Gerät wurde bereits eine Stimme abgegeben.',
    risultati: 'Ergebnisse', voti1: '1 Stimme', votiN: '{n} Stimmen', inTesta: 'Vorne', dalVivo: 'Live-Aktualisierung', nascosti: 'Die Ergebnisse sind nach Abschluss der Abstimmung sichtbar.',
    bozza: 'Abstimmung noch nicht geöffnet', bozzaTesto: 'Sie wurde noch nicht gestartet. Versuch es später noch einmal.', pausa: 'Abstimmung pausiert', pausaTesto: 'Gerade kann nicht abgestimmt werden. Versuch es gleich noch einmal.', chiusa: 'Abstimmung beendet', chiusaTesto: 'Es werden keine Stimmen mehr angenommen.', chiudeIl: 'Endet am {data}',
    nota: 'Anonyme, nicht zertifizierte Abstimmung: eine Stimme pro Gerät, ohne Anmeldung.', notaVerificato: 'Eine Stimme pro bestätigter E-Mail-Adresse. Kein zertifiziertes System für offizielle Wahlen.',
    rete: 'Keine Verbindung. Prüfe dein Netzwerk und versuch es erneut.', fallito: 'Etwas ist schiefgelaufen. Versuch es gleich noch einmal.',
    troppi: 'Zu viele Stimmen aus diesem Netzwerk in kurzer Zeit. Versuch es später noch einmal.', piena: 'Diese Abstimmung nimmt diesen Monat keine neuen Stimmen an.', scaduto: 'Die Seite ist schon zu lange geöffnet: Lade sie neu und stimme erneut ab.', codiceSbagliato: 'Ungültiger oder abgelaufener Code. Fordere einen neuen an.', giaVotatoEmail: 'Mit dieser E-Mail wurde bereits eine Stimme abgegeben.', troppiCodici: 'Zu viele Codes angefordert. Versuch es in ein paar Minuten noch einmal.', nonAttiva: 'Die Abstimmung nimmt gerade keine Stimmen an.',
  },
  es: {
    conferma: 'Confirmar voto', invio: 'Enviando…', scegli: 'Elige una respuesta.',
    nome: 'Tu nombre', nomeSegnaposto: 'Nombre y apellidos', nomeObbligatorio: 'Escribe tu nombre.',
    email: 'Tu email', emailAiuto: 'Te enviamos un código de 6 cifras para confirmar que eres tú.', inviaCodice: 'Enviar código', codiceInviato: 'Código enviado: revisa tu correo (también el spam).', codice: 'Código recibido por email', codiceObbligatorio: 'Escribe el código que has recibido.', emailSbagliata: 'Escribe una dirección de email válida.',
    grazie: '¡Gracias! Tu voto ha quedado registrado.', grazieTesto: 'Has votado:', giaVotato: 'Ya has votado', giaVotatoTesto: 'Desde este dispositivo ya se ha registrado un voto.',
    risultati: 'Resultados', voti1: '1 voto', votiN: '{n} votos', inTesta: 'En cabeza', dalVivo: 'Se actualizan solos', nascosti: 'Los resultados se verán cuando se cierre la votación.',
    bozza: 'Votación aún no abierta', bozzaTesto: 'Quien la ha creado todavía no la ha iniciado. Vuelve a intentarlo más tarde.', pausa: 'Votación en pausa', pausaTesto: 'Ahora no se puede votar. Vuelve a intentarlo en un momento.', chiusa: 'Votación cerrada', chiusaTesto: 'Ya no se aceptan votos.', chiudeIl: 'Se cierra el {data}',
    nota: 'Votación anónima, no certificada: un voto por dispositivo, sin registro.', notaVerificato: 'Un voto por dirección de email verificada. No es un sistema certificado para elecciones oficiales.',
    rete: 'Sin conexión. Comprueba tu red e inténtalo de nuevo.', fallito: 'Algo ha ido mal. Inténtalo de nuevo en un momento.',
    troppi: 'Demasiados votos desde esta red en poco tiempo. Vuelve a intentarlo más tarde.', piena: 'Esta votación no acepta nuevos votos este mes.', scaduto: 'La página lleva demasiado tiempo abierta: recárgala y vuelve a votar.', codiceSbagliato: 'Código no válido o caducado. Solicita uno nuevo.', giaVotatoEmail: 'Con este email ya se ha registrado un voto.', troppiCodici: 'Demasiados códigos solicitados. Vuelve a intentarlo en unos minutos.', nonAttiva: 'La votación no acepta votos en este momento.',
  },
  pt: {
    conferma: 'Confirmar voto', invio: 'Enviando…', scegli: 'Escolha uma resposta.',
    nome: 'Seu nome', nomeSegnaposto: 'Nome completo', nomeObbligatorio: 'Digite o seu nome.',
    email: 'Seu e-mail', emailAiuto: 'Enviamos um código de 6 dígitos para confirmar que é você.', inviaCodice: 'Enviar código', codiceInviato: 'Código enviado: confira o seu e-mail (inclusive o spam).', codice: 'Código recebido por e-mail', codiceObbligatorio: 'Digite o código que você recebeu.', emailSbagliata: 'Digite um e-mail válido.',
    grazie: 'Obrigado! O seu voto foi registrado.', grazieTesto: 'Você votou:', giaVotato: 'Você já votou', giaVotatoTesto: 'Já foi registrado um voto a partir deste aparelho.',
    risultati: 'Resultados', voti1: '1 voto', votiN: '{n} votos', inTesta: 'Na frente', dalVivo: 'Atualizam sozinhos', nascosti: 'Os resultados aparecem quando a votação for encerrada.',
    bozza: 'Votação ainda não aberta', bozzaTesto: 'Quem a criou ainda não a iniciou. Tente de novo mais tarde.', pausa: 'Votação pausada', pausaTesto: 'Agora não é possível votar. Tente de novo em instantes.', chiusa: 'Votação encerrada', chiusaTesto: 'Não são mais aceitos votos.', chiudeIl: 'Encerra em {data}',
    nota: 'Votação anônima, não certificada: um voto por aparelho, sem cadastro.', notaVerificato: 'Um voto por e-mail verificado. Não é um sistema certificado para eleições oficiais.',
    rete: 'Sem conexão. Verifique a internet e tente de novo.', fallito: 'Algo deu errado. Tente de novo em instantes.',
    troppi: 'Votos demais desta rede em pouco tempo. Tente de novo mais tarde.', piena: 'Esta votação não aceita novos votos neste mês.', scaduto: 'A página ficou aberta por tempo demais: recarregue e vote de novo.', codiceSbagliato: 'Código inválido ou expirado. Peça um novo.', giaVotatoEmail: 'Já foi registrado um voto com este e-mail.', troppiCodici: 'Códigos demais solicitados. Tente de novo em alguns minutos.', nonAttiva: 'A votação não aceita votos neste momento.',
  },
};

const lingua = (l?: string): FormLang => (l && l in TESTI ? (l as FormLang) : 'it');
export const voteTesti = (lang?: string): Testi => TESTI[lingua(lang)];

/** La votazione con i testi fissi nella lingua di chi la apre (stessa regola di DenQr IdeaLab). */
export function votePerVisitatore<T extends VoteData>(d: T, visitatore: { paese?: string | null; acceptLanguage?: string | null }): T {
  return { ...d, lang: linguaVisitatore(d.autoLang !== false, d.lang, visitatore) };
}

/* ----------------------------------------------------------------- voto -- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface VotoInviato {
  opzione: string;
  nome: string | null;
  email: string | null;
  codice: string | null;
}

/** Controlla un voto dal browser (lo fa il server): risposta esistente, nome ed email/codice se richiesti. */
export function validaVoto(d: VoteData, input: Record<string, unknown>): { ok: true; voto: VotoInviato } | { ok: false; errori: Record<string, string> } {
  const t = voteTesti(d.lang);
  const errori: Record<string, string> = {};
  const opzione = String(input.opzione ?? '').slice(0, 40);
  if (!d.opzioni.some((o) => o.id === opzione)) errori.opzione = t.scegli;
  const nome = String(input.nome ?? '').replace(/\s+/g, ' ').trim().slice(0, VOTE_LIMITI.nome);
  if (d.anonimo === false && nome.length < 2) errori.nome = t.nomeObbligatorio;
  const email = String(input.email ?? '').trim().toLowerCase().slice(0, VOTE_LIMITI.email);
  const codice = String(input.codice ?? '').replace(/\D/g, '').slice(0, VOTE_LIMITI.codice);
  if (d.verificato) {
    if (!EMAIL.test(email)) errori.email = t.emailSbagliata;
    else if (codice.length !== VOTE_LIMITI.codice) errori.codice = t.codiceObbligatorio;
  }
  if (Object.keys(errori).length) return { ok: false, errori };
  return { ok: true, voto: { opzione, nome: d.anonimo === false ? nome : null, email: d.verificato ? email : null, codice: d.verificato ? codice : null } };
}

/* --------------------------------------------------------------- pagina -- */

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const svgUri = (path: string, colore: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${colore}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${path}</svg>`)}")`;
/* Lucide "vote" (urna con spunta). */
const ICONA_VOTO = "<path d='m9 12 2 2 4-4'/><path d='M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z'/><path d='M22 19H2'/>";

const CSS = `
  *,*::before,*::after { box-sizing:border-box; }
  html,body { margin:0; min-height:100%; }
  body { background:#E8EBE6; -webkit-font-smoothing:antialiased; padding-bottom:env(safe-area-inset-bottom); }
  .vt { min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:24px 16px 40px; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0E0F0C; }
  .vt-scheda { width:100%; max-width:600px; background:#fff; border-radius:28px; box-shadow:0 24px 60px -32px rgba(14,15,12,.35); overflow:hidden; animation:vt-su .5s cubic-bezier(.2,.8,.2,1) both; }
  .vt-testa { padding:30px 26px 28px; background:#163300; color:#fff; text-align:center; }
  .vt-testa::before { content:''; display:block; width:52px; height:52px; margin:0 auto 14px; border-radius:16px; background:rgba(255,255,255,.14) ${svgUri(ICONA_VOTO, '#9FE870')} center/26px no-repeat; }
  .vt-testa h1 { margin:0; font-size:26px; line-height:1.15; font-weight:800; letter-spacing:-0.02em; text-wrap:balance; overflow-wrap:anywhere; }
  .vt-testa p { margin:10px auto 0; max-width:46ch; font-size:16px; line-height:1.55; opacity:.88; white-space:pre-line; }
  .vt-chip { display:inline-block; margin-top:14px; padding:5px 12px; border-radius:999px; background:rgba(159,232,112,.18); color:#9FE870; font-size:13px; font-weight:700; }
  .vt-corpo { padding:24px 26px 28px; }
  .vt-vista[hidden] { display:none; }
  .vt-vista { animation:vt-su .35s cubic-bezier(.2,.8,.2,1) both; }
  .vt-domanda { margin:0 0 16px; font-size:21px; line-height:1.35; font-weight:800; letter-spacing:-0.01em; overflow-wrap:anywhere; }
  .vt-scelta { display:flex; align-items:center; gap:12px; width:100%; min-height:58px; padding:12px 16px; margin-bottom:10px; border:1.5px solid #d9dcd5; border-radius:16px; background:#fff; font:inherit; font-size:16px; line-height:1.35; color:inherit; text-align:left; cursor:pointer; transition:border-color .2s, background-color .2s, transform .15s; }
  .vt-scelta:hover { border-color:rgba(22,51,0,.5); } .vt-scelta:active { transform:scale(.99); }
  .vt-scelta[aria-checked="true"] { border-color:#163300; background:rgba(22,51,0,.07); }
  .vt-scelta:focus-visible { outline:3px solid rgba(22,51,0,.3); outline-offset:2px; }
  .vt-pallino { flex:none; width:24px; height:24px; border-radius:999px; border:2px solid #b9bdb4; display:flex; align-items:center; justify-content:center; transition:border-color .2s, background-color .2s; }
  .vt-scelta[aria-checked="true"] .vt-pallino { border-color:#163300; background:#163300; box-shadow:inset 0 0 0 4px #fff; }
  .vt-campo { margin:16px 0 0; }
  .vt-campo[hidden] { display:none; }
  .vt-etichetta { display:block; margin:0 0 7px; font-size:15px; font-weight:600; }
  .vt-aiuto { margin:-3px 0 7px; font-size:13px; color:#5e615b; line-height:1.45; }
  .vt-input { width:100%; min-height:50px; padding:12px 14px; border:1.5px solid #d9dcd5; border-radius:14px; background:#fff; font:inherit; font-size:16px; color:#0E0F0C; -webkit-appearance:none; appearance:none; }
  .vt-input:focus { outline:none; border-color:#163300; box-shadow:0 0 0 4px rgba(22,51,0,.15); }
  .vt-riga { display:flex; gap:8px; } .vt-riga .vt-input { flex:1; min-width:0; }
  .vt-secondario { flex:none; min-height:50px; padding:0 16px; border:1.5px solid #163300; border-radius:14px; background:#fff; color:#163300; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
  .vt-secondario:disabled { opacity:.5; cursor:not-allowed; }
  .vt-codice { letter-spacing:.3em; font-variant-numeric:tabular-nums; font-weight:700; }
  .vt-ok-codice { margin:7px 0 0; font-size:13px; font-weight:600; color:#1d6b2f; }
  .vt-errore { margin:8px 0 0; font-size:14px; font-weight:600; color:#B42318; }
  .vt-errore[hidden], .vt-ok-codice[hidden] { display:none; }
  .vt-bottone { display:flex; align-items:center; justify-content:center; width:100%; min-height:56px; margin-top:18px; border:0; border-radius:999px; background:#9FE870; color:#163300; font:inherit; font-size:17px; font-weight:800; cursor:pointer; transition:transform .15s, opacity .2s, background-color .2s; }
  .vt-bottone:hover { background:#8fdc5c; } .vt-bottone:active { transform:scale(.99); }
  .vt-bottone:disabled { opacity:.55; cursor:progress; }
  .vt-nota { margin:14px 0 0; font-size:12px; line-height:1.5; color:#5e615b; text-align:center; }
  .vt-fine { text-align:center; }
  .vt-ok { display:flex; align-items:center; justify-content:center; width:72px; height:72px; margin:0 auto; border-radius:999px; background:#E2F6D5; color:#1d6b2f; font-size:34px; font-weight:800; animation:vt-pop .55s cubic-bezier(.2,1.5,.4,1) both; }
  .vt-fine h2 { margin:16px 0 0; font-size:22px; font-weight:800; letter-spacing:-0.01em; }
  .vt-fine p { margin:8px auto 0; max-width:42ch; font-size:15px; line-height:1.55; color:#3a3d38; }
  .vt-fine b { color:#0E0F0C; }
  .vt-ris { margin-top:22px; text-align:left; }
  .vt-ris[hidden] { display:none; }
  .vt-ris-testa { display:flex; align-items:baseline; justify-content:space-between; gap:10px; margin-bottom:12px; }
  .vt-ris-testa h3 { margin:0; font-size:18px; font-weight:800; }
  .vt-ris-testa span { font-size:13px; color:#5e615b; font-weight:600; display:inline-flex; align-items:center; gap:6px; }
  .vt-live { width:8px; height:8px; border-radius:999px; background:#22C55E; animation:vt-pulsa 1.6s ease-in-out infinite; }
  .vt-barra { margin-bottom:12px; }
  .vt-barra-riga { display:flex; justify-content:space-between; gap:12px; font-size:15px; margin-bottom:5px; }
  .vt-barra-riga b { font-variant-numeric:tabular-nums; }
  .vt-barra-nome { min-width:0; overflow-wrap:anywhere; }
  .vt-traccia { height:12px; border-radius:999px; background:#f0f1ee; overflow:hidden; }
  .vt-traccia span { display:block; height:100%; width:0; border-radius:999px; background:#b9bdb4; transition:width .8s cubic-bezier(.2,.8,.2,1); }
  .vt-testa-ris .vt-traccia span { background:#9FE870; }
  .vt-testa-ris .vt-barra-nome::after { content:attr(data-testa); margin-left:8px; padding:2px 8px; border-radius:999px; background:#163300; color:#9FE870; font-size:11px; font-weight:800; vertical-align:2px; }
  .vt-totale { margin:6px 0 0; font-size:13px; color:#5e615b; text-align:right; }
  .vt-chiuso { padding:10px 0 4px; text-align:center; }
  .vt-chiuso h2 { margin:0; font-size:22px; font-weight:800; } .vt-chiuso p { margin:8px auto 0; max-width:40ch; color:#3a3d38; line-height:1.55; }
  @keyframes vt-su { from { opacity:0; transform:translateY(12px); } }
  @keyframes vt-pop { from { opacity:0; transform:scale(.6); } }
  @keyframes vt-pulsa { 50% { opacity:.35; } }
  ${FIRMA_DENQR_CSS}
  @media (max-width:480px) { .vt { padding:12px 10px 32px; } .vt-testa { padding:26px 20px 24px; } .vt-corpo { padding:22px 20px 26px; } .vt-testa h1 { font-size:23px; } .vt-domanda { font-size:19px; } }
  @media (prefers-reduced-motion:reduce) { .vt *, .vt-scheda { animation:none !important; transition:none !important; } }`;

export interface VoteRenderOptions {
  /** `POST` del voto (JSON). */
  votaUrl: string;
  /** `GET` dei risultati pubblici (JSON). */
  risultatiUrl: string;
  /** `POST` per farsi mandare il codice (modalità verificata). */
  codiceUrl: string;
  /** Gettone di partecipazione firmato dal server, monouso. */
  gettone: string;
  /** Questo browser ha già votato (cookie): si mostra subito "Hai già votato". */
  giaVotato?: boolean;
  /** Il tetto mensile di voti dell'account è pieno: la votazione resta visibile ma non accetta voti. */
  piena?: boolean;
  firmaHref?: string;
  url?: string;
  /** Anteprima in dashboard: niente rete; il voto mostra la conferma e risultati d'esempio. */
  anteprima?: boolean;
}

/** Documento HTML della pagina pubblica della votazione. */
export function voteDocument(d: VoteData, opts: VoteRenderOptions): string {
  const lang = lingua(d.lang);
  const t = TESTI[lang];
  const titolo = d.titolo?.trim() || 'DenQr Vote';
  const firma = d.hideBranding ? '' : firmaDenqr({ href: opts.firmaHref, lang, origine: 'vote', anteprima: opts.anteprima });
  const stato = opts.anteprima ? 'attiva' : statoVoto(d);
  const pubblici = risultatiPubblici(d);
  const chiusura = d.chiusura && Date.parse(d.chiusura) > Date.now() ? new Date(d.chiusura) : null;
  const dataChiusura = chiusura ? chiusura.toLocaleString(lang === 'en' ? 'en-GB' : lang === 'pt' ? 'pt-BR' : `${lang}-${lang.toUpperCase()}`, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : '';
  const testa = `<header class="vt-testa"><h1>${esc(titolo)}</h1>${d.descrizione?.trim() ? `<p>${esc(d.descrizione)}</p>` : ''}${dataChiusura && stato === 'attiva' ? `<span class="vt-chip">${esc(t.chiudeIl.replace('{data}', dataChiusura))}</span>` : ''}</header>`;

  const chiusoTesto =
    stato === 'bozza' ? [t.bozza, t.bozzaTesto] : stato === 'pausa' ? [t.pausa, t.pausaTesto] : stato === 'chiusa' ? [t.chiusa, t.chiusaTesto] : opts.piena ? [t.pausa, t.pausaTesto] : null;
  const ris = `<section class="vt-ris" id="vt-ris" aria-live="polite" hidden></section>`;
  const corpo = chiusoTesto
    ? `<div class="vt-corpo"><div class="vt-chiuso"><h2>${esc(chiusoTesto[0])}</h2><p>${esc(chiusoTesto[1])}</p></div>${stato === 'chiusa' && pubblici ? ris : ''}</div>`
    : `<div class="vt-corpo">
  <section class="vt-vista" id="vt-voto"${opts.giaVotato ? ' hidden' : ''}>
    <h2 class="vt-domanda" id="vt-q">${esc(d.domanda)}</h2>
    <div role="radiogroup" aria-labelledby="vt-q" id="vt-scelte">${d.opzioni
      .map((o) => `<button type="button" class="vt-scelta" role="radio" aria-checked="false" data-id="${esc(o.id)}"><span class="vt-pallino" aria-hidden="true"></span><span>${esc(o.testo)}</span></button>`)
      .join('')}</div>
    <p class="vt-errore" id="vt-e-opzione" hidden></p>
    ${d.anonimo === false ? `<div class="vt-campo"><label class="vt-etichetta" for="vt-nome">${esc(t.nome)}</label><input class="vt-input" id="vt-nome" maxlength="${VOTE_LIMITI.nome}" autocomplete="name" placeholder="${esc(t.nomeSegnaposto)}"><p class="vt-errore" id="vt-e-nome" hidden></p></div>` : ''}
    ${
      d.verificato
        ? `<div class="vt-campo"><label class="vt-etichetta" for="vt-email">${esc(t.email)}</label><p class="vt-aiuto">${esc(t.emailAiuto)}</p><div class="vt-riga"><input class="vt-input" id="vt-email" type="email" inputmode="email" maxlength="${VOTE_LIMITI.email}" autocomplete="email" placeholder="${esc(emailDiEsempio(lang))}"><button class="vt-secondario" type="button" id="vt-invia-codice">${esc(t.inviaCodice)}</button></div><p class="vt-ok-codice" id="vt-ok-codice" hidden>${esc(t.codiceInviato)}</p><p class="vt-errore" id="vt-e-email" hidden></p></div>
    <div class="vt-campo"><label class="vt-etichetta" for="vt-codice">${esc(t.codice)}</label><input class="vt-input vt-codice" id="vt-codice" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"><p class="vt-errore" id="vt-e-codice" hidden></p></div>`
        : ''
    }
    <p class="vt-errore" id="vt-e-invio" role="alert" hidden></p>
    <button class="vt-bottone" type="button" id="vt-conferma">${esc(t.conferma)}</button>
    <p class="vt-nota">${esc(d.verificato ? t.notaVerificato : t.nota)}</p>
  </section>
  <section class="vt-vista vt-fine" id="vt-fine"${opts.giaVotato ? '' : ' hidden'} role="status">
    <div class="vt-ok" aria-hidden="true">✓</div>
    <h2 id="vt-fine-titolo">${esc(opts.giaVotato ? t.giaVotato : t.grazie)}</h2>
    <p id="vt-fine-testo">${esc(opts.giaVotato ? t.giaVotatoTesto : '')}</p>
    ${d.risultati === 'alla_chiusura' ? `<p>${esc(t.nascosti)}</p>` : ''}
    ${ris}
  </section>
</div>`;

  const cfg = {
    vota: opts.votaUrl,
    risultati: opts.risultatiUrl,
    codice: opts.codiceUrl,
    gettone: opts.gettone,
    anteprima: Boolean(opts.anteprima),
    pubblici,
    subito: Boolean((opts.giaVotato || stato === 'chiusa') && pubblici),
    anonimo: d.anonimo !== false,
    verificato: Boolean(d.verificato),
    /* Solo in anteprima: risultati d'esempio, senza rete. */
    esempio: opts.anteprima ? riepilogoVoti(d.opzioni, Object.fromEntries(d.opzioni.map((o, i) => [o.id, Math.max(1, 12 - i * 3)]))) : null,
    t: { conferma: t.conferma, invio: t.invio, scegli: t.scegli, nomeObbligatorio: t.nomeObbligatorio, emailSbagliata: t.emailSbagliata, codiceObbligatorio: t.codiceObbligatorio, grazieTesto: t.grazieTesto, risultati: t.risultati, voti1: t.voti1, votiN: t.votiN, inTesta: t.inTesta, dalVivo: t.dalVivo, rete: t.rete, fallito: t.fallito },
  };

  const script = `(function(){var C=${JSON.stringify(cfg).replace(/</g, '\\u003c')};
function $(id){return document.getElementById(id);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function err(id,m){var e=$('vt-e-'+id);if(!e)return;e.textContent=m||'';e.hidden=!m;}
function voti(n){return n===1?C.t.voti1:C.t.votiN.replace('{n}',n);}
var box=$('vt-ris'),timer=null;
function disegna(r){if(!box||!r)return;box.textContent='';var h=el('div','vt-ris-testa');h.appendChild(el('h3','',C.t.risultati));var live=el('span');if(!C.anteprima){live.appendChild(el('i','vt-live'));}live.appendChild(document.createTextNode(voti(r.totale)));h.appendChild(live);box.appendChild(h);
r.opzioni.forEach(function(o){var b=el('div','vt-barra'+(r.inTesta.indexOf(o.id)>=0&&r.totale>0?' vt-testa-ris':''));var riga=el('div','vt-barra-riga');var n=el('span','vt-barra-nome',o.testo);n.setAttribute('data-testa',C.t.inTesta);riga.appendChild(n);riga.appendChild(el('b','',o.percentuale+'%'));b.appendChild(riga);var tr=el('div','vt-traccia');var s=el('span');tr.appendChild(s);b.appendChild(tr);box.appendChild(b);requestAnimationFrame(function(){requestAnimationFrame(function(){s.style.width=o.percentuale+'%';});});});
box.hidden=false;}
function carica(){if(C.anteprima){disegna(C.esempio);return;}fetch(C.risultati,{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.risultati)disegna(j.risultati);}).catch(function(){});}
function dalVivo(){carica();if(!C.anteprima&&!timer)timer=setInterval(function(){if(!document.hidden)carica();},5000);}
if(C.subito)dalVivo();
var scelte=$('vt-scelte');if(!scelte)return;var scelta=null;
scelte.querySelectorAll('.vt-scelta').forEach(function(b){b.addEventListener('click',function(){scelta=b.getAttribute('data-id');scelte.querySelectorAll('.vt-scelta').forEach(function(x){x.setAttribute('aria-checked',x===b?'true':'false');});err('opzione','');});
b.addEventListener('keydown',function(e){var l=[].slice.call(scelte.querySelectorAll('.vt-scelta'));var i=l.indexOf(b);if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();var n=l[(i+1)%l.length];n.focus();n.click();}if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();var p=l[(i-1+l.length)%l.length];p.focus();p.click();}});});
function json(url,body){return fetch(url,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});});}
var bc=$('vt-invia-codice');if(bc){bc.addEventListener('click',function(){err('email','');var m=$('vt-email').value.trim();if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(m)){err('email',C.t.emailSbagliata);return;}
if(C.anteprima){$('vt-ok-codice').hidden=false;return;}bc.disabled=true;json(C.codice,{email:m,gettone:C.gettone}).then(function(x){if(!x.ok){bc.disabled=false;err('email',x.j&&x.j.messaggio||C.t.fallito);return;}$('vt-ok-codice').hidden=false;setTimeout(function(){bc.disabled=false;},30000);}).catch(function(){bc.disabled=false;err('email',C.t.rete);});});}
$('vt-conferma').addEventListener('click',function(){err('invio','');var ko=false;if(!scelta){err('opzione',C.t.scegli);ko=true;}
var nome=$('vt-nome')?$('vt-nome').value.trim():'';if(!C.anonimo&&nome.length<2){err('nome',C.t.nomeObbligatorio);ko=true;}
var email=$('vt-email')?$('vt-email').value.trim():'',codice=$('vt-codice')?$('vt-codice').value.replace(/\\D/g,''):'';
if(C.verificato){if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email)){err('email',C.t.emailSbagliata);ko=true;}else if(codice.length!==6){err('codice',C.t.codiceObbligatorio);ko=true;}}
if(ko)return;var testo=scelte.querySelector('[aria-checked="true"]').textContent;
function fatto(r){$('vt-voto').hidden=true;$('vt-fine').hidden=false;var p=$('vt-fine-testo');p.textContent=C.t.grazieTesto+' ';p.appendChild(el('b','',testo));if(C.pubblici){if(r)disegna(r);dalVivo();}}
if(C.anteprima){fatto(C.esempio);return;}
var b=this;b.disabled=true;b.textContent=C.t.invio;
json(C.vota,{opzione:scelta,gettone:C.gettone,nome:nome,email:email,codice:codice}).then(function(x){b.disabled=false;b.textContent=C.t.conferma;
if(x.ok){fatto(x.j.risultati);return;}var es=x.j&&x.j.errori;if(es){Object.keys(es).forEach(function(k){err(k,es[k]);});return;}err('invio',x.j&&x.j.messaggio||C.t.fallito);})
.catch(function(){b.disabled=false;b.textContent=C.t.conferma;err('invio',C.t.rete);});});})();`;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta property="og:title" content="${esc(titolo)}">
${opts.url ? `<meta property="og:url" content="${esc(opts.url)}">` : ''}
<meta name="robots" content="noindex">
<meta name="theme-color" content="#E8EBE6">
<style>${CSS}</style>
</head>
<body><main class="vt"><div class="vt-scheda">${testa}${corpo}</div>${firma}</main><script>${script}</script></body></html>`;
}
