/**
 * Sentry nel browser: eccezioni React e promesse non gestite. Acceso solo
 * con `NEXT_PUBLIC_SENTRY_DSN`. Niente replay né tracing: solo gli errori,
 * e senza dati personali (IP mascherato lato Sentry, nessun cookie).
 *
 * Si carica a pagina finita (`import()` dopo il caricamento, quando il
 * browser è libero): il pacchetto pesa ~125 KB e prima finiva in ogni
 * pagina, rallentando il primo contenuto. Gli errori nei primi istanti
 * prima del caricamento non vengono segnalati.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  const avvia = () => {
    void import('@sentry/nextjs').then((Sentry) => {
      Sentry.init({
        dsn,
        environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
        tracesSampleRate: 0,
        sendDefaultPii: false,
        ignoreErrors: [
          // Rumore da estensioni e rete, non bug nostri.
          /ResizeObserver loop/,
          /Failed to fetch/,
          /Load failed/,
          /NetworkError/,
          /chrome-extension/,
        ],
      });
    });
  };
  const quandoLibero = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(avvia, { timeout: 4000 });
    else setTimeout(avvia, 2000);
  };
  if (document.readyState === 'complete') quandoLibero();
  else window.addEventListener('load', quandoLibero, { once: true });
}
