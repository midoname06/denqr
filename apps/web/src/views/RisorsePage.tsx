'use client';

import { Hero } from '@/components/site/Hero';
import { CtaBand, FeatureGrid, Section } from '@/components/site/Sections';
import { HeroArt } from '@/components/site/HeroArt';
import { Accordion } from '@/components/ui/Accordion';
import { HOME_FAQ, RESOURCE_ITEMS } from '@/mock/pageContent';

/** Pagina Risorse — guide, casi d'uso e FAQ complete, con i blocchi del DS. */
export function RisorsePage() {
  return (
    <>
      <Hero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Risorse' }]}
        title="RISORSE"
        titleAccent="GUIDE, CASI D’USO E FAQ"
        subtitle="Tutto quello che serve per creare QR Code che funzionano davvero, dalla stampa alla misurazione."
        cta={{ label: 'Vai alle FAQ', to: '#faq' }}
        compact
        visual={
          <HeroArt
            name="immagine"
            size="md"
            alt="Un QR Code generato da un'immagine"
          />
        }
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
