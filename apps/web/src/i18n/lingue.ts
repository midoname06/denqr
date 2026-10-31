/**
 * Lingue del sito pubblico.
 *
 * L'italiano sta sulla radice (denqr.com/prezzi), le altre lingue hanno un
 * prefisso (denqr.com/en/prezzi). Niente redirect in base all'IP o alla lingua
 * del browser: Google arriva dagli USA e vedrebbe solo una versione. Sono i
 * tag `hreflang` a dire a Google quale versione mostrare a chi.
 *
 * Dashboard, admin e pagine ospitate (/p, /f) restano fuori: solo italiano.
 */

export const LINGUE = ['it', 'en', 'es', 'fr', 'de'] as const;
export type Lingua = (typeof LINGUE)[number];
export const LINGUA_BASE = 'it' as const;

/** Nome di ogni lingua scritto nella lingua stessa (per il selettore). */
export const NOMI_LINGUE: Record<Lingua, string> = {
  it: 'Italiano',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
};

/** Codice per Open Graph (`og:locale`). */
export const OG_LOCALE: Record<Lingua, string> = {
  it: 'it_IT',
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
};

export function eLingua(x: string | undefined | null): x is Lingua {
  return !!x && (LINGUE as readonly string[]).includes(x);
}

/**
 * Pagine già tradotte, per lingua. Una pagina in una lingua che non è qui
 * rimanda alla versione italiana (middleware) e non compare in sitemap né
 * negli `hreflang`: Google non vede mai una pagina "inglese" scritta in
 * italiano. Si aggiungono man mano che le traduzioni sono pronte.
 *
 * Percorsi senza prefisso di lingua; `/genera/*` vale per tutti i tipi.
 */
/* La documentazione API resta solo in italiano. Privacy e termini sono
   tradotti (`content/legal`): il testo vincolante resta quello italiano,
   le altre lingue ne sono la versione per chi legge. */
const TRADOTTE = [
  '/', '/genera', '/genera/*', '/prezzi', '/contatti', '/chi-siamo', '/risorse', '/portfolio',
  '/denqr-page', '/denqr-form', '/login', '/registrati', '/password-dimenticata', '/reimposta-password',
  '/verifica-email', '/checkout', '/privacy', '/termini',
] as const;

/* Le guide di Risorse (`/risorse/*`) esistono tutte in inglese e spagnolo
   (oltre all'italiano); in fr e de solo quelle di GUIDE_FR_DE. */
const CON_GUIDE = [...TRADOTTE, '/risorse/*'] as const;

/* In francese e tedesco solo alcune guide (quelle con `fr`/`de` in
   `content/articoli/dati.ts`; il test sito-seo controlla che coincidano). */
export const GUIDE_FR_DE = [
  '/risorse/qr-code-con-logo',
  '/risorse/qr-code-statico-o-dinamico',
  '/risorse/come-creare-un-qr-code',
  '/risorse/whatsapp-web-qr-code',
  '/risorse/qr-code-rotondo',
] as const;

export const PAGINE_TRADOTTE: Record<Exclude<Lingua, 'it'>, readonly string[]> = {
  en: CON_GUIDE,
  es: CON_GUIDE,
  fr: [...TRADOTTE, ...GUIDE_FR_DE],
  de: [...TRADOTTE, ...GUIDE_FR_DE],
};

/* Pagine sotto un prefisso tradotto che però esistono solo in italiano:
   /genera/pdf e /genera/immagine (`content/pagineFile.ts`); nelle altre
   lingue quegli indirizzi rimandano a /genera/file. */
export const SOLO_ITALIANO = ['/genera/pdf', '/genera/immagine'] as const;

export function paginaTradotta(percorso: string, lingua: Lingua): boolean {
  if (lingua === LINGUA_BASE) return true;
  const p = percorso === '' ? '/' : percorso;
  if ((SOLO_ITALIANO as readonly string[]).includes(p)) return false;
  return PAGINE_TRADOTTE[lingua].some((x) => (x.endsWith('/*') ? p.startsWith(x.slice(0, -1)) : x === p));
}

