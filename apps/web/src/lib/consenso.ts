/**
 * Consenso cookie, salvato nel browser di chi visita (localStorage).
 *
 * Oggi il sito usa solo cookie tecnici (sessione, stato OAuth): per legge
 * basterebbe l'informativa. Il banner esiste comunque perché il visitatore
 * sappia cosa c'è e perché, se un giorno si aggiungono statistiche, il
 * consenso sia già chiesto nel modo giusto: qualunque script di analisi va
 * caricato **solo** se `leggiConsenso()?.statistiche` è vero.
 */

export interface Consenso {
  necessari: true;
  statistiche: boolean;
  /** ISO, quando è stata fatta la scelta. */
  data: string;
  /** Versione dell'informativa: se cambia, il banner ricompare. */
  versione: number;
}

export const VERSIONE_CONSENSO = 1;
const CHIAVE = 'denqr-cookie';
export const EVENTO_CONSENSO = 'denqr:consenso';

export function leggiConsenso(): Consenso | null {
  try {
    const raw = window.localStorage.getItem(CHIAVE);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consenso;
    return c.versione === VERSIONE_CONSENSO ? c : null;
  } catch {
    return null;
  }
}

export function salvaConsenso(statistiche: boolean): Consenso {
  const c: Consenso = { necessari: true, statistiche, data: new Date().toISOString(), versione: VERSIONE_CONSENSO };
  try {
    window.localStorage.setItem(CHIAVE, JSON.stringify(c));
  } catch {
    /* modalità privata o storage bloccato: la scelta vale per la visita */
  }
  window.dispatchEvent(new CustomEvent(EVENTO_CONSENSO, { detail: c }));
  return c;
}

/** Riapre il banner (link "Preferenze cookie" nel footer). */
export const EVENTO_APRI_CONSENSO = 'denqr:consenso:apri';
export function apriPreferenzeCookie(): void {
  window.dispatchEvent(new Event(EVENTO_APRI_CONSENSO));
}
