import type { FastifyInstance, FastifyReply } from 'fastify';
import { prisma } from '@qrv/db';
import { config, isProduction } from '../config.js';
import { allineaLinguaAccount, eLingua, percorsoNellaLingua } from '../lib/lingua.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';
import {
  SESSION_COOKIE,
  createSession,
  generateToken,
  safeEqual,
  sessionCookieOptions, issueVerificationToken,} from '../lib/auth.js';
import { AuditAction, audit } from '../lib/audit.js';
import { clientIp } from '../lib/http.js';
import { iscriviNewsletterSenzaBloccare } from '../lib/newsletter.js';
import { inviaEvento, inviaEventoSenzaBloccare } from '../adapters/audience.js';
import { uniqueSlug } from './auth.js';

/**
 * Accesso con Google (OAuth 2.0, flusso "authorization code").
 *
 *   GET /auth/google            → manda l'utente al consenso Google
 *   GET /auth/google/callback   → Google torna qui con `code`; da lì sessione
 *
 * Tre casi al ritorno, in ordine:
 *   1. account Google già collegato          → accesso
 *   2. esiste un utente con la stessa email  → collega e accedi
 *   3. nessuno dei due                        → crea utente + organizzazione
 *
 * L'email che arriva da Google è già verificata da loro: l'utente creato qui
 * nasce con `emailVerifiedAt` valorizzato e salta il muro di conferma.
 *
 * Gli errori non producono JSON: chi arriva qui è un browser che ha seguito
 * un redirect, quindi si torna alla pagina di login con `?errore=…`.
 */

const STATE_COOKIE = 'qrv_oauth_state';
const NEXT_COOKIE = 'qrv_oauth_next';
/** Lingua del sito da cui parte l'accesso con Google: vale per gli account nuovi. */
const LINGUA_COOKIE = 'qrv_oauth_lingua';
/** Consenso alla newsletter dato con la casella della pagina di registrazione. */
const NEWSLETTER_COOKIE = 'qrv_oauth_newsletter';

/** Solo percorsi interni: mai rimandare l'utente su un sito esterno. */
function percorsoSicuro(valore: unknown): string | null {
  return typeof valore === 'string' && valore.startsWith('/') && !valore.startsWith('//') && valore.length < 500 ? valore : null;
}
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

function redirectUri(): string {
  return `${config.API_URL}/api/v1/auth/google/callback`;
}

/** Torna al login con un errore, nella lingua da cui si era partiti. */
function tornaAlLogin(reply: FastifyReply, errore: string, lingua?: unknown): FastifyReply {
  return reply.redirect(`${config.APP_URL}${percorsoNellaLingua('/login', lingua)}?errore=${encodeURIComponent(errore)}`);
}

interface GoogleUserinfo {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function oauthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/google', async (request, reply) => {
    if (!config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET) {
      return tornaAlLogin(reply, 'google_non_configurato', (request.query as { lingua?: string }).lingua);
    }

