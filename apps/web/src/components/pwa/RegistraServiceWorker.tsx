'use client';

import { useEffect } from 'react';

/**
 * Registra `public/sw.js` (pagina "Sei offline"). Solo in produzione: in
 * sviluppo un service worker attivo confonde il ricaricamento a caldo.
 */
export function RegistraServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const registra = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
    if (document.readyState === 'complete') registra();
    else window.addEventListener('load', registra, { once: true });
  }, []);
  return null;
}
