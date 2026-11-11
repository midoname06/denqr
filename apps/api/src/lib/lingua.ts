import { prisma } from '@qrv/db';
import { config } from '../config.js';

/**
 * Lingue dell'account (campo `User.locale`): le stesse del sito pubblico.
 * L'italiano è la lingua di partenza e il ripiego per ogni testo mancante.
 */
export const LINGUE = ['it', 'en', 'es', 'fr', 'de', 'pt'] as const;
export type Lingua = (typeof LINGUE)[number];

export function eLingua(valore: unknown): valore is Lingua {
  return typeof valore === 'string' && (LINGUE as readonly string[]).includes(valore);
}

/** Lingua dell'utente con quell'email; italiano se non è un utente (staff, contatti). */
export async function linguaDi(email: string): Promise<Lingua> {
  const utente = await prisma.user.findUnique({ where: { email }, select: { locale: true } }).catch(() => null);
  return eLingua(utente?.locale) ? utente.locale : 'it';
}

/** Percorsi senza versioni per lingua: dashboard, admin, API, OAuth, pagine ospitate. */
const SENZA_LINGUA = /^\/(dashboard|admin|api|oauth|invito|p\/|f\/)/;

/**
 * Link al sito nella lingua dell'utente: `/prezzi` in inglese → `/en/prezzi`.
 * Le pagine non tradotte le riporta all'italiano il middleware del sito.
 */
export function urlSito(percorso: string, lingua: Lingua): string {
  if (lingua === 'it' || SENZA_LINGUA.test(percorso)) return `${config.APP_URL}${percorso}`;
  return `${config.APP_URL}/${lingua}${percorso === '/' ? '' : percorso}`;
}

/** Locale per date e numeri ("12 novembre 2026", "November 12, 2026"…). */
export const LOCALE_DATE: Record<Lingua, string> = {
  it: 'it-IT',
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
};

/**
 * Accesso dal sito in un'altra lingua (es. /de/login): la dashboard e le
 * email seguono quella, quindi si aggiorna la lingua dell'account. Senza
 * lingua (app, API) non cambia nulla.
 */
export async function allineaLinguaAccount(utente: { id: string; locale: string }, lingua: unknown): Promise<void> {
  if (!eLingua(lingua) || lingua === utente.locale) return;
  await prisma.user.update({ where: { id: utente.id }, data: { locale: lingua } });
}

/**
 * Percorso del sito nella lingua di chi torna (es. dopo l'accesso con Google):
 * `/genera/menu` in inglese → `/en/genera/menu`; la dashboard riceve
 * `?lingua=en` (la stessa regola del sito, `versoDashboard`).
 */
export function percorsoNellaLingua(percorso: string, lingua: unknown): string {
  if (!eLingua(lingua)) return percorso;
  if (/^\/dashboard(\/|\?|#|$)/.test(percorso)) {
    if (/[?&]lingua=/.test(percorso)) return percorso;
    const [base, ancora] = percorso.split('#');
    return `${base}${base!.includes('?') ? '&' : '?'}lingua=${lingua}${ancora !== undefined ? `#${ancora}` : ''}`;
  }
  if (lingua === 'it' || SENZA_LINGUA.test(percorso)) return percorso;
  const primo = percorso.split(/[/?#]/)[1];
  if (primo && eLingua(primo)) return percorso;
  return percorso === '/' ? `/${lingua}` : `/${lingua}${percorso}`;
}

/**
 * Qualunque link a denqr.com nella lingua del destinatario (email): le pagine
 * del sito prendono il prefisso (`/privacy` → `/en/privacy`), la dashboard
 * `?lingua=en` (così anche il login, se la sessione è scaduta, si apre in
 * quella lingua). Idempotente; i link ad altri siti restano come sono.
 */
export function linkNellaLingua(url: string, lingua: Lingua): string {
  const base = config.APP_URL.replace(/\/$/, '');
  if (url !== base && !url.startsWith(`${base}/`) && !url.startsWith(`${base}?`)) return url;
  const resto = url.slice(base.length) || '/';
  return `${base}${percorsoNellaLingua(resto.startsWith('/') ? resto : `/${resto}`, lingua)}`;
}
