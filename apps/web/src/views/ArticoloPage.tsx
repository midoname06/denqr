import { Hero } from '@/components/site/Hero';
import { CtaBand } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { CLASSI_TESTO } from '@/components/legal/LegalPage';
import type { Articolo } from '@/content/articoli/tipi';

const dataLunga = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

/**
 * Pagina di un articolo di Risorse: hero compatto con titolo e data, testo a
 * colonna singola (stesso stile delle pagine legali), domande e invito finale.
 */
export function ArticoloPage({ articolo }: { articolo: Articolo }) {
  const { Corpo } = articolo;
  return (
    <>
      <Hero
        eyebrow="Guida"
        title={articolo.titolo}
        subtitle={`${dataLunga(articolo.aggiornato ?? articolo.pubblicato)} · ${articolo.minuti} minuti di lettura`}
        cta={null}
        compact
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Risorse', to: '/risorse' }, { label: 'Guida' }]}
      />
      <article className={`${CLASSI_TESTO} [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-3 [&_ol]:pl-6`}>
        <Corpo />
      </article>
      <section className="bg-canvas py-14 lg:py-16">
        <div className="container-site max-w-[780px]">
          <h2 className="text-display-section text-ink">Domande frequenti</h2>
          <Accordion items={articolo.domande} className="mt-6" />
        </div>
      </section>
      <div className="pt-14">
        <CtaBand
          title={articolo.cta.titolo}
          accent={articolo.cta.accento}
          description={articolo.cta.testo}
          cta={{ label: articolo.cta.label, to: articolo.cta.to }}
        />
      </div>
    </>
  );
}
