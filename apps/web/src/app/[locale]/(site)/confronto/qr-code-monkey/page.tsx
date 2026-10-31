import { metaPagina } from '@/lib/seo';
import { JsonLd, PREZZI_SEO, briciole, domande } from '@/lib/jsonLd';
import { LINGUA_BASE, eLingua } from '@/i18n/lingue';
import { traduttore } from '@/i18n/server';
import { FAQ_MONKEY } from '@/content/confrontoMonkey';
import { ConfrontoMonkeyPage } from '@/views/ConfrontoMonkeyPage';

const PATH = '/confronto/qr-code-monkey';

export const generateMetadata = metaPagina({
  path: PATH,
  title: 'QRCode Monkey o DenQr? Il confronto per scegliere',
  description: 'QR Code Monkey e DenQr a confronto: QR statici gratis, QR dinamici, statistiche, formati e prezzi. Le differenze verificate per scegliere il generatore.',
});

/** Prezzo mensile dai prezzi pubblici di `PREZZI_SEO`: "5.99" in inglese, "5,99" nelle altre lingue. */
const euro = (n: number, lingua: string) => (lingua === 'en' ? n.toFixed(2) : n.toFixed(2).replace('.', ','));

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lingua = eLingua(locale) ? locale : LINGUA_BASE;
  const t = await traduttore(lingua);
  return (
    <>
      <JsonLd
        dati={[
          briciole(lingua, [
            { nome: t('Home'), path: '/' },
            { nome: t('DenQr e QR Code Monkey a confronto'), path: PATH },
          ]),
          domande(FAQ_MONKEY.map((f) => ({ question: t(f.question), answer: t(f.answer) }))),
        ]}
      />
      <ConfrontoMonkeyPage prezzi={{ starter: euro(PREZZI_SEO.starter.mese, lingua), pro: euro(PREZZI_SEO.pro.mese, lingua) }} />
    </>
  );
}
