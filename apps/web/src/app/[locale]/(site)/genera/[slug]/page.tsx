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

/**
 * Titolo e descrizione di ogni tipo di QR: quelli scritti per Google in
 * `content/seoTipi.ts`; per un tipo nuovo non ancora lì, ricavati dai testi
 * della pagina ("Generatore QR Code WiFi gratis" e il sottotitolo dell'hero).
 * Gli alias (es. /genera/pdf) hanno come canonico la pagina del tipo principale,
 * tranne in italiano dove /genera/pdf e /genera/immagine hanno una pagina
 * propria sopra il generatore di File (`content/pagineFile.ts`).
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const lingua = eLingua(locale) ? locale : LINGUA_BASE;
  const t = await traduttore(lingua);
  const variante = lingua === 'it' ? PAGINE_FILE[slug] : undefined;
  if (variante) return pagina({ path: `/genera/${slug}`, title: variante.title, description: variante.description, lingua });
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
  const t = await traduttore(lingua);
  const variante = lingua === 'it' ? PAGINE_FILE[slug] : undefined;
  if (variante) {
    const percorso = `/genera/${slug}`;
    return (
      <>
        <JsonLd
          dati={[
            briciole(lingua, [
              { nome: 'Home', path: '/' },
              { nome: 'Tutti i tipi di QR Code', path: '/genera' },
              { nome: variante.nome, path: percorso },
            ]),
            ...paginaStrumento(lingua, percorso, variante.nome, variante.description),
            domande(variante.faq),
          ]}
        />
        <QrTypePage slug="file" faq={variante.faq} variante={{ ...variante, slug }} />
      </>
    );
  }
  const principale = SLUG_ALIASES[slug] ?? slug;
  const tipo = QR_TYPES_BY_SLUG.get(principale);
  const path = `/genera/${principale}`;
  const nome = t('Generatore QR Code {tipo} gratis', { tipo: t(tipo?.name ?? '') });
  const seo = SEO_TIPI[principale];
  // Le FAQ dei tipi esistono solo in italiano: pagina e dati strutturati le hanno solo lì.
  const faq = lingua === 'it' ? FAQ_TIPI[principale] : undefined;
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
            ...paginaStrumento(lingua, path, nome, seo ? t(seo.description) : t(tipo.description)),
            ...(faq ? [domande(faq)] : []),
          ]}
        />
      )}
      <QrTypePage slug={slug} faq={faq} />
    </>
  );
}
