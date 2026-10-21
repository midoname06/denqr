import { metaPagina } from '@/lib/seo';
import { eLingua, LINGUA_BASE } from '@/i18n/lingue';
import { PrivacyPage } from '@/views/PrivacyPage';

export const generateMetadata = metaPagina({
  path: '/privacy',
  title: 'Privacy Policy',
  description: 'Come DenQr raccoglie, usa e protegge i dati personali di chi usa il sito e di chi scansiona i QR Code.',
});

export default async function Pagina({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <PrivacyPage lingua={eLingua(locale) ? locale : LINGUA_BASE} />;
}
