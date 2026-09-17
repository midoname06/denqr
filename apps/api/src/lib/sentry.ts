import * as Sentry from '@sentry/node';
import { config, isProduction } from '../config.js';

/**
 * Monitoraggio errori (Sentry). Si accende solo con `SENTRY_DSN`: senza,
 * ogni funzione qui è un no-op e resta il log di Fastify come prima.
 *
 * Si mandano solo gli errori che non ci aspettavamo (5xx non `AppError`,
 * violazioni tenant, promesse non gestite, job falliti): un 401 o un campo
 * non valido non sono incidenti e non devono fare rumore.
 */
export const sentryAttivo = Boolean(config.SENTRY_DSN);

export function initSentry(): void {
  if (!sentryAttivo) return;
  Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: isProduction ? 'production' : 'development',
    release: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7),
    tracesSampleRate: 0,
    sendDefaultPii: false,
    beforeSend(event) {
      // Mai cookie né header di autenticazione nei report.
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) {
          delete event.request.headers.cookie;
          delete event.request.headers.authorization;
        }
      }
      return event;
    },
  });

  process.on('unhandledRejection', (motivo) => {
    Sentry.captureException(motivo);
  });
}

export function segnalaErrore(
  error: unknown,
  contesto?: { url?: string; method?: string; userId?: string | null; orgId?: string | null; tag?: string },
): void {
  if (!sentryAttivo) return;
  Sentry.withScope((scope) => {
    if (contesto?.userId) scope.setUser({ id: contesto.userId });
    if (contesto?.orgId) scope.setTag('org', contesto.orgId);
    if (contesto?.tag) scope.setTag('area', contesto.tag);
    if (contesto?.url) scope.setExtra('url', contesto.url);
    if (contesto?.method) scope.setExtra('method', contesto.method);
    Sentry.captureException(error);
  });
}
