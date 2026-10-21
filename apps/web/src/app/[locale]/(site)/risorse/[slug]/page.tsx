import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICOLI, ARTICOLI_PER_SLUG, percorsoArticolo } from '@/content/articoli';
import { JsonLd, articolo as schemaArticolo, briciole, domande } from '@/lib/jsonLd';
import { pagina } from '@/lib/seo';
import { LINGUA_BASE } from '@/i18n/lingue';
import { ArticoloPage } from '@/views/ArticoloPage';

/* Solo in italiano: nelle altre lingue il middleware rimanda alla versione
   italiana, quindi si pre-costruiscono solo le pagine `it`. */
export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICOLI.map((a) => ({ locale: LINGUA_BASE, slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = ARTICOLI_PER_SLUG.get((await params).slug);
  if (!a) return {};
  return pagina({ path: percorsoArticolo(a.slug), title: a.titolo, description: a.descrizione });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = ARTICOLI_PER_SLUG.get((await params).slug);
  if (!a) notFound();
  const path = percorsoArticolo(a.slug);
  return (
    <>
      <JsonLd
        dati={[
          briciole(LINGUA_BASE, [
            { nome: 'Home', path: '/' },
            { nome: 'Risorse', path: '/risorse' },
            { nome: a.titolo, path },
          ]),
          schemaArticolo(a, path),
          domande(a.domande),
        ]}
      />
      <ArticoloPage articolo={a} />
    </>
  );
}
