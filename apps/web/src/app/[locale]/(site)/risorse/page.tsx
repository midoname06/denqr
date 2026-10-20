import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/risorse',
  title: 'Guide e risorse sui QR Code',
  description: 'Guide, casi d’uso e consigli per creare, stampare e misurare QR Code che funzionano: menu, eventi, biglietti da visita e marketing.',
});

export { RisorsePage as default } from '@/views/RisorsePage';
