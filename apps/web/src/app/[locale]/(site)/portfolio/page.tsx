import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { PortfolioPage } from '@/views/PortfolioPage';

export const generateMetadata = metaPagina({
  path: '/portfolio',
  title: 'Portfolio: SaaS, app e siti web',
  description: 'Progettiamo e sviluppiamo SaaS, app e siti web su misura. Il nostro caso studio è DenQr.',
});

export default conSchema(PortfolioPage, { path: '/portfolio', nome: 'Portfolio: SaaS, app e siti web' });
