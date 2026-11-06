import type { Articolo } from './tipi';
import { DATI_GUIDE } from './dati';
import { CorpoIt as MenuIt } from './corpo/menu-qr-code-ristorante.it';
import { CorpoEn as MenuEn } from './corpo/menu-qr-code-ristorante.en';
import { CorpoEs as MenuEs } from './corpo/menu-qr-code-ristorante.es';
import { CorpoFr as MenuFr } from './corpo/menu-qr-code-ristorante.fr';
import { CorpoDe as MenuDe } from './corpo/menu-qr-code-ristorante.de';
import { CorpoPt as MenuPt } from './corpo/menu-qr-code-ristorante.pt';
import { CorpoIt as StaticoIt } from './corpo/qr-code-statico-o-dinamico.it';
import { CorpoFr as StaticoFr } from './corpo/qr-code-statico-o-dinamico.fr';
import { CorpoDe as StaticoDe } from './corpo/qr-code-statico-o-dinamico.de';
import { CorpoPt as StaticoPt } from './corpo/qr-code-statico-o-dinamico.pt';
import { CorpoEn as StaticoEn } from './corpo/qr-code-statico-o-dinamico.en';
import { CorpoEs as StaticoEs } from './corpo/qr-code-statico-o-dinamico.es';
import { CorpoIt as WifiIt } from './corpo/qr-code-wifi.it';
import { CorpoEn as WifiEn } from './corpo/qr-code-wifi.en';
import { CorpoEs as WifiEs } from './corpo/qr-code-wifi.es';
import { CorpoFr as WifiFr } from './corpo/qr-code-wifi.fr';
import { CorpoDe as WifiDe } from './corpo/qr-code-wifi.de';
import { CorpoPt as WifiPt } from './corpo/qr-code-wifi.pt';
import { CorpoIt as VcardIt } from './corpo/qr-code-biglietto-da-visita.it';
import { CorpoEn as VcardEn } from './corpo/qr-code-biglietto-da-visita.en';
import { CorpoEs as VcardEs } from './corpo/qr-code-biglietto-da-visita.es';
import { CorpoFr as VcardFr } from './corpo/qr-code-biglietto-da-visita.fr';
import { CorpoDe as VcardDe } from './corpo/qr-code-biglietto-da-visita.de';
import { CorpoPt as VcardPt } from './corpo/qr-code-biglietto-da-visita.pt';
import { CorpoIt as StampaIt } from './corpo/stampare-qr-code.it';
import { CorpoEn as StampaEn } from './corpo/stampare-qr-code.en';
import { CorpoEs as StampaEs } from './corpo/stampare-qr-code.es';
import { CorpoFr as StampaFr } from './corpo/stampare-qr-code.fr';
import { CorpoDe as StampaDe } from './corpo/stampare-qr-code.de';
import { CorpoPt as StampaPt } from './corpo/stampare-qr-code.pt';
import { CorpoIt as StatisticheIt } from './corpo/statistiche-qr-code.it';
import { CorpoEn as StatisticheEn } from './corpo/statistiche-qr-code.en';
import { CorpoEs as StatisticheEs } from './corpo/statistiche-qr-code.es';
import { CorpoFr as StatisticheFr } from './corpo/statistiche-qr-code.fr';
import { CorpoDe as StatisticheDe } from './corpo/statistiche-qr-code.de';
import { CorpoPt as StatistichePt } from './corpo/statistiche-qr-code.pt';
import { CorpoIt as RecensioniIt } from './corpo/qr-code-recensioni-google.it';
import { CorpoEn as RecensioniEn } from './corpo/qr-code-recensioni-google.en';
import { CorpoEs as RecensioniEs } from './corpo/qr-code-recensioni-google.es';
import { CorpoFr as RecensioniFr } from './corpo/qr-code-recensioni-google.fr';
import { CorpoDe as RecensioniDe } from './corpo/qr-code-recensioni-google.de';
import { CorpoPt as RecensioniPt } from './corpo/qr-code-recensioni-google.pt';
import { CorpoIt as LogoIt } from './corpo/qr-code-con-logo.it';
import { CorpoFr as LogoFr } from './corpo/qr-code-con-logo.fr';
import { CorpoDe as LogoDe } from './corpo/qr-code-con-logo.de';
import { CorpoPt as LogoPt } from './corpo/qr-code-con-logo.pt';
import { CorpoEn as LogoEn } from './corpo/qr-code-con-logo.en';
import { CorpoEs as LogoEs } from './corpo/qr-code-con-logo.es';
import { CorpoIt as CreareIt } from './corpo/come-creare-un-qr-code.it';
import { CorpoEn as CreareEn } from './corpo/come-creare-un-qr-code.en';
import { CorpoEs as CreareEs } from './corpo/come-creare-un-qr-code.es';
import { CorpoFr as CreareFr } from './corpo/come-creare-un-qr-code.fr';
import { CorpoDe as CreareDe } from './corpo/come-creare-un-qr-code.de';
import { CorpoPt as CrearePt } from './corpo/come-creare-un-qr-code.pt';
import { CorpoIt as WhatsappWebIt } from './corpo/whatsapp-web-qr-code.it';
import { CorpoEn as WhatsappWebEn } from './corpo/whatsapp-web-qr-code.en';
import { CorpoEs as WhatsappWebEs } from './corpo/whatsapp-web-qr-code.es';
import { CorpoFr as WhatsappWebFr } from './corpo/whatsapp-web-qr-code.fr';
import { CorpoDe as WhatsappWebDe } from './corpo/whatsapp-web-qr-code.de';
import { CorpoPt as WhatsappWebPt } from './corpo/whatsapp-web-qr-code.pt';
import { CorpoIt as RotondoIt } from './corpo/qr-code-rotondo.it';
import { CorpoEn as RotondoEn } from './corpo/qr-code-rotondo.en';
import { CorpoEs as RotondoEs } from './corpo/qr-code-rotondo.es';
import { CorpoFr as RotondoFr } from './corpo/qr-code-rotondo.fr';
import { CorpoDe as RotondoDe } from './corpo/qr-code-rotondo.de';
import { CorpoPt as RotondoPt } from './corpo/qr-code-rotondo.pt';
import { CorpoIt as VideoIt } from './corpo/qr-code-video.it';
import { CorpoEn as VideoEn } from './corpo/qr-code-video.en';
import { CorpoEs as VideoEs } from './corpo/qr-code-video.es';
import { CorpoFr as VideoFr } from './corpo/qr-code-video.fr';
import { CorpoDe as VideoDe } from './corpo/qr-code-video.de';
import { CorpoPt as VideoPt } from './corpo/qr-code-video.pt';

