import { VOTI_MINIMI_GOOGLE, type RiepilogoValutazione } from '@qrv/core';
import type { ComponentType } from 'react';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { LINGUA_BASE, eLingua, percorsoInLingua, type Lingua } from '@/i18n/lingue';
import { traduttore } from '@/i18n/server';
import { HOME_FAQ } from '@/mock/pageContent';
import type { DatiGuida, LinguaGuida } from '@/content/articoli/tipi';

/**
 * Dati strutturati (schema.org, JSON-LD) per Google: dicono in modo preciso
 * che cos'è il sito, quanto costa e dove sta ogni pagina nella gerarchia.
 *
 * Regola: nei dati strutturati va solo ciò che la pagina mostra davvero
 * (prezzi, domande, nomi). Niente valutazioni o recensioni inventate: Google
 * penalizza il markup che non corrisponde al contenuto.
 */

/**
 * Prezzi in euro, uguali a `packages/db/src/plans.ts` (centesimi / 100).
 * `apps/api/test/jsonld.test.ts` fallisce se i due elenchi si allontanano.
 */
export const PREZZI_SEO = {
  free: { nome: 'Free', mese: 0, anno: 0 },
  starter: { nome: 'Starter', mese: 5.99, anno: 49.9 },
  pro: { nome: 'Pro', mese: 9.99, anno: 99.9 },
} as const;

const SOCIAL = [
  'https://www.facebook.com/profile.php?id=61595676565463',
  'https://www.instagram.com/denqr_official/',
  'https://www.linkedin.com/company/denqr/',
  'https://www.youtube.com/@denqr_official',
  'https://x.com/denqr_official',
];

const ID_ORGANIZZAZIONE = `${SITE_URL}/#organizzazione`;
const ID_SITO = `${SITE_URL}/#sito`;

const url = (path: string, lingua: Lingua) => `${SITE_URL}${percorsoInLingua(path, lingua) === '/' ? '' : percorsoInLingua(path, lingua)}`;

export function organizzazione() {
  return {
    '@type': 'Organization',
    '@id': ID_ORGANIZZAZIONE,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    email: 'supporto@denqr.com',
    sameAs: SOCIAL,
  };
}

export function sito(lingua: Lingua) {
  return {
    '@type': 'WebSite',
    '@id': ID_SITO,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: lingua,
    publisher: { '@id': ID_ORGANIZZAZIONE },
  };
}

export function applicazione(lingua: Lingua, descrizione: string) {
  const offerte = Object.values(PREZZI_SEO).map((p) => ({
    '@type': 'Offer',
    name: p.nome,
    price: p.mese.toFixed(2),
    priceCurrency: 'EUR',
    url: url('/prezzi', lingua),
    availability: 'https://schema.org/InStock',
    priceSpecification: [
      { '@type': 'UnitPriceSpecification', price: p.mese.toFixed(2), priceCurrency: 'EUR', unitCode: 'MON' },
      ...(p.anno > 0 ? [{ '@type': 'UnitPriceSpecification', price: p.anno.toFixed(2), priceCurrency: 'EUR', unitCode: 'ANN' }] : []),
    ],
  }));
  return {
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    url: url('/', lingua),
    description: descrizione,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: lingua,
    offers: offerte,
    publisher: { '@id': ID_ORGANIZZAZIONE },
  };
}

export function briciole(lingua: Lingua, voci: { nome: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: voci.map((v, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: v.nome,
      item: url(v.path, lingua),
    })),
  };
}

/**
 * Pagina di un tipo di QR (/genera/<tipo>): la pagina e lo strumento gratuito
 * che contiene. Solo il prezzo vero del generatore (0 €, i QR statici non
 * richiedono account), niente valutazioni.
 */
/**
 * `valutazione`: voti veri del riquadro "vota questo generatore"; va nei dati
 * strutturati solo da VOTI_MINIMI_GOOGLE voti (la pagina la mostra già da meno).
 */
