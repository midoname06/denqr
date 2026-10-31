import type { ComponentType } from 'react';

/**
 * Lingue delle guide: ogni guida esiste in tutte e cinque.
 */
export const LINGUE_GUIDE = ['it', 'en', 'es', 'fr', 'de'] as const;
export type LinguaGuida = (typeof LINGUE_GUIDE)[number];
/** Un valore per lingua, obbligatorio in tutte e cinque. */
export type PerLingua<T> = Record<LinguaGuida, T>;

export const eLinguaGuida = (x: string): x is LinguaGuida => (LINGUE_GUIDE as readonly string[]).includes(x);

/** Lingue in cui esiste davvero questa guida. */
export const lingueDellaGuida = (g: { testi: PerLingua<unknown> }): LinguaGuida[] => LINGUE_GUIDE.filter((l) => Boolean(g.testi[l]));

/** Testi di una guida in una lingua (solo dati semplici: si possono importare anche nel client). */
export interface TestiGuida {
  titolo: string;
  /** Per Google e le anteprime social: circa 150 caratteri. */
  descrizione: string;
  /** Domande in fondo all'articolo; finiscono anche nei dati strutturati. */
  domande: { question: string; answer: string }[];
  cta: { titolo: string; accento: string; testo: string; label: string; to: string };
}

/** Dati di una guida, senza il testo dell'articolo. */
export interface DatiGuida {
  /** Indirizzo: /risorse/<slug>, uguale in tutte le lingue. */
  slug: string;
  /** Data di pubblicazione, AAAA-MM-GG. */
  pubblicato: string;
  /** Data dell'ultima modifica sostanziale, AAAA-MM-GG; se manca vale `pubblicato`. */
  aggiornato?: string;
  /** Minuti di lettura, stimati. */
  minuti: number;
  testi: PerLingua<TestiGuida>;
}

/** Una guida completa: dati più il corpo dell'articolo in ogni lingua. */
export interface Articolo extends DatiGuida {
  corpo: PerLingua<ComponentType>;
}
