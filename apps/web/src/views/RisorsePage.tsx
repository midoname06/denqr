'use client';

import { BookOpen, Lightbulb } from 'lucide-react';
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
        photoSrc="/page-hero/3d-risorse.webp"
        photoW={900}
        photoH={900}
        photoAlt="Una pila di libri con una lampadina e una lente d’ingrandimento"
        cards={[
          { icon: BookOpen, label: 'Guide passo passo', position: 'top-[8%] -left-4 lg:-left-10' },
          { icon: Lightbulb, label: 'Risposte rapide', position: 'bottom-[12%] -right-2 lg:-right-8' },
        ]}
      />

      <Section title="Esplora le risorse">
        <FeatureGrid features={RESOURCE_ITEMS} columns={6} />
      </Section>

      <Section title="Domande frequenti" tone="canvas">
        <div id="faq" className="scroll-mt-24">
          <Accordion items={HOME_FAQ} />
        </div>
      </Section>

      <CtaBand
        title="Non trovi quello"
        accent="che cerchi?"
        description="Il nostro team di supporto risponde entro 24 ore lavorative."
        cta={{ label: 'Contatta il supporto', to: '/contatti' }}
      />
    </>
  );
}
