import type { FastifyInstance, FastifyRequest } from 'fastify';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { AuditAction, audit } from '../lib/audit.js';
import { generateToken, hashToken, safeEqual } from '../lib/auth.js';
import { authenticate, ctx, requireRole, requireVerified } from '../lib/context.js';
import { config } from '../config.js';

/**
 * OAuth 2.0 come provider: un'app di terzi ("client") chiede a un utente
 * DenQr il permesso di agire su una sua organizzazione.
 *
 * Flusso: Authorization Code con PKCE (obbligatorio per i client senza
 * segreto, consigliato a tutti). I token sono opachi: `dqo_` (accesso, 1 ora)
 * e `dqr_` (refresh, 30 giorni); nel DB solo gli hash.
 */

export const SCOPES = ['read', 'write'] as const;
export const DESCRIZIONE_SCOPE: Record<(typeof SCOPES)[number], string> = {
  read: 'Leggere QR Code, cartelle e statistiche',
  write: 'Creare, modificare ed eliminare QR Code e cartelle',
};

export const PREFISSO_ACCESSO = 'dqo_';
const PREFISSO_REFRESH = 'dqr_';
const DURATA_CODICE_MS = 10 * 60_000;
const DURATA_ACCESSO_S = 3600;
const DURATA_REFRESH_S = 30 * 24 * 3600;

function parseScopes(raw: string | undefined): string[] {
  const richiesti = (raw ?? 'read').split(/[\s,]+/).filter(Boolean);
  const invalidi = richiesti.filter((s) => !(SCOPES as readonly string[]).includes(s));
  if (invalidi.length) throw new AppError(ErrorCode.VALIDATION_FAILED, `Scope non riconosciuti: ${invalidi.join(', ')}`);
  return [...new Set(richiesti)];
}

function urlAmmesso(client: { redirectUris: string[] }, redirectUri: string): boolean {
  return client.redirectUris.includes(redirectUri);
}

/** Errore in stile RFC 6749 sul token endpoint: `{ error, error_description }`. */
function erroreOauth(codice: string, descrizione: string, status = 400): AppError {
  return new AppError(ErrorCode.VALIDATION_FAILED, descrizione, { status, details: { error: codice } });
}

async function clientAttivo(clientId: string) {
  const client = await prisma.oauthClient.findUnique({ where: { clientId } });
  if (!client || client.revokedAt) throw erroreOauth('invalid_client', 'Applicazione sconosciuta o revocata', 401);
  return client;
}

/* ------------------------------------------------------------------------ *
 * Rotte pubbliche: token e revoca (chiamate dal server dell'app).
 * ------------------------------------------------------------------------ */
export async function oauthPublicRoutes(app: FastifyInstance): Promise<void> {
  app.post('/token', async (request, reply) => {
    const body = z
      .object({
        grant_type: z.enum(['authorization_code', 'refresh_token']),
        client_id: z.string().min(1),
        client_secret: z.string().optional(),
        code: z.string().optional(),
        redirect_uri: z.string().optional(),
        code_verifier: z.string().optional(),
        refresh_token: z.string().optional(),
      })
      .parse(request.body ?? {});

    const client = await clientAttivo(body.client_id);
    const segretoOk = body.client_secret ? safeEqual(client.clientSecretHash, hashToken(body.client_secret)) : false;

    if (body.grant_type === 'authorization_code') {
      if (!body.code || !body.redirect_uri) throw erroreOauth('invalid_request', 'code e redirect_uri sono obbligatori');
      const codice = await prisma.oauthAuthorizationCode.findUnique({ where: { codeHash: hashToken(body.code) } });
      if (!codice || codice.clientId !== client.id || codice.usedAt || codice.expiresAt < new Date()) {
        throw erroreOauth('invalid_grant', 'Codice non valido o scaduto');
      }
      if (codice.redirectUri !== body.redirect_uri) throw erroreOauth('invalid_grant', 'redirect_uri non corrisponde');

      if (codice.codeChallenge) {
        if (!body.code_verifier) throw erroreOauth('invalid_grant', 'code_verifier mancante');
        const atteso =
          codice.codeChallengeMethod === 'S256'
            ? createHash('sha256').update(body.code_verifier).digest('base64url')
            : body.code_verifier;
        if (!safeEqual(atteso, codice.codeChallenge)) throw erroreOauth('invalid_grant', 'code_verifier non valido');
      } else if (!segretoOk) {
        throw erroreOauth('invalid_client', 'client_secret non valido', 401);
      }

      await prisma.oauthAuthorizationCode.update({ where: { id: codice.id }, data: { usedAt: new Date() } });
      return reply.send(await emettiToken({ clientId: client.id, userId: codice.userId, orgId: codice.orgId, scopes: codice.scopes }));
    }

    // refresh_token
    if (!body.refresh_token?.startsWith(PREFISSO_REFRESH)) throw erroreOauth('invalid_grant', 'refresh_token mancante');
    const vecchio = await prisma.oauthToken.findUnique({ where: { refreshTokenHash: hashToken(body.refresh_token) } });
    if (!vecchio || vecchio.clientId !== client.id || vecchio.revokedAt || vecchio.refreshExpiresAt < new Date()) {
      throw erroreOauth('invalid_grant', 'refresh_token non valido o scaduto');
    }
    // Se l'app manda un segreto deve essere giusto; i client pubblici (PKCE)
    // rinnovano senza segreto, il refresh token è già legato a loro.
    if (body.client_secret && !segretoOk) throw erroreOauth('invalid_client', 'client_secret non valido', 401);
    // Rotazione: il vecchio refresh token muore, ne nasce uno nuovo.
    await prisma.oauthToken.update({ where: { id: vecchio.id }, data: { revokedAt: new Date() } });
    return reply.send(await emettiToken({ clientId: client.id, userId: vecchio.userId, orgId: vecchio.orgId, scopes: vecchio.scopes }));
  });

  app.post('/revoke', async (request) => {
    const body = z.object({ token: z.string().min(1), client_id: z.string().min(1) }).parse(request.body ?? {});
    const client = await clientAttivo(body.client_id);
    const hash = hashToken(body.token);
    await prisma.oauthToken.updateMany({
      where: { clientId: client.id, revokedAt: null, OR: [{ accessTokenHash: hash }, { refreshTokenHash: hash }] },
      data: { revokedAt: new Date() },
    });
    // RFC 7009: sempre 200, anche se il token non esisteva.
    return { ok: true };
  });
}

