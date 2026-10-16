import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DenQr Form: moduli con QR Code',
  description: 'Crea moduli che si compilano inquadrando un QR: iscrizioni, sondaggi, prenotazioni e feedback, con le risposte nella tua dashboard e in CSV.',
};

export { DenqrFormLanding as default } from '@/views/DenqrFormLanding';
