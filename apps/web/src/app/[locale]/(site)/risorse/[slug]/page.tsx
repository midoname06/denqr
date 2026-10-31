import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICOLI, ARTICOLI_PER_SLUG, percorsoArticolo } from '@/content/articoli';
import { eLinguaGuida, lingueDellaGuida } from '@/content/articoli/tipi';
import { JsonLd, articolo as schemaArticolo, briciole, domande } from '@/lib/jsonLd';
import { pagina } from '@/lib/seo';
import { ArticoloPage } from '@/views/ArticoloPage';

/* Ogni guida nelle sue lingue (sempre it/en/es, alcune anche fr/de). Una
   lingua che manca non arriva qui: il middleware la rimanda all'italiano. */
export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICOLI.flatMap((a) => lingueDellaGuida(a).map((locale) => ({ locale, slug: a.slug })));
}

const NOMI = {
  it: { home: 'Home', risorse: 'Risorse' },
  en: { home: 'Home', risorse: 'Resources' },
  es: { home: 'Inicio', risorse: 'Recursos' },
  fr: { home: 'Accueil', risorse: 'Ressources' },
  de: { home: 'Start', risorse: 'Ressourcen' },
  pt: { home: 'Início', risorse: 'Recursos' },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const a = ARTICOLI_PER_SLUG.get(slug);
  const t = a && eLinguaGuida(locale) ? a.testi[locale] : undefined;
  if (!a || !t || !eLinguaGuida(locale)) return {};
  return pagina({ path: percorsoArticolo(a.slug), title: t.titolo, description: t.descrizione, lingua: locale });
}

export default async function Page({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const a = ARTICOLI_PER_SLUG.get(slug);
  const t = a && eLinguaGuida(locale) ? a.testi[locale] : undefined;
  if (!a || !t || !eLinguaGuida(locale)) notFound();
  const path = percorsoArticolo(a.slug);
  return (
    <>
      <JsonLd
        dati={[
          briciole(locale, [
            { nome: NOMI[locale].home, path: '/' },
            { nome: NOMI[locale].risorse, path: '/risorse' },
            { nome: t.titolo, path },
          ]),
          schemaArticolo(a, path, locale),
          domande(t.domande),
        ]}
      />
      <ArticoloPage articolo={a} lingua={locale} />
    </>
  );
}
