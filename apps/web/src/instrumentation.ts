import * as Sentry from '@sentry/nextjs';

/**
 * Sentry lato server di Next (rendering, route handler). Acceso solo con
 * `NEXT_PUBLIC_SENTRY_DSN`; senza, nessun report parte.
 */
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    release: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7),
    tracesSampleRate: 0,
    sendDefaultPii: false,
  });
}

export const onRequestError = Sentry.captureRequestError;