export function paginaStrumento(lingua: Lingua, path: string, nome: string, descrizione: string, valutazione?: RiepilogoValutazione) {
  const indirizzo = url(path, lingua);
  return [
    {
      '@type': 'WebPage',
      '@id': `${indirizzo}#pagina`,
      url: indirizzo,
      name: nome,
      description: descrizione,
      inLanguage: lingua,
      isPartOf: { '@id': ID_SITO },
      mainEntity: { '@id': `${indirizzo}#strumento` },
    },
    {
      '@type': 'WebApplication',
      '@id': `${indirizzo}#strumento`,
      name: nome,
      url: indirizzo,
      description: descrizione,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web',
      inLanguage: lingua,
      offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'EUR' },
      publisher: { '@id': ID_ORGANIZZAZIONE },
      ...(valutazione && valutazione.voti >= VOTI_MINIMI_GOOGLE
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: valutazione.media.toFixed(1),
              ratingCount: valutazione.voti,
              bestRating: 5,
              worstRating: 1,
            },
          }
        : {}),
    },
  ];
}

/** Articolo di Risorse: autore e editore sono l'organizzazione. */
export function articolo(a: DatiGuida, path: string, lingua: LinguaGuida) {
  const t = a.testi[lingua] ?? a.testi.it;
  return {
    '@type': 'Article',
    '@id': `${url(path, lingua)}#articolo`,
    headline: t.titolo,
    description: t.descrizione,
    inLanguage: lingua,
    datePublished: a.pubblicato,
    dateModified: a.aggiornato ?? a.pubblicato,
    mainEntityOfPage: url(path, lingua),
    image: `${SITE_URL}/og/denqr.png`,
    author: { '@id': ID_ORGANIZZAZIONE },
    publisher: { '@id': ID_ORGANIZZAZIONE },
  };
}

export function domande(voci: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: voci.map((v) => ({
      '@type': 'Question',
      name: v.question,
      acceptedAnswer: { '@type': 'Answer', text: v.answer },
    })),
  };
}

/** Inserisce i dati strutturati nella pagina. `<` va escapato: chiude il tag `<script>`. */
export function JsonLd({ dati }: { dati: object | object[] }) {
  const lista = Array.isArray(dati) ? dati : [dati];
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': lista }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** `domande` = le FAQ della home; `{ domande: [...] }` = le FAQ della pagina stessa. */
type Extra = 'sito' | 'applicazione' | 'domande' | { domande: { question: string; answer: string }[] };

/**
 * Avvolge la vista di una pagina pubblica aggiungendo i suoi dati strutturati:
 * le briciole di pane (tranne la home) più gli `extra` richiesti. Usa il
 * `locale` della rotta, non gli header, così la pagina resta statica.
 */
export function conSchema(
  Vista: ComponentType<{ lingua?: Lingua }>,
  def: { path: string; nome: string; descrizione?: string; extra?: Extra[] },
) {
  return async function PaginaConSchema({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const lingua = eLingua(locale) ? locale : LINGUA_BASE;
    const t = await traduttore(lingua);
    const dati: object[] = [];
    if (def.path !== '/') dati.push(briciole(lingua, [{ nome: t('Home'), path: '/' }, { nome: t(def.nome), path: def.path }]));
    for (const e of def.extra ?? []) {
      if (e === 'sito') dati.push(organizzazione(), sito(lingua));
      if (e === 'applicazione') dati.push(applicazione(lingua, t(def.descrizione ?? '')));
      if (e === 'domande') dati.push(domande(HOME_FAQ.map((f) => ({ question: t(f.question), answer: t(f.answer) }))));
      if (typeof e === 'object') dati.push(domande(e.domande.map((f) => ({ question: t(f.question), answer: t(f.answer) }))));
    }
    return (
      <>
        {dati.length > 0 && <JsonLd dati={dati} />}
        <Vista lingua={lingua} />
      </>
    );
  };
}
