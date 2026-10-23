import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { RisorsePage } from '@/views/RisorsePage';

export const generateMetadata = metaPagina({
  path: '/risorse',
  title: 'Guide e risorse sui QR Code',
  description: 'Guide pratiche per creare, stampare e usare i QR Code: dimensioni, QR statico o dinamico, menu del ristorante, WiFi per gli ospiti e biglietti da visita.',
});

export default conSchema(RisorsePage, { path: '/risorse', nome: 'Guide e risorse sui QR Code', extra: ['domande'] });
