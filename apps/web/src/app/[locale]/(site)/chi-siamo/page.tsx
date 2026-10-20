import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { ChiSiamoPage } from '@/views/ChiSiamoPage';

export const generateMetadata = metaPagina({
  path: '/chi-siamo',
  title: 'Chi siamo',
  description: 'DenQr è il generatore di QR Code italiano per piccole imprese, ristoranti, negozi e professionisti. Scopri chi siamo e come lavoriamo.',
});

export default conSchema(ChiSiamoPage, { path: '/chi-siamo', nome: 'Chi siamo' });
