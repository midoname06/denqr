/**
 * Colore della card quando l'utente non ne sceglie uno: il verde scuro del
 * design system, non più l'indaco. Il builder lo scrive *esplicitamente* nei
 * dati (campo nascosto in `qrTypes`), così la pagina ospitata — che ha ancora
 * il suo fallback storico — riceve sempre questo valore e non diverge
 * dall'anteprima.
 */
export const DEFAULT_CARD_COLOR = '#163300';
/** Secondo colore proposto quando si attiva il gradiente: il lime. */
export const DEFAULT_CARD_GRADIENT = '#9FE870';

/** Neutri del biglietto: gli stessi della pagina ospitata. */
export const CARD_INK = '#0E0F0C';
export const CARD_MUTED = '#545651';
