'use client';

import { useEffect } from 'react';

/**
 * Ultima rete di sicurezza: un errore nel layout radice non ha nessun
 * `error.tsx` sopra di sé. Si segnala a Sentry e si mostra una pagina
 * minima con il pulsante per riprovare (qui i nostri componenti non sono
 * disponibili, perché è stato il layout stesso a rompersi).
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    /* Sentry si carica solo se serve: qui, a errore avvenuto. */
    void import('@sentry/nextjs').then((Sentry) => Sentry.captureException(error));
  }, [error]);

  return (
    <html lang="it">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0C1B29', color: '#fff', fontFamily: 'system-ui, sans-serif', padding: 24 }}>
        <main style={{ textAlign: 'center', maxWidth: 420 }}>
          <p style={{ color: '#FDB312', fontWeight: 800, letterSpacing: '.08em', fontSize: 12, textTransform: 'uppercase', margin: 0 }}>Qualcosa si è rotto</p>
          <h1 style={{ fontSize: 28, margin: '10px 0 8px', lineHeight: 1.2 }}>La pagina non si è caricata</h1>
          <p style={{ color: 'rgba(255,255,255,.7)', fontSize: 15, lineHeight: 1.5, margin: 0 }}>
            L’errore è stato registrato e ce ne occupiamo. Riprova tra un momento.
            {error.digest ? <><br /><span style={{ fontSize: 12, color: 'rgba(255,255,255,.45)' }}>Codice: {error.digest}</span></> : null}
          </p>
          <button type="button" onClick={reset} style={{ marginTop: 22, background: '#FDB312', color: '#0C1B29', border: 0, borderRadius: 999, padding: '12px 22px', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
            Riprova
          </button>
        </main>
      </body>
    </html>
  );
}
