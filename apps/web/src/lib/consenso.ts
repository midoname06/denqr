/**
 * Consenso cookie, salvato nel browser di chi visita (localStorage).
 *
 * Tre categorie: tecnici (sempre), statistiche (Google Analytics) e
 * marketing (Google Ads, `lib/googleAds.ts`). Ogni script di terze parti va
 * caricato **solo** se la sua categoria è vera in `leggiConsenso()`.
 */

export interface Consenso {
  necessari: true;
  statistiche: boolean;
  /** Google Ads: misura delle conversioni e pubblico per gli annunci. */
  marketing: boolean;
  /** ISO, quando è stata fatta la scelta. */
  data: string;
  /** Versione dell'informativa: se cambia, il banner ricompare. */
  versione: number;
}

/* 2: aggiunta la categoria marketing (Google Ads). 3: "Statistiche" ora vale per
   Google Analytics. Ogni volta il banner ricompare a tutti. */
export const VERSIONE_CONSENSO = 3;
export const CHIAVE_CONSENSO = 'denqr-cookie';
const CHIAVE = CHIAVE_CONSENSO;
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

export function salvaConsenso(scelte: { statistiche: boolean; marketing: boolean }): Consenso {
  const c: Consenso = { necessari: true, ...scelte, data: new Date().toISOString(), versione: VERSIONE_CONSENSO };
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