    // "Torna dove eri": il percorso viaggia in un cookie, come lo stato.
    const next = percorsoSicuro((request.query as { next?: string }).next);
    if (next) {
      reply.setCookie(NEXT_COOKIE, next, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/api/v1/auth/google',
        maxAge: 600,
      });
    }

    const lingua = (request.query as { lingua?: string }).lingua;
    if (eLingua(lingua)) {
      reply.setCookie(LINGUA_COOKIE, lingua, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/api/v1/auth/google',
        maxAge: 600,
      });
    }

    if ((request.query as { newsletter?: string }).newsletter === '1') {
      reply.setCookie(NEWSLETTER_COOKIE, '1', {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/api/v1/auth/google',
        maxAge: 600,
      });
    }

    // Anti-CSRF: lo stato va in un cookie di 10 minuti e deve tornare
    // identico da Google, altrimenti qualcuno sta forzando il callback.
    const state = generateToken(24);
    reply.setCookie(STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/api/v1/auth/google',
      maxAge: 600,
    });

    const url = new URL(AUTH_URL);
    url.searchParams.set('client_id', config.GOOGLE_CLIENT_ID);
    url.searchParams.set('redirect_uri', redirectUri());
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', 'select_account');

    return reply.redirect(url.toString());
  });

  app.get('/google/callback', async (request, reply) => {
    const query = request.query as { code?: string; state?: string; error?: string };
    const atteso = request.cookies[STATE_COOKIE];
    const next = percorsoSicuro(request.cookies[NEXT_COOKIE]);
    /* Lingua del sito da cui si è partiti: il ritorno resta in quella (/en/…). */
    const lingua = request.cookies[LINGUA_COOKIE];
    const consensoNewsletter = request.cookies[NEWSLETTER_COOKIE] === '1';
    reply.clearCookie(NEWSLETTER_COOKIE, { path: '/api/v1/auth/google' });
    reply.clearCookie(STATE_COOKIE, { path: '/api/v1/auth/google' });
    reply.clearCookie(NEXT_COOKIE, { path: '/api/v1/auth/google' });
    reply.clearCookie(LINGUA_COOKIE, { path: '/api/v1/auth/google' });

    if (query.error) return tornaAlLogin(reply, 'google_rifiutato', lingua);
    if (!query.code || !query.state || !atteso || !safeEqual(query.state, atteso)) {
      return tornaAlLogin(reply, 'google_stato', lingua);
    }

    /* ---------------------------------------- code → token → profilo -- */
    let profilo: GoogleUserinfo;
    try {
      const tokenRes = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: query.code,
          client_id: config.GOOGLE_CLIENT_ID!,
          client_secret: config.GOOGLE_CLIENT_SECRET!,
          redirect_uri: redirectUri(),
          grant_type: 'authorization_code',
        }),
      });
      if (!tokenRes.ok) throw new Error(`token ${tokenRes.status}`);
      const token = (await tokenRes.json()) as { access_token?: string };
      if (!token.access_token) throw new Error('access_token assente');

      const infoRes = await fetch(USERINFO_URL, {
        headers: { authorization: `Bearer ${token.access_token}` },
      });
      if (!infoRes.ok) throw new Error(`userinfo ${infoRes.status}`);
      profilo = (await infoRes.json()) as GoogleUserinfo;
    } catch (errore) {
      request.log.error({ errore }, 'scambio token Google fallito');
      return tornaAlLogin(reply, 'google_token', lingua);
    }

    const email = profilo.email?.trim().toLowerCase();
    if (!email) return tornaAlLogin(reply, 'google_email', lingua);

    /* --------------------------------------------- trova o crea utente -- */
    const collegato = await prisma.oauthAccount.findUnique({
      where: { provider_providerUserId: { provider: 'google', providerUserId: profilo.sub } },
      include: { user: { include: { memberships: true } } },
    });

    let user = collegato?.user ?? null;
    /** Account appena creato: il sito lo conta come conversione Google Ads. */
    let nuovoAccount = false;

    if (!user) {
      const esistente = await prisma.user.findUnique({
        where: { email },
        include: { memberships: true },
      });

      if (esistente) {
        // Stessa email di un account già registrato con password: si collega
        // Google a quell'account. Google ha verificato l'email, quindi se
        // mancava la conferma la consideriamo fatta.
        await prisma.$transaction([
          prisma.oauthAccount.create({
            data: { userId: esistente.id, provider: 'google', providerUserId: profilo.sub },
          }),
          prisma.user.update({
            where: { id: esistente.id },
            data: {
              emailVerifiedAt: esistente.emailVerifiedAt ?? (profilo.email_verified ? new Date() : null),
              avatarUrl: esistente.avatarUrl ?? profilo.picture ?? null,
            },
          }),
        ]);
        user = esistente;
      } else {
        if (!(await leggiImpostazioni()).limiti.registrazioniAperte) return tornaAlLogin(reply, 'registrazioni_chiuse', lingua);
        const freePlan = await prisma.plan.findUnique({ where: { code: 'free' } });
        if (!freePlan) return tornaAlLogin(reply, 'piani_mancanti', lingua);

        const nome = profilo.name?.trim() || email.split('@')[0]!;
        const slug = await uniqueSlug(nome);

        // Stessa transazione della registrazione classica: mai un utente
        // senza organizzazione.
        nuovoAccount = true;
        user = await prisma.$transaction(async (tx) => {
          const creato = await tx.user.create({
            data: {
              email,
              name: nome,
              passwordHash: null,
              avatarUrl: profilo.picture ?? null,
              locale: eLingua(request.cookies[LINGUA_COOKIE]) ? request.cookies[LINGUA_COOKIE] : 'it',
              emailVerifiedAt: profilo.email_verified ? new Date() : null,
            },
          });
          const org = await tx.organization.create({
            data: { name: `Area di ${nome.split(' ')[0]}`, slug, ownerId: creato.id },
          });
          await tx.organizationMember.create({
            data: { orgId: org.id, userId: creato.id, role: 'owner' },
          });
          await tx.subscription.create({
            data: { orgId: org.id, planId: freePlan.id, status: 'active' },
          });
          await tx.oauthAccount.create({
            data: { userId: creato.id, provider: 'google', providerUserId: profilo.sub },
          });
          return tx.user.findUniqueOrThrow({
            where: { id: creato.id },
            include: { memberships: true },
          });
        });

        // Nuovo account: newsletter solo se ha spuntato la casella nella
        // pagina di registrazione (dal login con Google nessuna iscrizione).
        if (consensoNewsletter) {
          const emailNuovo = user.email;
          const nomeNuovo = user.name;
          iscriviNewsletterSenzaBloccare({
            email: emailNuovo,
            nome: nomeNuovo,
            source: 'google',
            ip: clientIp(request),
            proprieta: { piano: 'free', registrato_il: user.createdAt.toISOString().slice(0, 10) },
          },
          // Stesso evento della registrazione classica: fa partire la stessa
          // welcome series nelle Automations di Resend, dopo l'iscrizione.
          () => inviaEvento({
            evento: 'user.registered',
            email: emailNuovo,
            payload: { nome: nomeNuovo, piano: 'free', origine: 'google' },
          }));
        }
      }
    }

    if (user.suspendedAt) return tornaAlLogin(reply, 'sospeso', lingua);
    /* Accesso dal sito in un'altra lingua: la dashboard si apre in quella. */
    if (!nuovoAccount) await allineaLinguaAccount(user, request.cookies[LINGUA_COOKIE]);

    /* Con la verifica in due passaggi attiva, anche l'accesso Google si
       ferma al codice: si torna al login con il token di attesa. */
    if (user.totpEnabledAt && user.totpSecret) {
      const token = await issueVerificationToken({ userId: user.id, purpose: 'TOTP_LOGIN', ttlMinutes: 5 });
      const q = new URLSearchParams({ totp: token, ...(next ? { next } : {}) });
      return reply.redirect(`${config.APP_URL}${percorsoNellaLingua('/login', lingua)}?${q.toString()}`);
    }

    const orgId = user.memberships[0]?.orgId ?? null;
    const session = await createSession({
      userId: user.id,
      orgId,
      ip: clientIp(request),
      userAgent: request.headers['user-agent'],
    });

    reply.setCookie(SESSION_COOKIE, session.token, {
      ...sessionCookieOptions,
      expires: session.expiresAt,
    });

    void prisma.loginAttempt
      .create({
        data: {
          email: user.email,
          ip: clientIp(request),
          userAgent: (request.headers['user-agent'] ?? '').slice(0, 300) || null,
          riuscito: true,
          motivo: 'google',
        },
      })
      .catch(() => undefined);

    if (orgId) {
      await audit({ orgId, userId: user.id, action: AuditAction.LOGIN, ip: clientIp(request) });
    }
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    // Anche qui: alimenta il "Wait for Event" delle Automations di re-engagement.
    inviaEventoSenzaBloccare({ evento: 'login', email: user.email });

    const destinazione = percorsoNellaLingua(next ?? (user.isAdmin ? '/admin' : '/dashboard'), lingua);
    const segno = destinazione.includes('?') ? '&' : '?';
    return reply.redirect(`${config.APP_URL}${destinazione}${nuovoAccount ? `${segno}nuovo_account=1` : ''}`);
  });
}

