import type { Metadata } from 'next';
import { QrTypePage } from '@/views/QrTypePage';
import { QR_TYPES_BY_SLUG, SLUG_ALIASES } from '@/mock/qrTypes';
import { getPageContent, sottotitoloHero } from '@/mock/pageContent';
import { descrizioneBreve, pagina } from '@/lib/seo';
import { traduttore } from '@/i18n/server';
import { LINGUA_BASE, eLingua } from '@/i18n/lingue';
import { JsonLd, briciole, domande, paginaStrumento } from '@/lib/jsonLd';
import { SEO_TIPI } from '@/content/seoTipi';
import { FAQ_TIPI } from '@/content/faqTipi';
import { PAGINE_FILE } from '@/content/pagineFile';
import { valutazioniStrumenti } from '@/lib/valutazioni';

/**
 * Titolo e descrizione di ogni tipo di QR: quelli scritti per Google in
 * `content/seoTipi.ts`; per un tipo nuovo non ancora lì, ricavati dai testi
 * della pagina ("Generatore QR Code WiFi gratis" e il sottotitolo dell'hero).
 * Gli alias (es. /genera/foto) hanno come canonico la pagina del tipo principale,
 * tranne /genera/pdf e /genera/immagine, che hanno una pagina propria sopra il
 * generatore di File (`content/pagineFile.ts`).
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const lingua = eLingua(locale) ? locale : LINGUA_BASE;
  const t = await traduttore(lingua);
  const variante = PAGINE_FILE[slug];
  if (variante) return pagina({ path: `/genera/${slug}`, title: t(variante.title), description: t(variante.description), lingua });
  const principale = SLUG_ALIASES[slug] ?? slug;
  const tipo = QR_TYPES_BY_SLUG.get(principale);
  if (!tipo) return {};
  const seo = SEO_TIPI[principale];
  if (seo) return pagina({ path: `/genera/${principale}`, title: t(seo.title), description: t(seo.description), lingua });
  const contenuto = getPageContent(principale);
  return pagina({
    path: `/genera/${principale}`,
    title: t('Generatore QR Code {tipo} gratis', { tipo: t(tipo.name) }),
    description: descrizioneBreve(contenuto?.heroSubtitle ? sottotitoloHero(contenuto, t) : t('{descrizione}. Crea il tuo QR Code {tipo} gratis con DenQr.', { descrizione: t(tipo.description), tipo: t(tipo.name) })),
    lingua,
  });
}

/** Next.js 15: i parametri dinamici arrivano come Promise. */
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const lingua = eLingua(locale) ? locale : LINGUA_BASE;
  const [t, valutazioni] = await Promise.all([traduttore(lingua), valutazioniStrumenti()]);
  const variante = PAGINE_FILE[slug];
  if (variante) {
    const percorso = `/genera/${slug}`;
    return (
      <>
        <JsonLd
          dati={[
            briciole(lingua, [
              { nome: t('Home'), path: '/' },
              { nome: t('Tutti i tipi di QR Code'), path: '/genera' },
              { nome: t(variante.nome), path: percorso },
            ]),
            ...paginaStrumento(lingua, percorso, t(variante.nome), t(variante.description), valutazioni[slug]),
            domande(variante.faq.map((f) => ({ question: t(f.question), answer: t(f.answer) }))),
          ]}
        />
        <QrTypePage slug="file" faq={variante.faq} variante={{ ...variante, slug }} valutazione={valutazioni[slug]} />
      </>
    );
  }
  const principale = SLUG_ALIASES[slug] ?? slug;
  const tipo = QR_TYPES_BY_SLUG.get(principale);
  const path = `/genera/${principale}`;
  const nome = t('Generatore QR Code {tipo} gratis', { tipo: t(tipo?.name ?? '') });
  const seo = SEO_TIPI[principale];
  const faq = FAQ_TIPI[principale];
  return (
    <>
      {tipo && (
        <JsonLd
          dati={[
            briciole(lingua, [
              { nome: t('Home'), path: '/' },
              { nome: t('Tutti i tipi di QR Code'), path: '/genera' },
              { nome, path },
            ]),
            ...paginaStrumento(lingua, path, nome, seo ? t(seo.description) : t(tipo.description), valutazioni[principale]),
            ...(faq ? [domande(faq.map((f) => ({ question: t(f.question), answer: t(f.answer) })))] : []),
          ]}
        />
      )}
      <QrTypePage slug={slug} faq={faq} valutazione={valutazioni[principale]} />
    </>
  );
}
