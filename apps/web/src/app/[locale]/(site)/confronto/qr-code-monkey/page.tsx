import { metaPagina } from '@/lib/seo';
import { JsonLd, PREZZI_SEO, briciole, domande } from '@/lib/jsonLd';
import { LINGUA_BASE, eLingua } from '@/i18n/lingue';
import { FAQ_MONKEY } from '@/content/confrontoMonkey';
import { ConfrontoMonkeyPage } from '@/views/ConfrontoMonkeyPage';

const PATH = '/confronto/qr-code-monkey';

export const generateMetadata = metaPagina({
  path: PATH,
  title: 'QRCode Monkey o DenQr? Il confronto per scegliere',
  description: 'QR Code Monkey e DenQr a confronto: QR statici gratis, QR dinamici, statistiche, formati e prezzi. Le differenze verificate per scegliere il generatore.',
});

/** Prezzo mensile all'italiana ("5,99"), dai prezzi pubblici di `PREZZI_SEO`. */
const euro = (n: number) => n.toFixed(2).replace('.', ',');

/* Pagina scritta solo in italiano (non è in `TRADOTTE`): niente traduttore. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lingua = eLingua(locale) ? locale : LINGUA_BASE;
  return (
    <>
      <JsonLd
        dati={[
          briciole(lingua, [
            { nome: 'Home', path: '/' },
            { nome: 'DenQr e QR Code Monkey a confronto', path: PATH },
          ]),
          domande(FAQ_MONKEY),
        ]}
      />
      <ConfrontoMonkeyPage prezzi={{ starter: euro(PREZZI_SEO.starter.mese), pro: euro(PREZZI_SEO.pro.mese) }} />
    </>
  );
}
