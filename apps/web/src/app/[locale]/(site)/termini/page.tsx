import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/termini',
  title: 'Termini di servizio',
  description: 'Le condizioni d’uso di DenQr: account, piani, pagamenti, contenuti e responsabilità.',
});

export { TerminiPage as default } from '@/views/TerminiPage';
