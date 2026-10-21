import { metaPagina } from '@/lib/seo';
import { eLingua, LINGUA_BASE } from '@/i18n/lingue';
import { TerminiPage } from '@/views/TerminiPage';

export const generateMetadata = metaPagina({
  path: '/termini',
  title: 'Termini di servizio',
  description: 'Le condizioni d’uso di DenQr: account, piani, pagamenti, contenuti e responsabilità.',
});

export default async function Pagina({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <TerminiPage lingua={eLingua(locale) ? locale : LINGUA_BASE} />;
}
