import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { FAQ_LETTORE } from '@/content/lettore';
import { LettoreQrPage } from '@/views/LettoreQrPage';

export const generateMetadata = metaPagina({
  path: '/lettore-qr-code',
  title: 'Lettore QR Code online gratis: scansiona da foto',
  description: 'Scansiona un QR Code online con la fotocamera o da foto e screenshot. Gratis e senza app: legge link, WiFi, contatti e SMS, in privato.',
});

export default conSchema(LettoreQrPage, { path: '/lettore-qr-code', nome: 'Lettore QR Code online', extra: [{ domande: FAQ_LETTORE }] });
