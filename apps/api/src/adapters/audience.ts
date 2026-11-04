import { prisma } from '@qrv/db';
import { config } from '../config.js';
import { linguaDi } from '../lib/lingua.js';

/**
 * Sincronizzazione della lista contatti su Resend, ed eventi di prodotto per
 * le sue Automations (email di ciclo di vita: benvenuto, "non hai ancora
 * creato un QR", ecc. — vedi la memoria `email-lifecycle-strada-b`).
 *
 * Il database resta la fonte di verità: qui teniamo allineata la copia su
 * Resend, che serve solo a spedire le campagne (Broadcasts) e a far scattare
 * le Automations. Se un domani si cambia provider, gli iscritti sono comunque
 * tutti in `newsletter_subscribers`.
 *
 * Resend ha una sola lista contatti per account (nessuna "audience" da creare o
 * da identificare): basta la chiave API. Senza chiave tutto qui dentro è
 * no-op e il sito funziona identico.
 */

const BASE = 'https://api.resend.com';

/**
 * Vero solo per chi ha dato il consenso alle email promozionali (casella in
 * registrazione o "Novità" nelle impostazioni) e non l'ha revocato. Eventi e
 * proprietà fanno partire le Automations, cioè email di marketing: senza
 * consenso non devono arrivare a Resend (GDPR, art. 130 Codice privacy).
 */
export async function haConsensoNewsletter(email: string): Promise<boolean> {
  const iscritto = await prisma.newsletterSubscriber.findUnique({
    where: { email },
    select: { unsubscribedAt: true },
  });
  return Boolean(iscritto && !iscritto.unsubscribedAt);
}

/** Vero quando la sincronizzazione è configurata e può essere tentata. */
export function sincronizzazioneAttiva(): boolean {
  return Boolean(chiave());
}

function chiave(): string {
  // Stessa convenzione del mailer: la chiave può stare in RESEND_API_KEY o,
  // per riuso, nella SMTP_PASSWORD impostata quando si usava il driver smtp.
  return config.RESEND_API_KEY ?? config.SMTP_PASSWORD ?? '';
}

async function chiamata(
  metodo: 'POST' | 'PATCH' | 'DELETE' | 'GET',
  percorso: string,
  corpo?: unknown,
): Promise<unknown> {
  const res = await fetch(`${BASE}${percorso}`, {
    method: metodo,
    headers: {
      authorization: `Bearer ${chiave()}`,
      'content-type': 'application/json',
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  if (!res.ok) {
    const dettaglio = await res.text().catch(() => '');
    throw new Error(`Resend ${res.status}: ${dettaglio}`);
  }
  return res.json().catch(() => ({}));
}

export interface ContattoAudience {
  email: string;
  nome?: string;
  /**
   * `true` = disiscritto: Resend lo esclude dalle campagne senza perderlo.
   * Se omesso il flag NON viene toccato: un aggiornamento di sole proprietà
   * (es. il piano dopo un pagamento) non deve mai riattivare chi si era
   * disiscritto.
   */
  disiscritto?: boolean;
  /**
   * Proprietà personalizzate del contatto (es. `piano`, `registrato_il`):
   * usabili come condizioni nelle Automations e come variabili nei template,
   * senza dover passare ogni volta un evento. Solo stringhe: è il formato
   * che Resend richiede per `properties`.
   */
  proprieta?: Record<string, string>;
}

/**
 * Aggiunge o aggiorna un contatto nella lista.
 *
 * `POST /contacts` risponde 200 anche se il contatto esiste già e ne aggiorna i
 * campi, quindi è idempotente e si può richiamare senza controllare prima.
 *
 * Le proprietà (`piano`, `registrato_il`, `prova_scade_il`) vanno create prima
 * su Resend (Audience → Properties): se una manca, Resend rifiuta tutta la
 * richiesta con 422 e si perderebbe anche il nome, che le Automations usano
 * per il saluto. In quel caso riproviamo senza proprietà.
 */
export async function sincronizzaContatto(contatto: ContattoAudience): Promise<void> {
  if (!sincronizzazioneAttiva()) return;
  /* Aggiornamento di sole proprietà (piano, prova…): `POST /contacts` creerebbe
     il contatto anche per chi non ha mai dato il consenso. Chi passa
     `disiscritto` sta invece registrando proprio la scelta, e va sempre. */
  if (contatto.disiscritto === undefined && !(await haConsensoNewsletter(contatto.email))) return;

  const [nome, ...resto] = (contatto.nome ?? '').trim().split(' ');
  const corpo = {
    email: contatto.email,
    first_name: nome || undefined,
    last_name: resto.join(' ') || undefined,
    unsubscribed: contatto.disiscritto,
  };
  try {
    await chiamata('POST', '/contacts', { ...corpo, properties: contatto.proprieta });
  } catch (errore) {
    if (!contatto.proprieta || !/properties do not exist/i.test(String(errore))) throw errore;
    console.error('[audience] proprietà mancanti su Resend, contatto salvato senza:', Object.keys(contatto.proprieta).join(', '));
    await chiamata('POST', '/contacts', corpo);
  }
}

/**
 * Manda un evento di prodotto a Resend: fa scattare le Automations la cui
 * trigger corrisponde a `evento` (nome esatto, es. `user.registered`).
 *
 * Il contatto non deve esistere ancora: se non c'è, Resend lo crea al volo
 * quando l'automazione parte. Nessuna chiamata separata a `sincronizzaContatto`
 * è quindi necessaria prima di questa.
 */
export async function inviaEvento(input: {
  evento: string;
  email: string;
  payload?: Record<string, unknown>;
}): Promise<void> {
  if (!sincronizzazioneAttiva()) return;
  if (!(await haConsensoNewsletter(input.email))) return;
  /* `lingua` va in ogni evento: le Automations scelgono con una Condition il
     template della lingua dell'utente (benvenuto, benvenuto-en, …). */
  const lingua = await linguaDi(input.email);
  await chiamata('POST', '/events/send', {
    event: input.evento,
    email: input.email,
    payload: { ...(input.payload ?? {}), lingua },
  });
}

/**
 * Come `inviaEvento`, ma non deve mai far fallire il flusso che lo genera
 * (registrazione, creazione di un QR, login…): un problema con Resend non
 * deve impedire l'azione vera dell'utente.
 */
export function inviaEventoSenzaBloccare(input: Parameters<typeof inviaEvento>[0]): void {
  inviaEvento(input).catch((errore) => {
    console.error(`[audience] evento "${input.evento}" non inviato:`, errore);
  });
}

/**
 * Segna un contatto come disiscritto su Resend, indirizzandolo per email.
 *
 * Non lo cancelliamo: se sparisse, un reinvio del modulo lo riporterebbe dentro
 * iscritto, e Resend perderebbe la traccia del "non scrivermi più".
 */
export async function disiscriviContatto(email: string): Promise<void> {
  if (!sincronizzazioneAttiva()) return;
  await chiamata('PATCH', `/contacts/${encodeURIComponent(email)}`, {
    unsubscribed: true,
  });
}

/**
 * Esegue la sincronizzazione senza far fallire l'operazione che l'ha chiesta.
 *
 * L'iscrizione di una persona non deve mai andare persa perché Resend è
 * irraggiungibile: il contatto è già salvato nel database e si potrà riallineare
 * con la sincronizzazione manuale dal pannello staff.
 */
export function sincronizzaInBackground(promessa: Promise<void>): void {
  promessa.catch((errore) => {
    console.error('[audience] sincronizzazione fallita:', errore);
  });
}
