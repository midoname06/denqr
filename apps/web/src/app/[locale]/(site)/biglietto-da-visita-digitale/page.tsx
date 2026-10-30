import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { FAQ_BIGLIETTO } from '@/content/bigliettoVisita';
import { BigliettoVisitaPage } from '@/views/BigliettoVisitaPage';

export const generateMetadata = metaPagina({
  path: '/biglietto-da-visita-digitale',
  title: 'Biglietto da visita digitale gratis: crealo online',
  description: 'Crea online il tuo biglietto da visita con QR Code: scegli il modello, scrivi i contatti e scarica fronte e retro pronti per la stampa. Gratis.',
});

export default conSchema(BigliettoVisitaPage, {
  path: '/biglietto-da-visita-digitale',
  nome: 'Biglietto da visita digitale',
  extra: [{ domande: FAQ_BIGLIETTO }],
});
