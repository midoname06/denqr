import { Hero } from '@/components/site/Hero';
import { CtaBand } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { CLASSI_TESTO } from '@/components/legal/LegalPage';
import type { Articolo, LinguaGuida } from '@/content/articoli/tipi';

const LOCALE_DATA: Record<LinguaGuida, string> = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR' };

const dataLunga = (iso: string, lingua: LinguaGuida) =>
  new Intl.DateTimeFormat(LOCALE_DATA[lingua], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

/* Testi dell'impaginazione nelle lingue delle guide. Niente "Guide" nudo in
   en e fr: è anche la chiave italiana del plurale e il dizionario la renderebbe "Guides". */
const UI: Record<LinguaGuida, { guida: string; home: string; risorse: string; lettura: (n: number) => string; domande: string }> = {
  it: { guida: 'Guida', home: 'Home', risorse: 'Risorse', lettura: (n) => `${n} minuti di lettura`, domande: 'Domande frequenti' },
  en: { guida: 'How-to guide', home: 'Home', risorse: 'Resources', lettura: (n) => `${n} min read`, domande: 'Frequently asked questions' },
  es: { guida: 'Guía', home: 'Inicio', risorse: 'Recursos', lettura: (n) => `${n} min de lectura`, domande: 'Preguntas frecuentes' },
  fr: { guida: 'Guide pratique', home: 'Accueil', risorse: 'Ressources', lettura: (n) => `${n} min de lecture`, domande: 'Questions fréquentes' },
  de: { guida: 'Anleitung', home: 'Start', risorse: 'Ressourcen', lettura: (n) => `${n} Min. Lesezeit`, domande: 'Häufige Fragen' },
  pt: { guida: 'Guia prático', home: 'Início', risorse: 'Recursos', lettura: (n) => `${n} min de leitura`, domande: 'Perguntas frequentes' },
};

/**
 * Pagina di una guida di Risorse, nella lingua richiesta: hero compatto con
 * titolo e data, testo a colonna singola (stesso stile delle pagine legali),
 * domande e invito finale.
 */
export function ArticoloPage({ articolo, lingua }: { articolo: Articolo; lingua: LinguaGuida }) {
  /* La pagina arriva solo nelle lingue della guida; l'italiano resta il ripiego. */
  const Corpo = articolo.corpo[lingua] ?? articolo.corpo.it;
  const t = articolo.testi[lingua] ?? articolo.testi.it;
  const ui = UI[lingua];
  return (
    <>
      <Hero
        eyebrow={ui.guida}
        title={t.titolo}
        subtitle={`${dataLunga(articolo.aggiornato ?? articolo.pubblicato, lingua)} · ${ui.lettura(articolo.minuti)}`}
        cta={null}
        compact
        breadcrumb={[{ label: ui.home, to: '/' }, { label: ui.risorse, to: '/risorse' }, { label: ui.guida }]}
      />
      <article className={`${CLASSI_TESTO} [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-3 [&_ol]:pl-6`}>
        <Corpo />
      </article>
      <section className="bg-canvas py-14 lg:py-16">
        <div className="container-site max-w-[780px]">
          <h2 className="text-display-section text-ink">{ui.domande}</h2>
          <Accordion items={t.domande} className="mt-6" />
        </div>
      </section>
      <div className="pt-14">
        <CtaBand title={t.cta.titolo} accent={t.cta.accento} description={t.cta.testo} cta={{ label: t.cta.label, to: t.cta.to }} />
      </div>
    </>
  );
}
