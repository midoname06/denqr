import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { LINGUE, allineaLinguaAccount } from '../lib/lingua.js';
import { AppError, ErrorCode } from '@qrv/core';
import { prisma } from '@qrv/db';
import { config } from '../config.js';
import {
  SESSION_COOKIE,
  consumeVerificationToken,
  createSession,
  destroyAllSessions,
  destroySession,
  hashPassword,
  issueVerificationToken,
  passwordPolicy,
  sessionCookieOptions,
  verifyPassword,
  hashToken,
} from '../lib/auth.js';
import { authenticate, ctx } from '../lib/context.js';
import { emails } from '../lib/emails.js';
import { iscriviNewsletterSenzaBloccare } from '../lib/newsletter.js';
import { inviaEvento, inviaEventoSenzaBloccare } from '../adapters/audience.js';
import { AuditAction, audit } from '../lib/audit.js';
import { clientIp } from '../lib/http.js';
import { leggiImpostazioni } from '../lib/impostazioni.js';
import {
  cifraSegreto,
  decifraSegreto,
  generaCodiciRecupero,
  generaSegretoTotp,
  hashCodiceRecupero,
  otpauthUrl,
  verificaTotp,
} from '../lib/totp.js';
import { buildMatrix, renderSvg, DEFAULT_DESIGN } from '@qrv/core';

/**
 * L'invio email non deve mai far fallire il flusso di autenticazione: se il
 * provider SMTP è irraggiungibile o mal configurato, l'utente ottiene comunque
 * l'account (e può usare "resend-verification"). L'errore resta nei log.
 */
function inviaEmail(promise: Promise<void>): void {
  promise.catch((error) => {
    console.error('[email] invio fallito:', error);
  });
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Inserisci il tuo nome').max(80),
  email: z.string().trim().toLowerCase().email('Indirizzo email non valido'),
  password: z.string().min(8),
  organizationName: z.string().trim().min(2).max(80).optional(),
  /** Lingua del sito da cui ci si registra: email e dashboard in quella lingua. */
  lingua: z.enum(LINGUE).optional(),
  /** Casella "voglio ricevere novità" del modulo: senza, nessuna iscrizione (GDPR). */
  newsletter: z.boolean().optional().default(false),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  /** Lingua del sito da cui si accede: la dashboard si apre in quella. */
  lingua: z.enum(LINGUE).optional(),
});

