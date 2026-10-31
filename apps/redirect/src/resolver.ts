import argon2 from 'argon2';
import { AppError, ErrorCode, LIMITI_IDEALAB_PRUDENTI, LIMITI_LOST_PRUDENTI, LIMITI_QUIZ_PRUDENTI, hostedUrl, limitiIdeaLab, limitiLost, limitiQuiz, limitiVote, LIMITI_VOTE_PRUDENTI, type LostLimitiPiano, type VoteLimitiPiano, matchRule, planFeaturesSchema, resolveDestination, rulesSchema, type IdeaLabLimitiPiano, type QuizLimitiPiano, type Rule } from '@qrv/core';
import { createCache, QR_INVALIDATE_CHANNEL, qrCacheKey, type Cache } from '@qrv/cache';
import { ascoltaInvalidazioniPg } from './invalidazioniPg.js';
import { prisma } from '@qrv/db';
import { config } from './config.js';

/**
 * Configurazione compatta di un QR dinamico, così come vive in cache.
 * Contiene tutto ciò che serve al redirect senza dover interrogare Postgres
 * a ogni scansione.
 */
export interface QrRedirectConfig {
  id: string;
  orgId: string;
  type: string;
  status: 'active' | 'paused' | 'expired' | 'archived';
  hasPassword: boolean;
  passwordHash: string | null;
  startsAt: string | null;
  expiresAt: string | null;
  expiredBehavior: 'landing' | 'redirect';
  expiredRedirectUrl: string | null;
  maxScans: number | null;
  scanCount: number;
  payload: unknown;
  rules: Rule[] | null;
  utm: Record<string, string> | null;
  /**
   * Codice del piano dell'organizzazione (`free`, `starter`, `pro`…).
   * Sul piano Free il redirect passa da una pagina con il marchio DenQr
   * prima della destinazione. Aggiornato con la cache (al massimo un minuto):
   * dopo un upgrade la pagina può comparire ancora per qualche secondo.
   */
  planCode: string;
  /**
   * Lingua dell'account del proprietario (`it`, `en`, `es`, `fr`, `de`, `pt`): le
   * scritte fisse di DenQr Page e DenQr Form ("Salva contatto", "Invia"…)
   * escono in questa lingua, la stessa in cui sono scritti i contenuti.
   */
  ownerLocale: string;
  /** DenQr IdeaLab: cosa consente il piano dell'organizzazione (solo per i QR `idealab`). */
  idealab?: IdeaLabLimitiPiano;
  /** DenQr Quiz: cosa consente il piano dell'organizzazione (solo per i QR `denqrquiz`). */
  quiz?: QuizLimitiPiano;
  /** DenQr Lost: cosa consente il piano dell'organizzazione (solo per i QR `denqrlost`). */
  lost?: LostLimitiPiano;
  /** DenQr Vote: cosa consente il piano dell'organizzazione (solo per i QR `denqrvote`). */
  vote?: VoteLimitiPiano;
}

/* Le sole funzioni di piano che servono a DenQr IdeaLab; le chiavi mancanti prendono i valori del Free. */
const FUNZIONI_IDEALAB = planFeaturesSchema.pick({
  idealab_limit: true,
  idealab_ideas_per_month: true,
  idealab_categories_limit: true,
  idealab_voting: true,
  idealab_emails_per_month: true,
  idealab_csv_export: true,
  idealab_hide_branding: true,
});
const FUNZIONI_QUIZ = planFeaturesSchema.pick({
  quiz_limit: true,
  quiz_questions_limit: true,
  quiz_attempts_per_month: true,
  quiz_full_stats: true,
  quiz_hide_branding: true,
});
const FUNZIONI_LOST = planFeaturesSchema.pick({ lost_limit: true, lost_emails_per_month: true, lost_hide_branding: true });
const FUNZIONI_VOTE = planFeaturesSchema.pick({ vote_limit: true, vote_options_limit: true, vote_votes_per_month: true, vote_fullscreen: true, vote_csv_export: true, vote_hide_branding: true });

