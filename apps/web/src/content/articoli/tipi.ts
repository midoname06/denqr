import type { ComponentType } from 'react';

/** Lingue in cui esistono le guide. Le altre (fr, de) rimandano all'italiano. */
export const LINGUE_GUIDE = ['it', 'en', 'es'] as const;
export type LinguaGuida = (typeof LINGUE_GUIDE)[number];

export const eLinguaGuida = (x: string): x is LinguaGuida => (LINGUE_GUIDE as readonly string[]).includes(x);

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
  testi: Record<LinguaGuida, TestiGuida>;
}

/** Una guida completa: dati più il corpo dell'articolo in ogni lingua. */
export interface Articolo extends DatiGuida {
  corpo: Record<LinguaGuida, ComponentType>;
}
