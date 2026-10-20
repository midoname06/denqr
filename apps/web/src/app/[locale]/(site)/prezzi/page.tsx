import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/prezzi',
  title: 'Prezzi e piani',
  description: 'Parti gratis con i QR statici. Passa a Starter o Pro per QR dinamici, statistiche, menu digitali, DenQr Page e DenQr Form.',
});

export { PrezziPage as default } from '@/views/PrezziPage';
