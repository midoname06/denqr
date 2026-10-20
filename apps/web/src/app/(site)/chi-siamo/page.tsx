import { pagina } from '@/lib/seo';

export const metadata = pagina({
  path: '/chi-siamo',
  title: 'Chi siamo',
  description: 'DenQr è il generatore di QR Code italiano per piccole imprese, ristoranti, negozi e professionisti. Scopri chi siamo e come lavoriamo.',
});

export { ChiSiamoPage as default } from '@/views/ChiSiamoPage';
