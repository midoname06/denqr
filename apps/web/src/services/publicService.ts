import { api } from '@/lib/api';

/** Modulo contatti e newsletter del sito pubblico: nessuna autenticazione. */

export interface ContactInput {
  nome: string;
  cognome?: string;
  email: string;
  telefono?: string;
  oggetto: string;
  messaggio: string;
  /** Campo trappola per i bot: deve restare vuoto. */
  website?: string;
}

/** Recapita il messaggio alla casella dello staff. */
export async function sendContactMessage(input: ContactInput): Promise<void> {
  await api('/api/v1/public/contact', { method: 'POST', body: input });
}

/** Iscrive l'indirizzo alla newsletter. */
export async function subscribeNewsletter(
  email: string,
  website?: string,
): Promise<void> {
  await api('/api/v1/public/newsletter', {
    method: 'POST',
    body: { email, website },
  });
}

export interface StatisticheSito {
  qr: number;
  scansioni: number;
}

/** QR Code creati e scansioni registrate (numeri veri, aggiornati ogni ora). */
export function getStatisticheSito(): Promise<StatisticheSito> {
  return api('/api/v1/public/statistiche');
}
