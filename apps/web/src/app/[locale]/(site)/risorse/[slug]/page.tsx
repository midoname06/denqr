import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICOLI, ARTICOLI_PER_SLUG, percorsoArticolo } from '@/content/articoli';
import { LINGUE_GUIDE, eLinguaGuida } from '@/content/articoli/tipi';
import { JsonLd, articolo as schemaArticolo, briciole, domande } from '@/lib/jsonLd';
import { pagina } from '@/lib/seo';
import { ArticoloPage } from '@/views/ArticoloPage';

/* Le guide esistono in italiano, inglese e spagnolo. Fr e de non arrivano
   qui: il middleware le rimanda alla versione italiana. */
export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICOLI.flatMap((a) => LINGUE_GUIDE.map((locale) => ({ locale, slug: a.slug })));
}

const NOMI = {
  it: { home: 'Home', risorse: 'Risorse' },
  en: { home: 'Home', risorse: 'Resources' },
  es: { home: 'Inicio', risorse: 'Recursos' },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const a = ARTICOLI_PER_SLUG.get(slug);
  if (!a || !eLinguaGuida(locale)) return {};
  const t = a.testi[locale];
  return pagina({ path: percorsoArticolo(a.slug), title: t.titolo, description: t.descrizione, lingua: locale });
}

export default async function Page({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const a = ARTICOLI_PER_SLUG.get(slug);
  if (!a || !eLinguaGuida(locale)) notFound();
  const t = a.testi[locale];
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
