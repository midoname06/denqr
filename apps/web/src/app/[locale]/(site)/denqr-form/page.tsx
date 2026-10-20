import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/denqr-form',
  title: 'DenQr Form: moduli con QR Code',
  description: 'Crea moduli che si compilano inquadrando un QR: iscrizioni, sondaggi, prenotazioni e feedback, con le risposte nella tua dashboard e in CSV.',
});

export { DenqrFormLanding as default } from '@/views/DenqrFormLanding';
