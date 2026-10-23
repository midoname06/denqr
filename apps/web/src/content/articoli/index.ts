import type { Articolo, LinguaGuida } from './tipi';
import { DATI_GUIDE } from './dati';
import { CorpoIt as MenuIt } from './corpo/menu-qr-code-ristorante.it';
import { CorpoEn as MenuEn } from './corpo/menu-qr-code-ristorante.en';
import { CorpoEs as MenuEs } from './corpo/menu-qr-code-ristorante.es';
import { CorpoIt as StaticoIt } from './corpo/qr-code-statico-o-dinamico.it';
import { CorpoEn as StaticoEn } from './corpo/qr-code-statico-o-dinamico.en';
import { CorpoEs as StaticoEs } from './corpo/qr-code-statico-o-dinamico.es';
import { CorpoIt as WifiIt } from './corpo/qr-code-wifi.it';
import { CorpoEn as WifiEn } from './corpo/qr-code-wifi.en';
import { CorpoEs as WifiEs } from './corpo/qr-code-wifi.es';
import { CorpoIt as VcardIt } from './corpo/qr-code-biglietto-da-visita.it';
import { CorpoEn as VcardEn } from './corpo/qr-code-biglietto-da-visita.en';
import { CorpoEs as VcardEs } from './corpo/qr-code-biglietto-da-visita.es';

/**
 * Guide di Risorse, dalla più recente. Ogni guida esiste in italiano, inglese
 * e spagnolo: `/risorse/*` è tra le pagine tradotte di en ed es
 * (`i18n/lingue.ts`), mentre fr e de rimandano alla versione italiana.
 *
 * Per aggiungerne una: dati in `dati.ts` (tre lingue), un file per lingua in
 * `corpo/`, voce qui sotto. Finisce da sola in sitemap ed elenco Guide.
 */
const CORPI: Record<string, Record<LinguaGuida, Articolo['corpo'][LinguaGuida]>> = {
  'menu-qr-code-ristorante': { it: MenuIt, en: MenuEn, es: MenuEs },
  'qr-code-statico-o-dinamico': { it: StaticoIt, en: StaticoEn, es: StaticoEs },
  'qr-code-wifi': { it: WifiIt, en: WifiEn, es: WifiEs },
  'qr-code-biglietto-da-visita': { it: VcardIt, en: VcardEn, es: VcardEs },
};

export const ARTICOLI: Articolo[] = DATI_GUIDE.map((d) => {
  const corpo = CORPI[d.slug];
  if (!corpo) throw new Error(`Guida senza corpo: ${d.slug}`);
  return { ...d, corpo };
});

export const ARTICOLI_PER_SLUG = new Map(ARTICOLI.map((a) => [a.slug, a]));

export const percorsoArticolo = (slug: string) => `/risorse/${slug}`;
