import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { DenqrFormLanding } from '@/views/DenqrFormLanding';

export const generateMetadata = metaPagina({
  path: '/denqr-form',
  title: 'DenQr Form: moduli con QR Code',
  description: 'Crea moduli che si compilano inquadrando un QR: iscrizioni, sondaggi, prenotazioni e feedback, con le risposte nella tua dashboard e in CSV.',
});

export default conSchema(DenqrFormLanding, { path: '/denqr-form', nome: 'DenQr Form: moduli con QR Code' });
