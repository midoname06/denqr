import type { ComponentType } from 'react';

/** Un articolo della sezione Risorse. Il testo sta in `Corpo`, in italiano. */
export interface Articolo {
  /** Indirizzo: /risorse/<slug>. */
  slug: string;
  titolo: string;
  /** Per Google e le anteprime social: circa 150 caratteri. */
  descrizione: string;
  /** Data di pubblicazione, AAAA-MM-GG. */
  pubblicato: string;
  /** Data dell'ultima modifica sostanziale, AAAA-MM-GG; se manca vale `pubblicato`. */
  aggiornato?: string;
  /** Minuti di lettura, stimati. */
  minuti: number;
  Corpo: ComponentType;
  /** Domande in fondo all'articolo; finiscono anche nei dati strutturati. */
  domande: { question: string; answer: string }[];
  cta: { titolo: string; accento: string; testo: string; label: string; to: string };
}
