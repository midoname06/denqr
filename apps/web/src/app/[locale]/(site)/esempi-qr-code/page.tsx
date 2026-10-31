import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { FAQ_ESEMPI } from '@/content/esempiQr';
import { EsempiQrPage } from '@/views/EsempiQrPage';

export const generateMetadata = metaPagina({
  path: '/esempi-qr-code',
  title: 'Esempi di QR Code e QR Code divertenti da provare',
  description: 'Esempi di QR Code veri da inquadrare: QR divertenti per feste e cacce al tesoro, QR per attività e idee di design. Crea il tuo gratis con DenQr.',
});

export default conSchema(EsempiQrPage, {
  path: '/esempi-qr-code',
  nome: 'Esempi di QR Code',
  extra: [{ domande: FAQ_ESEMPI }],
});
