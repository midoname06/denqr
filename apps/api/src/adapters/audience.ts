import { config } from '../config.js';

/**
 * Sincronizzazione della lista contatti su Resend (Audiences).
 *
 * Il database resta la fonte di verità: qui teniamo allineata la copia su
 * Resend, che serve solo a spedire le campagne (Broadcasts). Se un domani si
 * cambia provider, gli iscritti sono comunque tutti in `newsletter_subscribers`.
 *
 * Tutto è opzionale: senza `RESEND_AUDIENCE_ID` le funzioni non fanno nulla e
 * il sito continua a funzionare identico. Così il deploy non si rompe prima che
 * l'audience sia stata creata.
 */

const BASE = 'https://api.resend.com';

/** Vero quando la sincronizzazione è configurata e può essere tentata. */
export function audienceAttiva(): boolean {
  return Boolean(config.RESEND_AUDIENCE_ID && chiave());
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
  /** `true` = disiscritto: Resend lo esclude dalle campagne senza perderlo. */
  disiscritto?: boolean;
}

/**
 * Aggiunge o aggiorna un contatto nell'audience.
 *
 * Resend risponde 200 anche se il contatto esiste già, quindi è idempotente e
 * si può richiamare senza controllare prima.
 */
export async function sincronizzaContatto(contatto: ContattoAudience): Promise<void> {
  if (!audienceAttiva()) return;

  const [nome, ...resto] = (contatto.nome ?? '').trim().split(' ');
  await chiamata('POST', `/audiences/${config.RESEND_AUDIENCE_ID}/contacts`, {
    email: contatto.email,
    first_name: nome || undefined,
    last_name: resto.join(' ') || undefined,
    unsubscribed: contatto.disiscritto ?? false,
  });
}

/**
 * Segna un contatto come disiscritto su Resend.
 *
 * Non lo cancelliamo: se sparisse, un reinvio del modulo lo riporterebbe dentro
 * iscritto, e Resend perderebbe la traccia del "non scrivermi più".
 */
export async function disiscriviContatto(email: string): Promise<void> {
  if (!audienceAttiva()) return;
  await chiamata('PATCH', `/audiences/${config.RESEND_AUDIENCE_ID}/contacts/${encodeURIComponent(email)}`, {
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