/**
 * Guide di Risorse, dalla più recente. Ogni guida esiste in tutte e sei le
 * lingue (`/risorse/*` è tra le pagine tradotte, `i18n/lingue.ts`).
 *
 * Per aggiungerne una: dati in `dati.ts` (sei lingue), un file per lingua in
 * `corpo/`, voce qui sotto. Finisce da sola in sitemap ed elenco Guide.
 */
const CORPI: Record<string, Articolo['corpo']> = {
  'menu-qr-code-ristorante': { it: MenuIt, en: MenuEn, es: MenuEs, fr: MenuFr, de: MenuDe, pt: MenuPt },
  'qr-code-statico-o-dinamico': { it: StaticoIt, en: StaticoEn, es: StaticoEs, fr: StaticoFr, de: StaticoDe, pt: StaticoPt },
  'qr-code-wifi': { it: WifiIt, en: WifiEn, es: WifiEs, fr: WifiFr, de: WifiDe, pt: WifiPt },
  'qr-code-biglietto-da-visita': { it: VcardIt, en: VcardEn, es: VcardEs, fr: VcardFr, de: VcardDe, pt: VcardPt },
  'stampare-qr-code': { it: StampaIt, en: StampaEn, es: StampaEs, fr: StampaFr, de: StampaDe, pt: StampaPt },
  'statistiche-qr-code': { it: StatisticheIt, en: StatisticheEn, es: StatisticheEs, fr: StatisticheFr, de: StatisticheDe, pt: StatistichePt },
  'qr-code-recensioni-google': { it: RecensioniIt, en: RecensioniEn, es: RecensioniEs, fr: RecensioniFr, de: RecensioniDe, pt: RecensioniPt },
  'qr-code-con-logo': { it: LogoIt, en: LogoEn, es: LogoEs, fr: LogoFr, de: LogoDe, pt: LogoPt },
  'come-creare-un-qr-code': { it: CreareIt, en: CreareEn, es: CreareEs, fr: CreareFr, de: CreareDe, pt: CrearePt },
  'whatsapp-web-qr-code': { it: WhatsappWebIt, en: WhatsappWebEn, es: WhatsappWebEs, fr: WhatsappWebFr, de: WhatsappWebDe, pt: WhatsappWebPt },
  'qr-code-rotondo': { it: RotondoIt, en: RotondoEn, es: RotondoEs, fr: RotondoFr, de: RotondoDe, pt: RotondoPt },
  'qr-code-video': { it: VideoIt, en: VideoEn, es: VideoEs, fr: VideoFr, de: VideoDe, pt: VideoPt },
};

export const ARTICOLI: Articolo[] = DATI_GUIDE.map((d) => {
  const corpo = CORPI[d.slug];
  if (!corpo) throw new Error(`Guida senza corpo: ${d.slug}`);
  return { ...d, corpo };
});

export const ARTICOLI_PER_SLUG = new Map(ARTICOLI.map((a) => [a.slug, a]));

export const percorsoArticolo = (slug: string) => `/risorse/${slug}`;
