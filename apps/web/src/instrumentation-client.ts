import * as Sentry from '@sentry/nextjs';

/**
 * Sentry nel browser: eccezioni React e promesse non gestite. Acceso solo
 * con `NEXT_PUBLIC_SENTRY_DSN`. Niente replay né tracing: solo gli errori,
 * e senza dati personali (IP mascherato lato Sentry, nessun cookie).
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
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
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
