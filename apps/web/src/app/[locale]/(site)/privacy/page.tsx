import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/privacy',
  title: 'Privacy Policy',
  description: 'Come DenQr raccoglie, usa e protegge i dati personali di chi usa il sito e di chi scansiona i QR Code.',
});

export { PrivacyPage as default } from '@/views/PrivacyPage';
