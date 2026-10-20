import { pagina } from '@/lib/seo';

export const metadata = pagina({
  path: '/',
  title: 'Generatore di QR Code gratis con logo | DenQr',
  description: 'Crea QR Code gratis con logo, colori e cornici. QR dinamici modificabili dopo la stampa, menu digitali, vCard e statistiche di scansione.',
  assoluto: true,
});

export { HomePage as default } from '@/views/HomePage';
