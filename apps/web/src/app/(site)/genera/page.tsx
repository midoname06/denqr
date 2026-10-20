import { pagina } from '@/lib/seo';

export const metadata = pagina({
  path: '/genera',
  title: 'Tutti i tipi di QR Code',
  description: 'Scegli il QR Code che ti serve: sito web, menu, vCard, WiFi, WhatsApp, file, social, recensioni e molti altri. Crealo gratis in pochi secondi.',
});

export { GeneraIndexPage as default } from '@/views/GeneraIndexPage';