/* Scadenza della cache. Le modifiche arrivano subito con gli avvisi
   (Redis, oppure Postgres LISTEN/NOTIFY quando Redis non c'è): questa è solo
   la rete di sicurezza se un avviso si perde, quindi resta breve. */
const CACHE_TTL_SECONDS = 60;

export const cache: Cache = createCache(config.REDIS_URL);

async function loadFromDb(shortCode: string): Promise<QrRedirectConfig | null> {
  /* Colonne elencate una per una: il redirect può partire prima che l'API
     abbia applicato una migrazione, e chiedere `*` con una colonna nuova non
     ancora creata farebbe fallire ogni scansione. */
  const qr = await prisma.qrCode.findUnique({
    where: { shortCode },
    select: {
      id: true, orgId: true, type: true, status: true, passwordHash: true, startsAt: true, expiresAt: true,
      expiredBehavior: true, expiredRedirectUrl: true, maxScans: true, scanCount: true, utm: true,
      destinations: { where: { isActive: true }, take: 1, select: { payload: true, rules: true } },
      organization: { select: { subscription: { select: { status: true, plan: { select: { code: true, features: true } } } }, owner: { select: { locale: true } } } },
    },
  });
  if (!qr) return null;

  const destination = qr.destinations[0];
  /* Limiti IdeaLab e Quiz del piano, come li calcola l'API: abbonamento non attivo o assente = Free. */
  let idealab: IdeaLabLimitiPiano | undefined;
  let quiz: QuizLimitiPiano | undefined;
  let lost: LostLimitiPiano | undefined;
  let vote: VoteLimitiPiano | undefined;
  if (qr.type === 'idealab' || qr.type === 'denqrquiz' || qr.type === 'denqrlost' || qr.type === 'denqrvote') {
    const sub = qr.organization.subscription;
    const attivo = sub && ['active', 'trialing'].includes(sub.status);
    const features = (attivo ? sub.plan.features : (await prisma.plan.findUnique({ where: { code: 'free' }, select: { features: true } }))?.features) ?? {};
    if (qr.type === 'idealab') {
      const letti = FUNZIONI_IDEALAB.safeParse(features);
      idealab = letti.success ? limitiIdeaLab(letti.data) : LIMITI_IDEALAB_PRUDENTI;
    } else if (qr.type === 'denqrquiz') {
      const letti = FUNZIONI_QUIZ.safeParse(features);
      quiz = letti.success ? limitiQuiz(letti.data) : LIMITI_QUIZ_PRUDENTI;
    } else if (qr.type === 'denqrlost') {
      const letti = FUNZIONI_LOST.safeParse(features);
      lost = letti.success ? limitiLost(letti.data) : LIMITI_LOST_PRUDENTI;
    } else {
      const letti = FUNZIONI_VOTE.safeParse(features);
      vote = letti.success ? limitiVote(letti.data) : LIMITI_VOTE_PRUDENTI;
    }
  }
  const rawRules = destination?.rules;
  const rules = rawRules ? rulesSchema.safeParse(rawRules) : null;

  return {
    id: qr.id,
    orgId: qr.orgId,
    type: qr.type,
    status: qr.status as QrRedirectConfig['status'],
    hasPassword: Boolean(qr.passwordHash),
    passwordHash: qr.passwordHash,
    startsAt: qr.startsAt?.toISOString() ?? null,
    expiresAt: qr.expiresAt?.toISOString() ?? null,
    expiredBehavior: qr.expiredBehavior as QrRedirectConfig['expiredBehavior'],
    expiredRedirectUrl: qr.expiredRedirectUrl,
    maxScans: qr.maxScans,
    scanCount: qr.scanCount,
    payload: destination?.payload ?? {},
    rules: rules?.success ? rules.data : null,
    utm: (qr.utm as Record<string, string> | null) ?? null,
    planCode: qr.organization.subscription?.plan.code ?? 'free',
    ownerLocale: qr.organization.owner?.locale ?? 'it',
    ...(idealab ? { idealab } : {}),
    ...(quiz ? { quiz } : {}),
    ...(lost ? { lost } : {}),
    ...(vote ? { vote } : {}),
  };
}

