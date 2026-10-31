import { TESTI } from './testi.js';

/**
 * Lingua delle pagine servite dal redirect (stati del QR, pagine ospitate).
 *
 * Di regola è la lingua dell'account di chi ha creato il QR: è quella in cui
 * ha scritto i contenuti, e le scritte fisse ("Salva contatto", "Scarica")
 * devono stare nella stessa. Quando il QR non si conosce (codice inesistente)
 * decide il browser di chi inquadra.
 */
export const LINGUE = ['it', 'en', 'es', 'fr', 'de', 'pt'] as const;
export type Lingua = (typeof LINGUE)[number];

export function linguaDa(x: string | null | undefined): Lingua {
  const l = (x ?? '').toLowerCase().slice(0, 2);
  return (LINGUE as readonly string[]).includes(l) ? (l as Lingua) : 'it';
}

/** Prima lingua supportata nell'header `Accept-Language`; altrimenti italiano. */
export function linguaBrowser(acceptLanguage: string | null | undefined): Lingua {
  for (const parte of (acceptLanguage ?? '').split(',')) {
    const l = parte.trim().slice(0, 2).toLowerCase();
    if ((LINGUE as readonly string[]).includes(l)) return l as Lingua;
  }
  return 'it';
}

/** Codice per `Intl` (date dell'evento). */
export const LOCALE_INTL: Record<Lingua, string> = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR' };

export type Tr = (testo: string, variabili?: Record<string, string | number>) => string;

/** `t('Testo italiano', { n: 3 })`: la chiave è il testo italiano, come nel sito e nelle email. */
export function traduttore(l: Lingua): Tr {
  const diz = l === 'it' ? undefined : TESTI[l];
  return (testo, variabili) => {
    let s = diz?.[testo] ?? testo;
    if (variabili) for (const [k, v] of Object.entries(variabili)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}
