import type { Metadata } from 'next';
import { LINGUA_BASE, OG_LOCALE, eLingua, lingueDellaPagina, percorsoInLingua, type Lingua } from '@/i18n/lingue';
import { traduttore } from '@/i18n/server';

/**
 * SEO delle pagine pubbliche: indirizzo canonico, titolo, descrizione e
 * anteprima per i link condivisi (Open Graph / X) da un punto solo.
 *
 * Il canonico dice a Google qual è l'indirizzo "vero" di una pagina (senza
 * parametri, senza alias): è anche la base su cui si aggiungeranno i tag
 * `hreflang` quando il sito avrà più lingue.
 */

export const SITE_URL = 'https://denqr.com';
export const SITE_NAME = 'DenQr';

/** Banner 1200×627 usato quando una pagina viene condivisa su social e chat. */
export const OG_IMAGE = { url: '/og/denqr.png', width: 1200, height: 627 };

/** Testo alternativo del banner, nella lingua della pagina. */
const OG_ALT: Record<Lingua, string> = {
  it: 'DenQr, generatore di QR Code',
  en: 'DenQr, QR Code generator',
  es: 'DenQr, generador de códigos QR',
  fr: 'DenQr, générateur de QR Code',
  de: 'DenQr, QR-Code-Generator',
  pt: 'DenQr, gerador de QR Code',
};

export function pagina({
  path,
  title,
  description,
  /** Titolo intero, senza il suffisso " — DenQr" (per la home). */
  assoluto = false,
  lingua = LINGUA_BASE,
  nascosta = false,
}: {
  path: string;
  title: string;
  description: string;
  assoluto?: boolean;
  lingua?: Lingua;
  /** Fuori dai risultati di Google (accesso, registrazione), ma i link si seguono. */
  nascosta?: boolean;
}): Metadata {
  const titoloSocial = assoluto ? title : `${title} — ${SITE_NAME}`;
  const indirizzo = percorsoInLingua(path, lingua);
  /* hreflang solo verso le lingue in cui la pagina esiste davvero; x-default
     (chi non parla nessuna delle lingue) va all'inglese se c'è. */
  const lingue = lingueDellaPagina(path);
  const languages =
    lingue.length > 1
      ? {
          ...Object.fromEntries(lingue.map((l) => [l, percorsoInLingua(path, l)])),
          'x-default': percorsoInLingua(path, lingue.includes('en') ? 'en' : LINGUA_BASE),
        }
      : undefined;
  return {
    title: assoluto ? { absolute: title } : title,
    description,
    alternates: { canonical: indirizzo, ...(languages ? { languages } : {}) },
    ...(nascosta ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[lingua],
      url: indirizzo,
      title: titoloSocial,
      description,
      images: [{ ...OG_IMAGE, alt: OG_ALT[lingua] }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titoloSocial,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * `generateMetadata` di una pagina pubblica: titolo e descrizione si
 * scrivono in italiano e vengono tradotti con il dizionario della lingua.
 */
export function metaPagina(def: { path: string; title: string; description: string; assoluto?: boolean; nascosta?: boolean }) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    const lingua = eLingua(locale) ? locale : LINGUA_BASE;
    const t = await traduttore(lingua);
    return pagina({ ...def, title: t(def.title), description: t(def.description), lingua });
  };
}

/** Taglia una descrizione intorno ai 155 caratteri, a fine parola. */
export function descrizioneBreve(testo: string, max = 155): string {
  const t = testo.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const taglio = t.slice(0, max - 1);
  return `${taglio.slice(0, taglio.lastIndexOf(' '))}…`;
}
