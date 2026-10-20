import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { PrezziPage } from '@/views/PrezziPage';

export const generateMetadata = metaPagina({
  path: '/prezzi',
  title: 'Prezzi e piani',
  description: 'Parti gratis con i QR statici. Passa a Starter o Pro per QR dinamici, statistiche, menu digitali, DenQr Page e DenQr Form.',
});

export default conSchema(PrezziPage, { path: '/prezzi', nome: 'Prezzi e piani', descrizione: 'Parti gratis con i QR statici. Passa a Starter o Pro per QR dinamici, statistiche, menu digitali, DenQr Page e DenQr Form.', extra: ['applicazione'] });
