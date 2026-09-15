/**
 * "Torna dove eri": le pagine pubbliche annotano il percorso corrente, così
 * login, registrazione e conferma email riportano l'utente lì invece che
 * in dashboard. Solo percorsi interni (mai URL esterni).
 */
const CHIAVE = 'denqr.ritorno';
const VALIDITA_MS = 24 * 60 * 60 * 1000;

/** Pagine da cui non ha senso "tornare": auth, aree già private. */
const ESCLUSE = ['/login', '/registrati', '/password-dimenticata', '/reimposta-password', '/verifica-email', '/dashboard', '/admin'];

export function percorsoSicuro(valore: string | null | undefined): string | null {
  if (!valore || !valore.startsWith('/') || valore.startsWith('//')) return null;
  return valore;
}

/** Da chiamare a ogni navigazione sul sito pubblico. */
export function ricordaPagina(percorso: string): void {
  if (!percorsoSicuro(percorso) || ESCLUSE.some((p) => percorso.startsWith(p))) return;
  try {
    const record = JSON.stringify({ percorso, quando: Date.now() });
    window.sessionStorage.setItem(CHIAVE, record);
    // Anche in localStorage: il link di conferma email si apre in un'altra scheda.
    window.localStorage.setItem(CHIAVE, record);
  } catch {
    /* storage non disponibile */
  }
}

/** Ultima pagina pubblica visitata (prima questa scheda, poi le altre entro 24 ore). */
export function paginaDiRitorno(): string | null {
  try {
    for (const store of [window.sessionStorage, window.localStorage]) {
      const raw = store.getItem(CHIAVE);
      if (!raw) continue;
      const { percorso, quando } = JSON.parse(raw) as { percorso: string; quando: number };
      if (Date.now() - quando < VALIDITA_MS) return percorsoSicuro(percorso);
    }
  } catch {
    /* storage non disponibile */
  }
  return null;
}

/** Aggiunge `?next=` a un link di login/registrazione, se c'è dove tornare. */
export function conRitorno(base: string, next?: string | null): string {
  const dest = percorsoSicuro(next) ?? null;
  return dest ? `${base}?next=${encodeURIComponent(dest)}` : base;
}
