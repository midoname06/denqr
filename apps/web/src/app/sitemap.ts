import type { MetadataRoute } from 'next';
import { QR_TYPES_ATTIVI, SLUG_ALIASES, hrefTipo } from '@/mock/qrTypes';
import { SITE_URL } from '@/lib/seo';
import { DATI_GUIDE } from '@/content/articoli/dati';
import { lingueDellaPagina, percorsoInLingua } from '@/i18n/lingue';

/**
 * sitemap.xml: tutte le pagine pubbliche indicizzabili, compresa una pagina
 * per ogni tipo di QR. Accesso e registrazione restano fuori (`noindex`). Gli alias (es. /genera/pdf → /genera/file) restano
 * fuori: hanno come canonico la pagina del tipo principale.
 */
const PAGINE: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/genera', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/prezzi', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/denqr-page', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/denqr-form', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/denqr-lost', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/denqr-quiz', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/denqr-idealab', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/denqr-vote', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/lettore-qr-code', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/biglietto-da-visita-digitale', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/esempi-qr-code', priority: 0.7, changeFrequency: 'monthly' },
  /* Alias con pagina propria in italiano (`content/pagineFile.ts`). */
  { path: '/genera/pdf', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/genera/immagine', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/qr-code-monkey', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/risorse', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/sviluppatori', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/chi-siamo', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/contatti', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/portfolio', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/termini', priority: 0.2, changeFrequency: 'yearly' },
];

const assoluto = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const adesso = new Date();
  const giaPresenti = new Set(PAGINE.map((p) => p.path));
  const tipi = QR_TYPES_ATTIVI.map((t) => hrefTipo(t.slug))
    .filter((path) => path.startsWith('/genera/') && !(path.slice('/genera/'.length) in SLUG_ALIASES))
    .filter((path, i, tutti) => !giaPresenti.has(path) && tutti.indexOf(path) === i)
    .map((path) => ({ path, priority: 0.8, changeFrequency: 'monthly' as const }));

  const articoli = DATI_GUIDE.map((a) => ({ path: `/risorse/${a.slug}`, priority: 0.7, changeFrequency: 'monthly' as const }));

  /* Una voce per ogni lingua in cui la pagina esiste, ognuna con l'elenco
     delle sue versioni (hreflang nella sitemap, come nelle pagine). */
  return [...PAGINE, ...tipi, ...articoli].flatMap((p) => {
    const lingue = lingueDellaPagina(p.path);
    const languages = lingue.length > 1 ? Object.fromEntries(lingue.map((l) => [l, assoluto(percorsoInLingua(p.path, l))])) : undefined;
    return lingue.map((l) => ({
      url: assoluto(percorsoInLingua(p.path, l)),
      lastModified: adesso,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
      ...(languages ? { alternates: { languages } } : {}),
    }));
  });
}