/** Carica la configurazione del QR, passando dalla cache quando possibile. */
export async function loadQrConfig(shortCode: string): Promise<QrRedirectConfig | null> {
  const cached = await cache.get<QrRedirectConfig>(qrCacheKey(shortCode));
  if (cached) return cached;

  const fresh = await loadFromDb(shortCode);
  if (fresh) await cache.set(qrCacheKey(shortCode), fresh, CACHE_TTL_SECONDS);
  return fresh;
}

/** Sottoscrive le invalidazioni pubblicate dall'API quando un QR cambia. */
export async function watchInvalidations(): Promise<void> {
  const invalida = (shortCode: string) => {
    dimenticaSlugDi(shortCode);
    void cache.del(qrCacheKey(shortCode));
  };
  await cache.subscribe(QR_INVALIDATE_CHANNEL, invalida);
  // Senza Redis la cache è nella memoria di questo processo e il canale qui
  // sopra non riceve nulla dall'API: gli avvisi arrivano da Postgres.
  if (cache.driver === 'memory') ascoltaInvalidazioniPg(invalida);
}

/** Vero se l'esito dipende da *quante* scansioni ha già avuto questo QR. */
function dipendeDalleScansioni(qr: QrRedirectConfig): boolean {
  if (qr.maxScans !== null) return true;
  return (qr.rules ?? []).some((regola) =>
    regola.conditions.some((condizione) => condizione.field === 'scans'),
  );
}

/** Conteggio reale dal database, non quello congelato nella cache. */
async function scansioniAggiornate(qr: QrRedirectConfig): Promise<number> {
  try {
    const riga = await prisma.qrCode.findUnique({
      where: { id: qr.id },
      select: { scanCount: true },
    });
    return riga?.scanCount ?? qr.scanCount;
  } catch {
    // Database irraggiungibile: meglio il numero vecchio che un errore.
    return qr.scanCount;
  }
}

export type ResolveOutcome =
  | { kind: 'redirect'; url: string; qr: QrRedirectConfig }
  | { kind: 'hosted'; qr: QrRedirectConfig }
  | { kind: 'password-required'; qr: QrRedirectConfig }
  | { kind: 'expired'; qr: QrRedirectConfig; fallbackUrl: string | null }
  | { kind: 'not-started'; qr: QrRedirectConfig }
  | { kind: 'paused'; qr: QrRedirectConfig }
  | { kind: 'scan-limit-reached'; qr: QrRedirectConfig };

export interface ResolveScanContext {
  country?: string | null;
  region?: string | null;
  city?: string | null;
  language?: string | null;
  os?: string | null;
  device?: string | null;
  /** Coordinate della scansione: servono al geo-fencing. */
  latitude?: number | null;
  longitude?: number | null;
  password?: string;
}

/**
 * Determina l'esito di una scansione: attivo/scaduto/password/regole.
 * Non registra l'evento — quello è responsabilità del chiamante, dopo aver
 * ricevuto un esito che comporta un vero redirect o l'apertura della pagina.
 */
