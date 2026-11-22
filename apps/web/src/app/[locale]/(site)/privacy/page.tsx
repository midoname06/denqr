import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { PrivacyPage } from '@/views/PrivacyPage';

export const generateMetadata = metaPagina({
  path: '/privacy',
  title: 'Informativa sulla privacy',
  description: 'Come DenQr raccoglie, usa e protegge i dati personali di chi usa il sito e di chi scansiona i QR Code.',
});

export default conSchema(PrivacyPage, { path: '/privacy', nome: 'Informativa sulla privacy' });
