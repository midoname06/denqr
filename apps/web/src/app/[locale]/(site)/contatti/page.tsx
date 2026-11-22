import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { ContattiPage } from '@/views/ContattiPage';

export const generateMetadata = metaPagina({
  path: '/contatti',
  title: 'Contatti e assistenza',
  description: 'Hai una domanda su DenQr, ti serve un piano su misura o hai un problema con un QR Code? Scrivici e ti rispondiamo.',
});

export default conSchema(ContattiPage, { path: '/contatti', nome: 'Contatti' });