export async function resolveQr(
  shortCode: string,
  ctx: ResolveScanContext,
): Promise<ResolveOutcome | null> {
  const qr = await loadQrConfig(shortCode);
  if (!qr) return null;

  if (qr.status === 'archived') return null;
  if (qr.status === 'paused') return { kind: 'paused', qr };

  const now = new Date();

  if (qr.startsAt && new Date(qr.startsAt) > now) {
    return { kind: 'not-started', qr };
  }

  /* Il conteggio nella cache è quello del momento in cui il QR ci è finito
     dentro, e la cache non viene invalidata a ogni scansione (sarebbe una
     scrittura in più per ogni visita). Per tutto il resto va benissimo, ma
     chi *dipende* dal numero di scansioni — il limite massimo e le regole
     Smart URL "dopo N scansioni" — leggendolo dalla cache vedrebbe un
     numero fermo per minuti: la soglia non scatterebbe mai. Solo in quel
     caso paghiamo una lettura fresca. */
  const scansioni = dipendeDalleScansioni(qr) ? await scansioniAggiornate(qr) : qr.scanCount;

  const isExpiredByDate = qr.expiresAt && new Date(qr.expiresAt) < now;
  const isExpiredByScans = qr.maxScans !== null && scansioni >= qr.maxScans;
  if (qr.status === 'expired' || isExpiredByDate || isExpiredByScans) {
    return {
      kind: isExpiredByScans && !isExpiredByDate ? 'scan-limit-reached' : 'expired',
      qr,
      fallbackUrl: qr.expiredBehavior === 'redirect' ? qr.expiredRedirectUrl : null,
    } as ResolveOutcome;
  }

  if (qr.hasPassword) {
    if (!ctx.password) return { kind: 'password-required', qr };
    if (!qr.passwordHash || !(await argon2.verify(qr.passwordHash, ctx.password))) {
      throw new AppError(ErrorCode.QR_PASSWORD_INVALID, 'Password non corretta');
    }
  }

  // Smart URL: la regola vincente sostituisce il payload di base.
  let effectivePayload = qr.payload;
  if (qr.rules && qr.rules.length > 0) {
    const winner = matchRule(qr.rules, {
      country: ctx.country,
      region: ctx.region,
      city: ctx.city,
      language: ctx.language,
      os: ctx.os,
      device: ctx.device,
      latitude: ctx.latitude,
      longitude: ctx.longitude,
      scans: scansioni,
      now,
    });
    if (winner) effectivePayload = winner.payload;
  }

  const destination = resolveDestination(qr.type, effectivePayload, {
    appUrl: config.APP_URL,
    shortCode,
  });

  /* Alcuni plugin (App Store senza fallback) rispondono con l'URL della
     pagina ospitata invece che con `null`: è comunque "mostra la pagina",
     e la pagina la serviamo qui, non sul sito. */
  if (!destination || destination === hostedUrl(config.APP_URL, shortCode)) {
    return { kind: 'hosted', qr };
  }
  return { kind: 'redirect', url: destination, qr };
}

/* ------------------------------------------------- DenQr Page /p/<nome> -- */

/* Il nome vale sia per le DenQr Page (/p/<nome>) sia per i DenQr Form (/f/<nome>). */
const SLUG_TTL_MS = CACHE_TTL_SECONDS * 1000;
const slugCache = new Map<string, { shortCode: string; scade: number }>();
const TIPI_CON_NOME = new Set(['denqrpage', 'denqrform']);

/** Da `denqr.com/p/<nome>` o `/f/<nome>` allo shortCode del QR, con una piccola cache. */
export async function shortCodeDaSlug(slug: string): Promise<string | null> {
  const voce = slugCache.get(slug);
  if (voce && voce.scade > Date.now()) return voce.shortCode;
  const qr = await prisma.qrCode.findUnique({ where: { pageSlug: slug }, select: { shortCode: true, type: true } });
  const shortCode = qr && TIPI_CON_NOME.has(qr.type) ? qr.shortCode : null;
  /* Solo i nomi trovati: un nome appena scelto deve funzionare subito. */
  if (!shortCode) return null;
  if (slugCache.size > 5000) slugCache.clear();
  slugCache.set(slug, { shortCode, scade: Date.now() + SLUG_TTL_MS });
  return shortCode;
}

/** Un QR è cambiato (anche il suo nome di pagina): via i nomi che puntavano lì. */
export function dimenticaSlugDi(shortCode: string): void {
  for (const [slug, voce] of slugCache) if (voce.shortCode === shortCode) slugCache.delete(slug);
}
