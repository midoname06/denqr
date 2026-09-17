import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { TenantError } from '@qrv/db';
import { isProduction } from '../config.js';
import { segnalaErrore } from './sentry.js';

/**
 * Formato unico degli errori dell'API:
 *   { error: { code, message, details? } }
 * Il frontend mappa `code` sul messaggio localizzato e sulle azioni
 * (es. QUOTA_EXCEEDED apre l'upgrade modal).
 */
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    const chi = request.ctx;
    if (error instanceof AppError) {
      if (error.status >= 500) {
        request.log.error({ err: error }, error.message);
        segnalaErrore(error, { url: request.url, method: request.method, userId: chi?.userId, orgId: chi?.orgId });
      }
      return reply.status(error.status).send(error.toJSON());
    }

    if (error instanceof ZodError) {
      return reply.status(422).send({
        error: {
          code: ErrorCode.VALIDATION_FAILED,
          message: 'Alcuni campi non sono validi',
          details: error.flatten(),
        },
      });
    }

    if (error instanceof TenantError) {
      request.log.error({ err: error }, 'violazione isolamento tenant');
      segnalaErrore(error, { url: request.url, method: request.method, userId: chi?.userId, orgId: chi?.orgId, tag: 'tenant' });
      return reply.status(500).send({
        error: { code: ErrorCode.INTERNAL, message: 'Errore interno' },
      });
    }

    // Errori di validazione dello schema Fastify
    if ((error as { validation?: unknown }).validation) {
      return reply.status(422).send({
        error: {
          code: ErrorCode.VALIDATION_FAILED,
          message: 'Richiesta non valida',
          details: (error as { validation?: unknown }).validation,
        },
      });
    }

    if (error.statusCode === 429) {
      return reply.status(429).send({
        error: {
          code: ErrorCode.RATE_LIMITED,
          message: 'Troppe richieste: riprova fra qualche istante',
        },
      });
    }

    request.log.error({ err: error }, 'errore non gestito');
    if ((error.statusCode ?? 500) >= 500) {
      segnalaErrore(error, { url: request.url, method: request.method, userId: chi?.userId, orgId: chi?.orgId });
    }
    return reply.status(error.statusCode ?? 500).send({
      error: {
        code: ErrorCode.INTERNAL,
        message: isProduction ? 'Errore interno del server' : error.message,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: {
        code: ErrorCode.NOT_FOUND,
        message: `Rotta non trovata: ${request.method} ${request.url}`,
      },
    });
  });
}

/** Indirizzo IP del client tenendo conto dei proxy. */
export function clientIp(request: FastifyRequest): string {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0]!.trim();
  return request.ip;
}
