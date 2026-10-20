import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { RisorsePage } from '@/views/RisorsePage';

export const generateMetadata = metaPagina({
  path: '/risorse',
  title: 'Guide e risorse sui QR Code',
  description: 'Guide, casi d’uso e consigli per creare, stampare e misurare QR Code che funzionano: menu, eventi, biglietti da visita e marketing.',
});

export default conSchema(RisorsePage, { path: '/risorse', nome: 'Guide e risorse sui QR Code', extra: ['domande'] });
