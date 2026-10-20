import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { DenqrPageLanding } from '@/views/DenqrPageLanding';

export const generateMetadata = metaPagina({
  path: '/denqr-page',
  title: 'DenQr Page: la tua pagina di link con QR Code',
  description: 'Una pagina con link, social, contatti e foto collegata a un QR che non ristampi mai: cambi tutto quando vuoi e vedi i click.',
});

export default conSchema(DenqrPageLanding, { path: '/denqr-page', nome: 'DenQr Page: la tua pagina di link con QR Code' });
