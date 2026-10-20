import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/denqr-page',
  title: 'DenQr Page: la tua pagina di link con QR Code',
  description: 'Una pagina con link, social, contatti e foto collegata a un QR che non ristampi mai: cambi tutto quando vuoi e vedi i click.',
});

export { DenqrPageLanding as default } from '@/views/DenqrPageLanding';