/** Lingue in cui esiste una pagina (italiano compreso). */
export function lingueDellaPagina(percorso: string): Lingua[] {
  return LINGUE.filter((l) => paginaTradotta(percorso, l));
}

/** Percorsi interni che non hanno versioni per lingua. */
const SENZA_LINGUA = /^\/(dashboard|admin|api|oauth|p\/|f\/)/;

/**
 * Link dal sito alla dashboard: `/dashboard?lingua=de`, come fa QR Tiger con
 * `app.qrcode-tiger.com/it`. La dashboard aggiorna la lingua dell'account e
 * toglie il parametro dall'indirizzo. Gli altri percorsi restano come sono.
 */
export function versoDashboard(percorso: string, lingua: Lingua): string {
  if (!/^\/dashboard(\/|\?|#|$)/.test(percorso) || /[?&]lingua=/.test(percorso)) return percorso;
  const [base, ancora] = percorso.split('#');
  return `${base}${base!.includes('?') ? '&' : '?'}lingua=${lingua}${ancora !== undefined ? `#${ancora}` : ''}`;
}

/** "/prezzi" in inglese → "/en/prezzi"; in italiano resta "/prezzi". */
export function percorsoInLingua(percorso: string, lingua: Lingua): string {
  if (!percorso.startsWith('/') || percorso.startsWith('//') || SENZA_LINGUA.test(percorso)) return percorso;
  if (lingua === LINGUA_BASE) return percorso;
  /* Pagina non tradotta in questa lingua (es. /sviluppatori, alcune guide):
     il link va dritto all'italiano, senza passare dal redirect del middleware
     (Google lo segnala come "Pagina con reindirizzamento"). */
  const soloPercorso = percorso.split(/[?#]/)[0] || '/';
  if (!paginaTradotta(soloPercorso, lingua)) return percorso;
  /* Già con la lingua davanti (es. una pagina di ritorno salvata): resta com'è. */
  const primo = percorso.split(/[/?#]/)[1];
  if (primo && eLingua(primo) && primo !== LINGUA_BASE) return percorso;
  if (percorso === '/') return `/${lingua}`;
  /* "/#builder" e "/?x=1": ancora o parametri della home. */
  if (percorso.startsWith('/#') || percorso.startsWith('/?')) return `/${lingua}${percorso.slice(1)}`;
  return `/${lingua}${percorso}`;
}

/** Separa "/en/prezzi" in { lingua: 'en', resto: '/prezzi' }. */
export function dividiPercorso(pathname: string): { lingua: Lingua; resto: string } {
  const [, primo, ...altro] = pathname.split('/');
  if (eLingua(primo) && primo !== LINGUA_BASE) return { lingua: primo, resto: `/${altro.join('/')}`.replace(/\/$/, '') || '/' };
  return { lingua: LINGUA_BASE, resto: pathname || '/' };
}

/** Sostituisce le variabili tra graffe: sostituisci('{n} QR', { n: 3 }). */
export function sostituisci(testo: string, variabili?: Record<string, string | number>): string {
  if (!variabili) return testo;
  return testo.replace(/\{(\w+)\}/g, (m, k: string) => (k in variabili ? String(variabili[k]) : m));
}

/**
 * Ultima lingua del sito visitata, salvata nel browser (come le altre
 * preferenze locali: non arriva al server). Serve quando la dashboard rimanda
 * al login senza sapere chi sei (sessione scaduta, uscita): il login si apre
 * in quella lingua, come fa QR Tiger con il suo `NEXT_LOCALE`.
 */
const CHIAVE_LINGUA = 'denqr-lingua';

export function ricordaLingua(lingua: Lingua): void {
  try {
    localStorage.setItem(CHIAVE_LINGUA, lingua);
  } catch {
    /* memoria del browser non disponibile: si resta sull'italiano */
  }
}

export function linguaRicordata(): Lingua {
  try {
    const v = localStorage.getItem(CHIAVE_LINGUA);
    return eLingua(v) ? v : LINGUA_BASE;
  } catch {
    return LINGUA_BASE;
  }
}
