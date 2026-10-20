import type { MetadataRoute } from 'next';
import { QR_TYPES_ATTIVI, SLUG_ALIASES, hrefTipo } from '@/mock/qrTypes';
import { SITE_URL } from '@/lib/seo';

/**
 * sitemap.xml: tutte le pagine pubbliche indicizzabili, compresa una pagina
 * per ogni tipo di QR. Gli alias (es. /genera/pdf → /genera/file) restano
 * fuori: hanno come canonico la pagina del tipo principale.
 */
const PAGINE: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/genera', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/prezzi', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/denqr-page', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/denqr-form', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/sviluppatori', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/chi-siamo', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/contatti', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/portfolio', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/registrati', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/login', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/termini', priority: 0.2, changeFrequency: 'yearly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const adesso = new Date();
  const statiche = PAGINE.map((p) => ({
    url: `${SITE_URL}${p.path === '/' ? '' : p.path}`,
    lastModified: adesso,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
  const giaPresenti = new Set(PAGINE.map((p) => p.path));
  const tipi = QR_TYPES_ATTIVI.map((t) => hrefTipo(t.slug))
    .filter((path) => path.startsWith('/genera/') && !(path.slice('/genera/'.length) in SLUG_ALIASES))
    .filter((path, i, tutti) => !giaPresenti.has(path) && tutti.indexOf(path) === i)
    .map((path) => ({ url: `${SITE_URL}${path}`, lastModified: adesso, changeFrequency: 'monthly' as const, priority: 0.8 }));
  return [...statiche, ...tipi];
}
