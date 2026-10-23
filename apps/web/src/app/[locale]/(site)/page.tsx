import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { HomePage } from '@/views/HomePage';

export const generateMetadata = metaPagina({
  path: '/',
  title: 'Generatore QR Code gratis con logo e QR dinamici | DenQr',
  description: 'Crea QR Code gratis con logo, colori e cornici. QR dinamici modificabili dopo la stampa, statistiche di scansione e download in PNG e SVG.',
  assoluto: true,
});

export default conSchema(HomePage, { path: '/', nome: 'Generatore QR Code gratis con logo e QR dinamici | DenQr', descrizione: 'Crea QR Code gratis con logo, colori e cornici. QR dinamici modificabili dopo la stampa, statistiche di scansione e download in PNG e SVG.', extra: ['sito', 'applicazione', 'domande'] });
