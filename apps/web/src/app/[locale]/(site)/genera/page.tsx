import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { GeneraIndexPage } from '@/views/GeneraIndexPage';

export const generateMetadata = metaPagina({
  path: '/genera',
  title: 'Crea un QR Code: tutti i tipi in un solo generatore',
  description: 'Link, WiFi, vCard, menu, PDF, WhatsApp, social e altro: scegli il tipo di QR Code, aggiungi logo e colori e scaricalo gratis in PNG o SVG.',
});

export default conSchema(GeneraIndexPage, { path: '/genera', nome: 'Tutti i tipi di QR Code' });
