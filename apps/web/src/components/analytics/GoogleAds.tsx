'use client';

import { useEffect } from 'react';
import { EVENTO_CONSENSO, leggiConsenso, type Consenso } from '@/lib/consenso';
import { caricaGoogleAds, revocaGoogleAds, segnalaConversione, svuotaConversioniInAttesa } from '@/lib/googleAds';

/**
 * Carica Google Ads quando c'è il consenso marketing (anche se arriva dopo,
 * dal banner) e lo ferma se viene tolto. Segnala anche la registrazione con
 * Google: l'API, dopo aver creato l'account, rimanda qui con `?nuovo_account=1`.
 * Le conversioni avvenute prima della scelta sul banner partono dopo, solo se
 * chi visita accetta il marketing.
 */
export function GoogleAds() {
  useEffect(() => {
    caricaGoogleAds();
    const aggiorna = (e: Event) => {
      const c = (e as CustomEvent<Consenso>).detail ?? leggiConsenso();
      if (c?.marketing) caricaGoogleAds();
      else revocaGoogleAds();
      svuotaConversioniInAttesa();
    };
    window.addEventListener(EVENTO_CONSENSO, aggiorna);

    const url = new URL(window.location.href);
    if (url.searchParams.get('nuovo_account') === '1') {
      segnalaConversione('registrazione');
      url.searchParams.delete('nuovo_account');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
    return () => window.removeEventListener(EVENTO_CONSENSO, aggiorna);
  }, []);
  return null;
}
