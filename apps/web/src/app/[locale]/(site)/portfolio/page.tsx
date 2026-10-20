import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/portfolio',
  title: 'Portfolio: SaaS, app e siti web',
  description: 'Progettiamo e sviluppiamo SaaS, app e siti web su misura. Il nostro caso studio è DenQr.',
});

export { PortfolioPage as default } from '@/views/PortfolioPage';
