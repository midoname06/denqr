import type { Metadata } from 'next';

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
export const OG_IMAGE = { url: '/og/denqr.png', width: 1200, height: 627, alt: 'DenQr, generatore di QR Code' };

export function pagina({
  path,
  title,
  description,
  /** Titolo intero, senza il suffisso " — DenQr" (per la home). */
  assoluto = false,
}: {
  path: string;
  title: string;
  description: string;
  assoluto?: boolean;
}): Metadata {
  const titoloSocial = assoluto ? title : `${title} — ${SITE_NAME}`;
  return {
    title: assoluto ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'it_IT',
      url: path,
      title: titoloSocial,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: titoloSocial,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Taglia una descrizione intorno ai 155 caratteri, a fine parola. */
export function descrizioneBreve(testo: string, max = 155): string {
  const t = testo.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const taglio = t.slice(0, max - 1);
  return `${taglio.slice(0, taglio.lastIndexOf(' '))}…`;
}
