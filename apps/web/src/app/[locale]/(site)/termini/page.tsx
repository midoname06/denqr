import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { TerminiPage } from '@/views/TerminiPage';

export const generateMetadata = metaPagina({
  path: '/termini',
  title: 'Termini di servizio',
  description: 'Le condizioni d’uso di DenQr: account, piani, pagamenti, contenuti e responsabilità.',
});

export default conSchema(TerminiPage, { path: '/termini', nome: 'Termini di servizio' });
