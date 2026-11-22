import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { SviluppatoriDocsPage } from '@/views/SviluppatoriDocsPage';

export const generateMetadata = metaPagina({
  path: '/sviluppatori',
  title: 'API e webhook per sviluppatori',
  description: 'Integra DenQr nel tuo software: crea QR Code, cambia destinazioni e ricevi le scansioni in tempo reale con API REST e webhook.',
});

export default conSchema(SviluppatoriDocsPage, { path: '/sviluppatori', nome: 'API e webhook per sviluppatori' });
