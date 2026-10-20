import { metaPagina } from '@/lib/seo';

export const generateMetadata = metaPagina({
  path: '/contatti',
  title: 'Contatti',
  description: 'Hai una domanda su DenQr, ti serve un piano su misura o hai un problema con un QR Code? Scrivici e ti rispondiamo.',
});

export { ContattiPage as default } from '@/views/ContattiPage';