/** Slug leggibile e univoco per l'organizzazione. */
export async function uniqueSlug(base: string): Promise<string> {
  const root =
    base
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'workspace';

  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const exists = await prisma.organization.findUnique({ where: { slug: candidate } });
    if (!exists) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  /* ------------------------------------------------------- registrazione -- */
  app.post('/register', async (request, reply) => {
    const input = registerSchema.parse(request.body);

    // Impostazioni → "Registrazioni aperte": lo staff può chiudere le iscrizioni.
    if (!(await leggiImpostazioni()).limiti.registrazioniAperte) {
      throw new AppError(ErrorCode.FORBIDDEN, 'Le registrazioni sono momentaneamente chiuse');
    }

    const policyError = passwordPolicy.check(input.password);
    if (policyError) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, policyError, {
        details: { field: 'password' },
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new AppError(ErrorCode.EMAIL_TAKEN, 'Esiste già un account con questa email');
    }

    const freePlan = await prisma.plan.findUnique({ where: { code: 'free' } });
    if (!freePlan) {
      throw new AppError(ErrorCode.INTERNAL, 'Piani non configurati: esegui `pnpm db:seed`');
    }

    const slug = await uniqueSlug(input.organizationName ?? input.name);

    // Utente, organizzazione, membership e sottoscrizione Free in un'unica
    // transazione: non deve mai restare un utente senza workspace.
    const { user, org } = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          name: input.name,
          passwordHash: await hashPassword(input.password),
          locale: input.lingua ?? 'it',
        },
      });

      const org = await tx.organization.create({
        data: {
          name: input.organizationName ?? `Area di ${input.name.split(' ')[0]}`,
          slug,
          ownerId: user.id,
        },
      });

      await tx.organizationMember.create({
        data: { orgId: org.id, userId: user.id, role: 'owner' },
      });

      await tx.subscription.create({
        data: { orgId: org.id, planId: freePlan.id, status: 'active' },
      });

      return { user, org };
    });

    const token = await issueVerificationToken({
      userId: user.id,
      purpose: 'EMAIL_VERIFICATION',
      ttlMinutes: 60 * 24,
    });
    inviaEmail(emails.verifyEmail(user.email, user.name, token));

    // Newsletter e welcome series di Resend solo con la casella spuntata:
    // senza consenso esplicito niente email promozionali (GDPR, art. 130
    // Codice privacy). Le email di servizio (conferma, password) partono
    // comunque, dal mailer dell'app.
    if (input.newsletter) {
      iscriviNewsletterSenzaBloccare({
        email: user.email,
        nome: user.name,
        source: 'registrazione',
        ip: clientIp(request),
        proprieta: { piano: 'free', registrato_il: user.createdAt.toISOString().slice(0, 10) },
      },
      // Evento di prodotto per le Automations di Resend (welcome series, "non
      // hai ancora creato un QR"…): vedi la memoria email-lifecycle-strada-b
      // per i nomi degli eventi e come collegarli a una sequenza nel dashboard.
      // Parte dopo l'iscrizione, quando il contatto ha già il nome.
      () => inviaEvento({
        evento: 'user.registered',
        email: user.email,
        payload: { nome: user.name, piano: 'free', organizzazione: org.name },
      }));
    }

    const session = await createSession({
      userId: user.id,
      orgId: org.id,
      ip: clientIp(request),
      userAgent: request.headers['user-agent'],
    });

    reply.setCookie(SESSION_COOKIE, session.token, {
      ...sessionCookieOptions,
      expires: session.expiresAt,
    });

    await audit({
      orgId: org.id,
      userId: user.id,
      action: AuditAction.LOGIN,
      ip: clientIp(request),
    });

    return reply.status(201).send({
      user: { id: user.id, email: user.email, name: user.name, emailVerified: false },
      organization: { id: org.id, name: org.name, slug: org.slug },
    });
  });

  /* -------------------------------------------------------------- login -- */
  app.post('/login', async (request, reply) => {
    const input = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { memberships: true },
    });

    // Messaggio identico in entrambi i casi: non riveliamo se l'email esiste.
    const invalid = new AppError(
      ErrorCode.INVALID_CREDENTIALS,
      'Email o password non corretti',
    );

    const tentativo = (riuscito: boolean, motivo?: string) =>
      registraTentativo({
        email: input.email,
        ip: clientIp(request),
        userAgent: request.headers['user-agent'],
        riuscito,
        motivo,
      });

    if (!user?.passwordHash) {
      tentativo(false, 'utente_inesistente');
      throw invalid;
    }
    if (!(await verifyPassword(user.passwordHash, input.password))) {
      tentativo(false, 'password_errata');
      throw invalid;
    }

    // Il controllo sospensione va DOPO la verifica della password: altrimenti
    // rivelerebbe quali indirizzi esistono a chi prova password a caso.
    if (user.suspendedAt) {
      tentativo(false, 'sospeso');
      throw new AppError(
        ErrorCode.FORBIDDEN,
        'Questo account è stato sospeso. Contatta l’assistenza.',
      );
    }
    await allineaLinguaAccount(user, input.lingua);

    /* Secondo fattore: password giusta ma niente sessione. Si emette un
       token di 5 minuti che vale solo per `/login/totp`; è quello che il
       browser rimanda insieme al codice dell'app di autenticazione. */
    if (user.totpEnabledAt && user.totpSecret) {
      const token = await issueVerificationToken({ userId: user.id, purpose: 'TOTP_LOGIN', ttlMinutes: 5 });
      tentativo(true, 'password_ok_attesa_totp');
      return { totpRequired: true as const, token };
    }
    tentativo(true);

    const orgId = user.memberships[0]?.orgId ?? null;

    const session = await createSession({
      userId: user.id,
      orgId,
      ip: clientIp(request),
      userAgent: request.headers['user-agent'],
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    reply.setCookie(SESSION_COOKIE, session.token, {
      ...sessionCookieOptions,
      expires: session.expiresAt,
    });

    if (orgId) {
      await audit({
        orgId,
        userId: user.id,
        action: AuditAction.LOGIN,
        ip: clientIp(request),
      });
    }

    // Abilita il pattern "Wait for Event" nelle Automations di Resend: una
    // sequenza di re-engagement può partire da user.registered e aspettare
    // un evento login con un limite di tempo, senza bisogno di un cron qui.
    inviaEventoSenzaBloccare({ evento: 'login', email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: Boolean(user.emailVerifiedAt),
      },
    };
  });

  /* ------------------------------------------------------------- logout -- */
  /** Secondo passo del login: token di attesa + codice TOTP (o di recupero). */
  app.post('/login/totp', async (request, reply) => {
    const input = z.object({ token: z.string().min(10), code: z.string().trim().min(6).max(12) }).parse(request.body);
    const record = await prisma.verificationToken.findUnique({ where: { tokenHash: hashToken(input.token) } });
    if (!record || record.purpose !== 'TOTP_LOGIN' || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError(ErrorCode.TOKEN_INVALID, 'Sessione di accesso scaduta: ripeti il login');
    }
    const user = await prisma.user.findUniqueOrThrow({ where: { id: record.userId }, include: { memberships: true } });
    if (!user.totpSecret || !user.totpEnabledAt) throw new AppError(ErrorCode.TOKEN_INVALID, 'Ripeti il login');

    const tentativo = (riuscito: boolean, motivo?: string) =>
      registraTentativo({ email: user.email, ip: clientIp(request), userAgent: request.headers['user-agent'], riuscito, motivo });

    let ok = verificaTotp(decifraSegreto(user.totpSecret), input.code);
    if (!ok) {
      // Codice di recupero: monouso, si consuma.
      const h = hashCodiceRecupero(input.code);
      if (user.recoveryCodes.includes(h)) {
        ok = true;
        await prisma.user.update({ where: { id: user.id }, data: { recoveryCodes: { set: user.recoveryCodes.filter((c) => c !== h) } } });
      }
    }
    if (!ok) {
      tentativo(false, 'totp_errato');
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Codice non valido');
    }
    await prisma.verificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    tentativo(true);

    const orgId = user.memberships[0]?.orgId ?? null;
    const session = await createSession({ userId: user.id, orgId, ip: clientIp(request), userAgent: request.headers['user-agent'] });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    reply.setCookie(SESSION_COOKIE, session.token, { ...sessionCookieOptions, expires: session.expiresAt });
    if (orgId) await audit({ orgId, userId: user.id, action: AuditAction.LOGIN, ip: clientIp(request) });
    inviaEventoSenzaBloccare({ evento: 'login', email: user.email });
    return { user: { id: user.id, email: user.email, name: user.name, emailVerified: Boolean(user.emailVerifiedAt) } };
  });

  app.post('/logout', async (request, reply) => {
    const token = request.cookies[SESSION_COOKIE];
    if (token) await destroySession(token);
    reply.clearCookie(SESSION_COOKIE, sessionCookieOptions);
    return { ok: true };
  });

  /* --------------------------------------------------- verifica email -- */
  app.post('/verify-email', async (request) => {
    const { token } = z.object({ token: z.string().min(10) }).parse(request.body);
    const userId = await consumeVerificationToken(token, 'EMAIL_VERIFICATION');

    const user = await prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: new Date() },
    });

    inviaEmail(emails.welcome(user.email, user.name));
    inviaEventoSenzaBloccare({ evento: 'email.verified', email: user.email, payload: { nome: user.name } });
    return { ok: true };
  });

  app.post('/resend-verification', { preHandler: authenticate }, async (request) => {
    const context = ctx(request);
    if (context.emailVerified) return { ok: true, alreadyVerified: true };

    const token = await issueVerificationToken({
      userId: context.userId,
      purpose: 'EMAIL_VERIFICATION',
      ttlMinutes: 60 * 24,
    });
    inviaEmail(emails.verifyEmail(context.email, context.name, token));
    return { ok: true };
  });

  /* ------------------------------------------------------ reset password -- */
  app.post('/forgot-password', async (request) => {
    const { email } = z
      .object({ email: z.string().trim().toLowerCase().email() })
      .parse(request.body);

    const user = await prisma.user.findUnique({ where: { email } });

    // Rispondiamo sempre ok: non riveliamo quali indirizzi sono registrati.
    if (user) {
      const token = await issueVerificationToken({
        userId: user.id,
        purpose: 'PASSWORD_RESET',
        ttlMinutes: 60,
      });
      inviaEmail(emails.resetPassword(user.email, user.name, token));
    }

    return { ok: true };
  });

  app.post('/reset-password', async (request) => {
    const { token, password } = z
      .object({ token: z.string().min(10), password: z.string().min(8) })
      .parse(request.body);

    const policyError = passwordPolicy.check(password);
    if (policyError) throw new AppError(ErrorCode.VALIDATION_FAILED, policyError);

    const userId = await consumeVerificationToken(token, 'PASSWORD_RESET');

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(password) },
    });

    // Chi cambia password viene disconnesso da tutti i dispositivi.
    await destroyAllSessions(userId);
    return { ok: true };
  });

  /* ---------------------------------------------------- cambio password -- */
  /* ------------------------------------------------ due fattori (TOTP) -- */

  /** Avvia l'attivazione: nuovo segreto (non ancora attivo) + QR da inquadrare. */
  app.post('/totp/setup', { preHandler: authenticate }, async (request) => {
    const context = ctx(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: context.userId } });
    if (user.totpEnabledAt) throw new AppError(ErrorCode.CONFLICT, 'La verifica in due passaggi è già attiva');
    const secret = generaSegretoTotp();
    await prisma.user.update({ where: { id: user.id }, data: { totpSecret: cifraSegreto(secret) } });
    const url = otpauthUrl(secret, user.email);
    const svg = renderSvg(buildMatrix(url, 'medium'), { ...DEFAULT_DESIGN, frame: 'none', margin: 2 }, { idPrefix: 'totp' });
    return { secret, otpauthUrl: url, qrSvg: svg };
  });

  /** Conferma con il primo codice: da qui in poi il login chiede il secondo fattore. */
  app.post('/totp/confirm', { preHandler: authenticate }, async (request) => {
    const context = ctx(request);
    const { code } = z.object({ code: z.string().trim().min(6).max(8) }).parse(request.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: context.userId } });
    if (!user.totpSecret || user.totpEnabledAt) throw new AppError(ErrorCode.VALIDATION_FAILED, 'Avvia prima la configurazione');
    if (!verificaTotp(decifraSegreto(user.totpSecret), code)) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, 'Codice non valido: controlla l’ora del telefono e riprova');
    }
    const codici = generaCodiciRecupero();
    await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabledAt: new Date(), recoveryCodes: { set: codici.map(hashCodiceRecupero) } },
    });
    await audit({ orgId: context.orgId, userId: user.id, action: AuditAction.TOTP_ENABLED, ip: clientIp(request) });
    // I codici in chiaro esistono solo in questa risposta.
    return { ok: true, recoveryCodes: codici };
  });

  /** Disattiva: serve la password e un codice valido (o di recupero). */
  app.post('/totp/disable', { preHandler: authenticate }, async (request) => {
    const context = ctx(request);
    const { password, code } = z.object({ password: z.string().min(1), code: z.string().trim().min(6).max(12) }).parse(request.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: context.userId } });
    if (!user.totpEnabledAt || !user.totpSecret) throw new AppError(ErrorCode.VALIDATION_FAILED, 'La verifica in due passaggi non è attiva');
    if (user.passwordHash && !(await verifyPassword(user.passwordHash, password))) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Password non corretta');
    }
    const ok = verificaTotp(decifraSegreto(user.totpSecret), code) || user.recoveryCodes.includes(hashCodiceRecupero(code));
    if (!ok) throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Codice non valido');
    await prisma.user.update({ where: { id: user.id }, data: { totpSecret: null, totpEnabledAt: null, recoveryCodes: { set: [] } } });
    await audit({ orgId: context.orgId, userId: user.id, action: AuditAction.TOTP_DISABLED, ip: clientIp(request) });
    return { ok: true };
  });

  app.post('/change-password', { preHandler: authenticate }, async (request) => {
    const context = ctx(request);
    const { currentPassword, newPassword } = z
      .object({ currentPassword: z.string().min(1), newPassword: z.string().min(8) })
      .parse(request.body);

    const policyError = passwordPolicy.check(newPassword);
    if (policyError) throw new AppError(ErrorCode.VALIDATION_FAILED, policyError);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: context.userId } });
    if (!user.passwordHash || !(await verifyPassword(user.passwordHash, currentPassword))) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'La password attuale non è corretta');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });

    await audit({
      orgId: context.orgId,
      userId: context.userId,
      action: AuditAction.PASSWORD_CHANGED,
      ip: clientIp(request),
    });

    return { ok: true };
  });

  /* --------------------------------------------------------------- OAuth -- */
  app.get('/providers', async () => ({
    google: Boolean(config.GOOGLE_CLIENT_ID),
    github: Boolean(config.GITHUB_CLIENT_ID),
  }));
}

/** Traccia del tentativo di accesso per la pagina Sicurezza; mai bloccante. */
function registraTentativo(input: {
  email: string;
  ip: string;
  userAgent?: string;
  riuscito: boolean;
  motivo?: string;
}): void {
  void prisma.loginAttempt
    .create({
      data: {
        email: input.email.toLowerCase(),
        ip: input.ip,
        userAgent: input.userAgent?.slice(0, 300) ?? null,
        riuscito: input.riuscito,
        motivo: input.motivo ?? null,
      },
    })
    .catch(() => undefined);
}
