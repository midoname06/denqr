/**
 * Voti degli strumenti del sito (da 1 a 5 stelle), come "vota questo
 * generatore": un voto per browser e per strumento, modificabile. La media e
 * il numero di voti si vedono sulla pagina e, sopra una soglia, finiscono nei
 * dati strutturati (`aggregateRating`), così Google può mostrare le stelle.
 * Solo voti veri dei visitatori: niente valori di partenza o inventati.
 */

/** Pagine /genera/<slug> che si possono votare: i tipi attivi più le pagine PDF e foto. */
export const STRUMENTI_VALUTABILI = [
  'sito-web', 'wifi', 'vcard', 'menu', 'email', 'telefono', 'whatsapp', 'posizione', 'sms', 'app-store',
  'video', 'file', 'recensioni', 'evento', 'piu-links', 'instagram', 'facebook', 'testo', 'youtube', 'tiktok',
  'pinterest', 'linkedin', 'x-twitter', 'google-form', 'smart-url', 'pdf', 'immagine',
] as const;

export type StrumentoValutabile = (typeof STRUMENTI_VALUTABILI)[number];

export const eStrumentoValutabile = (x: string): x is StrumentoValutabile =>
  (STRUMENTI_VALUTABILI as readonly string[]).includes(x);

/** Da quanti voti la media si mostra sulla pagina. */
export const VOTI_MINIMI_VISIBILI = 3;
/** Da quanti voti la media va nei dati strutturati per Google (sempre visibile anche sulla pagina). */
export const VOTI_MINIMI_GOOGLE = 5;
/** Votanti diversi accettati dalla stessa rete per lo stesso strumento in 24 ore. */
export const VOTANTI_PER_RETE = 3;

export interface RiepilogoValutazione {
  /** Media con un decimale, da 1 a 5. */
  media: number;
  voti: number;
}

/** Media arrotondata a un decimale. */
export function mediaValutazione(somma: number, voti: number): number {
  return voti > 0 ? Math.round((somma / voti) * 10) / 10 : 0;
}
