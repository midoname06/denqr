'use client';

import { useEffect } from 'react';
import { EVENTO_CONSENSO } from '@/lib/consenso';
import { aggiornaGoogle, segnalaConversione, svuotaConversioniInAttesa } from '@/lib/googleAds';

/**
 * Carica Google Analytics e Google Ads secondo il consenso del banner (anche
 * se arriva dopo) e li ferma se viene tolto. Segnala anche la registrazione con
 * Google: l'API, dopo aver creato l'account, rimanda qui con `?nuovo_account=1`.
 * Le conversioni avvenute prima della scelta sul banner partono dopo, solo se
 * chi visita accetta il marketing.
 */
export function GoogleAds() {
  useEffect(() => {
    aggiornaGoogle();
    const aggiorna = () => {
      aggiornaGoogle();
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
