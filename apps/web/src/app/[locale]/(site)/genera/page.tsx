import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { GeneraIndexPage } from '@/views/GeneraIndexPage';

export const generateMetadata = metaPagina({
  path: '/genera',
  title: 'Tutti i tipi di QR Code',
  description: 'Scegli il QR Code che ti serve: sito web, menu, vCard, WiFi, WhatsApp, file, social, recensioni e molti altri. Crealo gratis in pochi secondi.',
});

export default conSchema(GeneraIndexPage, { path: '/genera', nome: 'Tutti i tipi di QR Code' });
