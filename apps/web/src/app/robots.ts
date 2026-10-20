import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

/**
 * robots.txt: il sito pubblico è aperto ai motori di ricerca; dashboard,
 * admin, pagamento e pagine di account no (non hanno niente da indicizzare
 * e richiedono l'accesso).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/admin',
          '/oauth',
          '/checkout',
          '/reimposta-password',
          '/verifica-email',
          '/password-dimenticata',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
