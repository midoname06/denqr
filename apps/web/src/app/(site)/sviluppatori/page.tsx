import { pagina } from '@/lib/seo';

export const metadata = pagina({
  path: '/sviluppatori',
  title: 'API e webhook per sviluppatori',
  description: 'Integra DenQr nel tuo software: crea QR Code, cambia destinazioni e ricevi le scansioni in tempo reale con API REST e webhook.',
});

export { SviluppatoriDocsPage as default } from '@/views/SviluppatoriDocsPage';
