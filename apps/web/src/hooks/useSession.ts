'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, type MeResponse } from '@/services/meService';
import { eLingua, linguaRicordata, percorsoInLingua } from '@/i18n/lingue';

/**
 * Login quando la sessione manca. La lingua è quella del link (`?lingua=en`,
 * per esempio da un'email), altrimenti quella del sito visitata per ultima;
 * con `?next=` si torna alla pagina della dashboard che si voleva aprire.
 */
function loginPerRitorno(): string {
  const url = new URL(window.location.href);
  const richiesta = url.searchParams.get('lingua');
  url.searchParams.delete('lingua');
  const lingua = eLingua(richiesta) ? richiesta : linguaRicordata();
  const pagina = url.pathname + url.search + url.hash;
  const torna = url.pathname.startsWith('/dashboard') ? pagina : null;
  const login = percorsoInLingua('/login', lingua);
  return torna ? `${login}?next=${encodeURIComponent(torna)}` : login;
}

const PROFILO_AGGIORNATO = 'denqr:profilo-aggiornato';

/** Avvisa tutte le sessioni aperte (menu, intestazioni) di rileggere `/me`. */
export function annunciaProfiloAggiornato(): void {
  window.dispatchEvent(new Event(PROFILO_AGGIORNATO));
}

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

/**
 * Sessione dell'utente.
 *
 * Interroga `GET /me` al montaggio. Distingue tre esiti:
 *
 * - **authenticated**: sessione valida, `me` popolato.
 * - **unauthenticated**: il server ha risposto 401. Solo qui, con
 *   `redirect: true`, si va a `/login`.
 * - **error**: rete giù, timeout o 5xx (es. API in riavvio su Railway). NON è
 *   un logout: la sessione può benissimo essere ancora valida. Riproviamo un
 *   paio di volte in silenzio e, se serve, restiamo dove siamo invece di
 *   buttare fuori l'utente. È il bug che faceva "disconnettere" navigando tra
 *   le sezioni.
 *
 * `redirect: false` legge lo stato senza forzare il redirect (navbar pubblica).
 */
export function useSession(options: { redirect?: boolean } = {}) {
  const { redirect = true } = options;
  const router = useRouter();
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [me, setMe] = useState<MeResponse | null>(null);
  const tentativi = useRef(0);

  const valuta = useCallback(
    async (permettiRetry: boolean): Promise<MeResponse | null> => {
      try {
        const res = await getCurrentUser();
        tentativi.current = 0;
        if (res) {
          setMe(res);
          setStatus('authenticated');
        } else {
          setMe(null);
          setStatus('unauthenticated');
          if (redirect) router.replace(loginPerRitorno());
        }
        return res;
      } catch {
        // Errore transitorio: riprova fino a 2 volte con backoff, poi
        // segnala 'error' senza toccare la sessione né reindirizzare.
        if (permettiRetry && tentativi.current < 2) {
          tentativi.current += 1;
          await new Promise((r) => setTimeout(r, 800 * tentativi.current));
          return valuta(true);
        }
        setStatus((prec) => (prec === 'authenticated' ? 'authenticated' : 'error'));
        return null;
      }
    },
    [redirect, router],
  );

  const refresh = useCallback(() => valuta(false), [valuta]);

  useEffect(() => {
    let attivo = true;
    void (async () => {
      if (!attivo) return;
      await valuta(true);
    })();
    return () => {
      attivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montaggio
  }, []);

  useEffect(() => {
    const rileggi = () => void valuta(false);
    window.addEventListener(PROFILO_AGGIORNATO, rileggi);
    return () => window.removeEventListener(PROFILO_AGGIORNATO, rileggi);
  }, [valuta]);

  return { status, me, refresh };
}
