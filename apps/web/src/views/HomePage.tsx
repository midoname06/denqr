'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Section, TestimonialGrid } from '@/components/site/Sections';
import { HomeHero } from '@/components/home/HomeHero';
import {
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
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Accordion';
import { IconTile } from '@/components/ui/IconTile';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { QR_TYPES_BY_SLUG, getQrType } from '@/mock/qrTypes';
import { HOME_FAQ, HOME_TESTIMONIALS } from '@/mock/pageContent';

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

/** I tipi della griglia "TUTTI I TIPI DI QR CODE". */
const ALL_TYPES_GRID = [
  'sito-web',
  'vcard',
  'wifi',
  'whatsapp',
  'instagram',
  'facebook',
  'youtube',
  'file',
  'email',
  'sms',
  'posizione',
  'linkedin',
  'tiktok',
  'app-store',
]
  .map((s) => QR_TYPES_BY_SLUG.get(s))
  .filter((t): t is QrTypeDefinition => Boolean(t));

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
            previewBrackets={false}
          />
        </div>
      </section>

      <StatsBand />

      {/* Vuota finché non ci sono loghi clienti veri: si nasconde da sola. */}
      <SocialProof />

      <SolutionsSection />
      <StepsSection />
      <AnalyticsSection />
      <FeatureCards />

      {/* ------------------------- Tutti i tipi di QR ------------------------ */}
      <Section title="Tutti i tipi di QR Code">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {ALL_TYPES_GRID.map((t) => (
            <li key={t.id}>
              <Link href={`/genera/${t.slug}`} className="block h-full">
                <Card interactive padding="sm" className="flex h-full items-center gap-3">
                  <IconTile icon={t.icon} color={t.color} size="md" />
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-bold text-ink">{t.name}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                      {t.description}
                    </span>
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-7 text-center">
          <ButtonLink
            to="/genera"
            variant="primary"
            size="md"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            Scopri tutti i tipi di QR
          </ButtonLink>
        </div>
      </Section>

      {/* ---------------------------- Testimonianze -------------------------- */}
      {/* Si mostra da sé solo quando `HOME_TESTIMONIALS` contiene citazioni
          vere e autorizzate — stessa regola di `SocialProof`. Vedi il
          commento su `HOME_TESTIMONIALS` in `mock/pageContent.ts`. */}
      {HOME_TESTIMONIALS.length > 0 && (
        <Section title="Cosa dicono i nostri clienti" tone="canvas">
          <TestimonialGrid items={HOME_TESTIMONIALS} />
        </Section>
      )}

      {/* --------------------------- Domande frequenti ----------------------- */}
      <Section title="Domande frequenti" className="pb-12">
        <Accordion items={HOME_FAQ} />
      </Section>

      <FinalCta />
    </>
  );
}
