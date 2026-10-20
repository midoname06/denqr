'use client';

import { NumeriReali } from '@/components/home/NumeriReali';
import { Section, TestimonialGrid } from '@/components/site/Sections';
import { HomeHero } from '@/components/home/HomeHero';
import {
  AllTypesSection,
  AnalyticsSection,
  FeatureCards,
  FinalCta,
  QrTypeMenu,
  SocialProof,
  SolutionsSection,
  StatsBand,
  StepsSection,
} from '@/components/home/HomeSections';
import { QrBuilder } from '@/components/qr/QrBuilder';
import { Accordion } from '@/components/ui/Accordion';
import { QR_TYPES_BY_SLUG, getQrType } from '@/mock/qrTypes';
import { HOME_FAQ, HOME_TESTIMONIALS } from '@/mock/pageContent';
import { useT } from '@/i18n/Traduzioni';

/**
 * Homepage.
 *
 * Il percorso è quello di una home SaaS: si dice cosa fa il prodotto (hero),
 * lo si fa provare subito (builder inline), si mostra dove serve (soluzioni),
 * come si usa (tre passi), cosa si ottiene dopo (statistiche) e si chiude
 * sull'iscrizione.
 *
 * Il builder resta dov'era, all'ancora `#builder`: è la funzione che converte
 * di più e ogni CTA "Crea il tuo QR Code" punta lì. La riga dei tipi in cima
 * non è più `TypeChipRow` ma `QrTypeMenu`, una versione più larga e leggibile
 * per la home — `TypeChipRow` resta intatto e in uso su `/genera/[slug]`.
 *
 * I testi stanno in `content/home.ts`, non qui: è il punto unico da tradurre
 * quando il sito diventerà multilingua.
 */

/**
 * Campi mostrati dal builder in home: uno solo per tipo, più la scelta
 * statico/dinamico. Il form completo vive su `/genera/<slug>`.
 */
const HOME_FIELDS = [
  'mode',
  'url',
  'text',
  'ssid',
  'phone',
  'to',
  'address',
  'appName',
  'title',
  'firstName',
  'placeUrl',
  'venue',
  'file',
];

const HOME_DEFAULT_SLUG = 'sito-web';

export function HomePage() {
  const tr = useT();
  const type = getQrType(HOME_DEFAULT_SLUG) ?? QR_TYPES_BY_SLUG.get('sito-web')!;

  return (
    <>
      <HomeHero />
      <QrTypeMenu />

      {/* ------------------------------ Builder ----------------------------- */}
      <section id="builder" className="scroll-mt-24 pt-8 pb-12 lg:pt-10 lg:pb-16">
        <div className="container-site">
          <QrBuilder
            key={type.id}
            type={type}
            customizerTitle="Personalizza il tuo QR Code"
            fieldNames={HOME_FIELDS}
          />
        </div>
      </section>

      <StatsBand />
      {/* Numeri veri dal database: si mostra da sé solo sopra una soglia. */}
      <NumeriReali />

      {/* Vuota finché non ci sono loghi clienti veri: si nasconde da sola. */}
      <SocialProof />

      <SolutionsSection />
      <StepsSection />
      <AnalyticsSection />
      <FeatureCards />

      <AllTypesSection />

      {/* ---------------------------- Testimonianze -------------------------- */}
      {/* Si mostra da sé solo quando `HOME_TESTIMONIALS` contiene citazioni
          vere e autorizzate — stessa regola di `SocialProof`. Vedi il
          commento su `HOME_TESTIMONIALS` in `mock/pageContent.ts`. */}
      {HOME_TESTIMONIALS.length > 0 && (
        <Section title={tr("Cosa dicono i nostri clienti")} tone="canvas">
          <TestimonialGrid items={HOME_TESTIMONIALS} />
        </Section>
      )}

      {/* --------------------------- Domande frequenti ----------------------- */}
      <Section title={tr("Domande frequenti")} className="pb-12">
        <Accordion items={HOME_FAQ} />
      </Section>

      <FinalCta />
    </>
  );
}
