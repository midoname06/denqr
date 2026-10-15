'use client';

import { ArrowRight, BookOpen, Lightbulb } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, FeatureGrid, Section } from '@/components/site/Sections';
import { Accordion } from '@/components/ui/Accordion';
import { HOME_FAQ, RESOURCE_ITEMS } from '@/mock/pageContent';

/** Pagina Risorse — guide, casi d'uso e FAQ complete, con i blocchi del DS. */
export function RisorsePage() {
  return (
    <>
      <PageHero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Risorse' }]}
        badge="Risorse"
        title="Guide, casi d’uso"
        titleAccent="e domande frequenti"
        lead="Tutto quello che serve per creare QR Code che funzionano davvero, dalla stampa alla misurazione."
        ctaPrimary={{ label: 'Vai alle FAQ', to: '#faq' }}
        photoSrc="/page-hero/foto-risorse.jpg"
        photoW={960}
        photoH={1200}
        photoAlt="Una donna legge sorridendo da un tablet"
        cards={[
          { icon: BookOpen, label: 'Guide passo passo', position: 'top-[8%] -left-4 lg:-left-10' },
          { icon: Lightbulb, label: 'Risposte rapide', position: 'bottom-[12%] -right-2 lg:-right-8' },
        ]}
      />

      <Section title="Esplora le risorse">
        <FeatureGrid features={RESOURCE_ITEMS} columns={6} />
      </Section>

      {/* FAQ a due colonne: il titolo resta fermo a sinistra mentre si
          scorrono le domande; su telefono sta sopra. */}
      <section id="faq" className="scroll-mt-24 bg-canvas py-16 lg:py-24">
        <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start">
            <h2 className="text-display-section text-ink">Domande frequenti</h2>
            <p className="mt-4 max-w-[36ch] text-body-lg text-ink-muted">
              Le risposte rapide sulle cose che ci chiedono più spesso: QR dinamici, statistiche, formati e piani.
            </p>
            <ButtonLink to="/contatti" variant="outline" size="md" className="mt-7" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              Fai una domanda
            </ButtonLink>
          </div>
          <Accordion items={HOME_FAQ} defaultOpen={0} className="lg:-mt-2" />
        </div>
      </section>

      <CtaBand
        title="Non trovi quello"
        accent="che cerchi?"
        description="Il nostro team di supporto risponde entro 24 ore lavorative."
        cta={{ label: 'Contatta il supporto', to: '/contatti' }}
      />
    </>
  );
}