async function emettiToken(input: { clientId: string; userId: string; orgId: string; scopes: string[] }) {
  const accesso = `${PREFISSO_ACCESSO}${generateToken(32)}`;
  const refresh = `${PREFISSO_REFRESH}${generateToken(32)}`;
  await prisma.oauthToken.create({
    data: {
      clientId: input.clientId,
      userId: input.userId,
      orgId: input.orgId,
      scopes: input.scopes,
      accessTokenHash: hashToken(accesso),
      refreshTokenHash: hashToken(refresh),
      accessExpiresAt: new Date(Date.now() + DURATA_ACCESSO_S * 1000),
      refreshExpiresAt: new Date(Date.now() + DURATA_REFRESH_S * 1000),
    },
  });
  return {
    access_token: accesso,
    token_type: 'Bearer',
    expires_in: DURATA_ACCESSO_S,
    refresh_token: refresh,
    scope: input.scopes.join(' '),
  };
}

/* ------------------------------------------------------------------------ *
 * Rotte con sessione: schermata di consenso, app registrate, app collegate.
 * ------------------------------------------------------------------------ */
export async function oauthUserRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireVerified);

  /** Dati per la schermata "L'app X chiede accesso": nome, scope, organizzazioni. */
  app.get('/authorize', async (request) => {
    const context = ctx(request);
    soloSessione(request);
    const q = z
      .object({ client_id: z.string().min(1), redirect_uri: z.string().url(), scope: z.string().optional() })
      .parse(request.query);
    const client = await clientAttivo(q.client_id);
    if (!urlAmmesso(client, q.redirect_uri)) throw erroreOauth('invalid_request', 'redirect_uri non registrato per questa app');
    const scopes = parseScopes(q.scope).filter((s) => client.scopes.includes(s));
    if (scopes.length === 0) throw erroreOauth('invalid_scope', 'L’app non ha diritto a nessuno degli scope richiesti');

    const memberships = await prisma.organizationMember.findMany({
      where: { userId: context.userId, role: { in: ['owner', 'admin'] } },
      include: { organization: { select: { id: true, name: true } } },
    });
    const consensi = await prisma.oauthConsent.findMany({ where: { clientId: client.id, userId: context.userId } });
    return {
      app: { name: client.name, description: client.description, websiteUrl: client.websiteUrl },
      scopes: scopes.map((s) => ({ id: s, descrizione: DESCRIZIONE_SCOPE[s as keyof typeof DESCRIZIONE_SCOPE] })),
      organizzazioni: memberships.map((m) => ({
        id: m.organization.id,
        name: m.organization.name,
        giaAutorizzata: consensi.some((c) => c.orgId === m.orgId && scopes.every((s) => c.scopes.includes(s))),
      })),
    };
  });

  /** L'utente approva: si emette il codice e si torna all'app. */
  app.post('/authorize', async (request) => {
    const context = ctx(request);
    soloSessione(request);
    const body = z
      .object({
        client_id: z.string().min(1),
        redirect_uri: z.string().url(),
        scope: z.string().optional(),
        state: z.string().max(500).optional(),
        code_challenge: z.string().max(200).optional(),
        code_challenge_method: z.enum(['S256', 'plain']).optional(),
        org_id: z.string().min(1),
      })
      .parse(request.body);
    const client = await clientAttivo(body.client_id);
    if (!urlAmmesso(client, body.redirect_uri)) throw erroreOauth('invalid_request', 'redirect_uri non registrato per questa app');
    const scopes = parseScopes(body.scope).filter((s) => client.scopes.includes(s));
    if (scopes.length === 0) throw erroreOauth('invalid_scope', 'Nessuno scope valido');

    const membership = await prisma.organizationMember.findFirst({
      where: { userId: context.userId, orgId: body.org_id, role: { in: ['owner', 'admin'] } },
    });
    if (!membership) throw new AppError(ErrorCode.FORBIDDEN, 'Puoi autorizzare solo le organizzazioni di cui sei proprietario o admin');

    const codice = `dqc_${generateToken(32)}`;
    await prisma.$transaction([
      prisma.oauthAuthorizationCode.create({
        data: {
          codeHash: hashToken(codice),
          clientId: client.id,
          userId: context.userId,
          orgId: body.org_id,
          scopes,
          redirectUri: body.redirect_uri,
          codeChallenge: body.code_challenge ?? null,
          codeChallengeMethod: body.code_challenge ? (body.code_challenge_method ?? 'plain') : null,
          expiresAt: new Date(Date.now() + DURATA_CODICE_MS),
        },
      }),
      prisma.oauthConsent.upsert({
        where: { clientId_userId_orgId: { clientId: client.id, userId: context.userId, orgId: body.org_id } },
        create: { clientId: client.id, userId: context.userId, orgId: body.org_id, scopes },
        update: { scopes: { set: scopes } },
      }),
    ]);
    await audit({ orgId: body.org_id, userId: context.userId, action: AuditAction.OAUTH_GRANTED, targetType: 'oauth_client', targetId: client.id, metadata: { app: client.name, scopes } });

    const url = new URL(body.redirect_uri);
    url.searchParams.set('code', codice);
    if (body.state) url.searchParams.set('state', body.state);
    return { redirect: url.toString() };
  });

  /** App a cui l'utente ha dato accesso (per ogni organizzazione). */
  app.get('/connected', async (request) => {
    const context = ctx(request);
    soloSessione(request);
    const consensi = await prisma.oauthConsent.findMany({
      where: { userId: context.userId, orgId: context.orgId },
      include: { client: { select: { id: true, name: true, description: true, websiteUrl: true, revokedAt: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const ultimi = await prisma.oauthToken.groupBy({
      by: ['clientId'],
      where: { userId: context.userId, orgId: context.orgId, revokedAt: null },
      _max: { lastUsedAt: true },
    });
    return {
      app: consensi.map((c) => ({
        id: c.client.id,
        name: c.client.name,
        description: c.client.description,
        websiteUrl: c.client.websiteUrl,
        scopes: c.scopes,
        autorizzataIl: c.createdAt.toISOString(),
        ultimoUso: ultimi.find((u) => u.clientId === c.clientId)?._max.lastUsedAt?.toISOString() ?? null,
      })),
    };
  });

  app.delete('/connected/:clientId', async (request) => {
    const context = ctx(request);
    soloSessione(request);
    const { clientId } = z.object({ clientId: z.string() }).parse(request.params);
    await prisma.$transaction([
      prisma.oauthToken.updateMany({ where: { clientId, userId: context.userId, orgId: context.orgId, revokedAt: null }, data: { revokedAt: new Date() } }),
      prisma.oauthConsent.deleteMany({ where: { clientId, userId: context.userId, orgId: context.orgId } }),
    ]);
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.OAUTH_REVOKED, targetType: 'oauth_client', targetId: clientId });
    return { ok: true };
  });

  /* ------------------------------------------------- le mie app (dev) -- */

  const clientSelect = {
    id: true, name: true, description: true, websiteUrl: true, clientId: true, redirectUris: true, scopes: true, revokedAt: true, createdAt: true,
  } as const;

  app.get('/apps', async (request) => {
    const context = ctx(request);
    soloSessione(request);
    const apps = await context.db.oauthClient.findMany({ orderBy: { createdAt: 'desc' }, select: clientSelect });
    const utenti = await prisma.oauthConsent.groupBy({ by: ['clientId'], where: { clientId: { in: apps.map((a) => a.id) } }, _count: { _all: true } });
    return { apps: apps.map((a) => ({ ...a, utenti: utenti.find((u) => u.clientId === a.id)?._count._all ?? 0 })) };
  });

  const appSchema = z.object({
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().max(200).optional(),
    websiteUrl: z.string().trim().url().max(300).optional(),
    redirectUris: z.array(z.string().trim().url().max(500)).min(1).max(10),
    scopes: z.array(z.enum(SCOPES)).min(1),
  });

  app.post('/apps', async (request) => {
    const context = requireRole(request, 'admin');
    soloSessione(request);
    context.entitlements.assertFeature('api');
    const input = appSchema.parse(request.body);
    for (const u of input.redirectUris) validaRedirect(u);
    const quante = await context.db.oauthClient.count({ where: { revokedAt: null } });
    if (quante >= 5) throw new AppError(ErrorCode.QUOTA_EXCEEDED, 'Massimo 5 app OAuth per organizzazione');

    const clientId = `dqapp_${randomBytes(12).toString('base64url')}`;
    const clientSecret = `dqs_${generateToken(32)}`;
    const riga = await context.db.oauthClient.create({
      data: {
        orgId: context.orgId,
        name: input.name,
        description: input.description,
        websiteUrl: input.websiteUrl,
        clientId,
        clientSecretHash: hashToken(clientSecret),
        redirectUris: [...new Set(input.redirectUris)],
        scopes: [...new Set(input.scopes)],
        createdBy: context.userId,
      },
      select: clientSelect,
    });
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.OAUTH_APP_CREATED, targetType: 'oauth_client', targetId: riga.id, metadata: { name: input.name } });
    // Il segreto in chiaro esiste solo in questa risposta.
    return { ...riga, utenti: 0, clientSecret };
  });

  app.patch('/apps/:id', async (request) => {
    const context = requireRole(request, 'admin');
    soloSessione(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const input = appSchema.partial().parse(request.body);
    if (input.redirectUris) for (const u of input.redirectUris) validaRedirect(u);
    const esiste = await context.db.oauthClient.findFirst({ where: { id } });
    if (!esiste) throw new AppError(ErrorCode.NOT_FOUND, 'App non trovata');
    const riga = await prisma.oauthClient.update({
      where: { id: esiste.id },
      data: {
        ...input,
        ...(input.redirectUris ? { redirectUris: [...new Set(input.redirectUris)] } : {}),
        ...(input.scopes ? { scopes: [...new Set(input.scopes)] } : {}),
      },
      select: clientSelect,
    });
    return riga;
  });

  /** Nuovo segreto: il vecchio smette di funzionare subito. */
  app.post('/apps/:id/secret', async (request) => {
    const context = requireRole(request, 'admin');
    soloSessione(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const esiste = await context.db.oauthClient.findFirst({ where: { id } });
    if (!esiste) throw new AppError(ErrorCode.NOT_FOUND, 'App non trovata');
    const clientSecret = `dqs_${generateToken(32)}`;
    await prisma.oauthClient.update({ where: { id: esiste.id }, data: { clientSecretHash: hashToken(clientSecret) } });
    return { clientSecret };
  });

  app.delete('/apps/:id', async (request) => {
    const context = requireRole(request, 'admin');
    soloSessione(request);
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const esiste = await context.db.oauthClient.findFirst({ where: { id } });
    if (!esiste) throw new AppError(ErrorCode.NOT_FOUND, 'App non trovata');
    await prisma.$transaction([
      prisma.oauthClient.update({ where: { id: esiste.id }, data: { revokedAt: new Date() } }),
      prisma.oauthToken.updateMany({ where: { clientId: esiste.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    await audit({ orgId: context.orgId, userId: context.userId, action: AuditAction.OAUTH_APP_DELETED, targetType: 'oauth_client', targetId: id, metadata: { name: esiste.name } });
    return { ok: true };
  });
}

/** Le rotte di consenso e gestione app sono solo per il browser, non per chiavi o token. */
function soloSessione(request: FastifyRequest): void {
  const c = ctx(request);
  if (c.apiKey || c.oauth) throw new AppError(ErrorCode.FORBIDDEN, 'Questa rotta non è disponibile con una chiave API o un token OAuth');
}

function validaRedirect(url: string): void {
  const u = new URL(url);
  const locale = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  if (u.protocol !== 'https:' && !(locale && u.protocol === 'http:')) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, `Il redirect URI deve essere https (http solo su localhost): ${url}`);
  }
  if (u.hash) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il redirect URI non può avere un frammento (#)');
  if (u.origin === new URL(config.APP_URL).origin) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 'Il redirect URI non può puntare a DenQr');
  }
}
