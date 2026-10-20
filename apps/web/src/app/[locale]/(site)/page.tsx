import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { HomePage } from '@/views/HomePage';

export const generateMetadata = metaPagina({
  path: '/',
  title: 'Generatore di QR Code gratis con logo | DenQr',
  description: 'Crea QR Code gratis con logo, colori e cornici. QR dinamici modificabili dopo la stampa, menu digitali, vCard e statistiche di scansione.',
  assoluto: true,
});

export default conSchema(HomePage, { path: '/', nome: 'Generatore di QR Code gratis con logo | DenQr', descrizione: 'Crea QR Code gratis con logo, colori e cornici. QR dinamici modificabili dopo la stampa, menu digitali, vCard e statistiche di scansione.', extra: ['sito', 'applicazione'] });
