import * as Sentry from '@sentry/node';
import { config } from './config.js';

/** Sentry del redirect: acceso solo con `SENTRY_DSN`. Nessun cookie né header nei report. */
export const sentryAttivo = Boolean(config.SENTRY_DSN);

export function initSentry(): void {
  if (!sentryAttivo) return;
  Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    release: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7),
    tracesSampleRate: 0,
    sendDefaultPii: false,
    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) delete event.request.headers.cookie;
      }
      return event;
    },
  });
  process.on('unhandledRejection', (motivo) => Sentry.captureException(motivo));
}

export function segnalaErrore(error: unknown, extra?: Record<string, unknown>): void {
  if (!sentryAttivo) return;
  Sentry.withScope((scope) => {
    scope.setTag('servizio', 'redirect');
    if (extra) scope.setExtras(extra);
    Sentry.captureException(error);
  });
}
