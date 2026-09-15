'use client';

import { notFound, redirect } from 'next/navigation';
import { Hero } from '@/components/site/Hero';
import { HeroArt } from '@/components/site/HeroArt';
import { hasHeroArt } from '@/components/site/heroArtNames';
import {
  AnalyticsBand,
  CtaBand,
  FeatureGrid,
  Section,
  StepsRow,
  TypeChipRow,
  UseCaseGrid,
} from '@/components/site/Sections';
import { QrBuilder } from '@/components/qr/QrBuilder';
import { VCardBuilder } from '@/components/qr/VCardBuilder';
import { MultiLinkBuilder } from '@/components/qr/MultiLinkBuilder';
import { MenuBuilder } from '@/components/qr/MenuBuilder';
import { QrPreview } from '@/components/qr/QrPreview';
import { SLUG_ALIASES, getQrType } from '@/mock/qrTypes';
import { getPageContent } from '@/mock/pageContent';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D } from '@/mock/analytics';

/**
 * QrTypePage — template unico delle pagine "/genera/:slug".
 * Struttura, spaziature e componenti sono quelli dei mockup; i contenuti
 * arrivano da `mock/pageContent.ts` (uno per tipo di QR Code).
 *
 * Client Component (come le altre pagine): riceve buttons/icone Lucide come
 * dati per i componenti figli, che non attraversano il confine RSC come
 * props di un Server Component. Lo slug arriva come prop semplice dal thin
 * wrapper server `app/(site)/genera/[slug]/page.tsx`. `notFound()` funziona
 * comunque, perché il render iniziale avviene comunque lato server.
 */
export function QrTypePage({ slug }: { slug: string }) {
  // Vecchi slug (es. "immagine", "pdf") → tipo più generico ("file").
  if (SLUG_ALIASES[slug]) redirect(`/genera/${SLUG_ALIASES[slug]}`);

  const type = getQrType(slug);
  const content = getPageContent(slug);

  if (!type || !content) notFound();

  /* Illustrazione originale del mockup; i tipi non presenti nella cartella
     usano quella del generatore, senza introdurre nuova grafica. */
  const artName = hasHeroArt(type.slug) ? type.slug : 'generatore';

  /* Ritocco per singola illustrazione: app-store è l'unica verticale e
     stretta (un solo telefono), quindi appoggiata sul fondo come le altre
     risultava troppo bassa. Il margine la solleva restando entro il limite
     che tiene l'hero a 526px come ogni altra pagina. */
  const ART_TWEAK: Record<string, string> = { 'app-store': 'lg:mb-10' };

  return (
    <>
      {/* Hero identico in ogni pagina (stessa altezza della home): cambiano
          solo titolo, testo e illustrazione. Eyebrow e bullets non sono più
          nell'hero — il primo ripeteva il titolo, i secondi sono già la
          griglia "Perché usare…" poco più sotto — ed erano gli unici blocchi
          che rendevano alcuni hero più alti di altri. */}
      <Hero
        breadcrumb={[
          { label: 'Home', to: '/' },
          { label: `QR ${type.name}` },
        ]}
        title={content.heroTitle}
        titleAccent={content.heroAccent}
        inlineAccent={content.heroInline ?? content.heroTitle.length <= 3}
        subtitle={content.heroSubtitle}
        cta={{ label: `Crea il tuo QR ${type.name}`, to: '#builder' }}
        showSocials={content.showSocials}
        compact
        visualBleed="tight"
        visual={
          <div className="relative max-w-[380px]">
            <HeroArt
              name={artName}
              size="md"
              alt={`Anteprima di un QR Code ${type.name} su smartphone`}
              className={ART_TWEAK[artName]}
            />
          </div>
        }
      />

      {/* Presente e fissa (sticky) in ogni pagina tipo, non solo dove
          `showChipRow` era esplicitamente true. */}
      <TypeChipRow activeSlug={type.slug} />

      <section id="builder" className="scroll-mt-24 pt-5 pb-12 lg:pt-6 lg:pb-14">
        <div className="container-site">
          {/* La vCard ha un builder suo: il prodotto è la pagina-biglietto
              che si apre scansionando, non il disegno del codice, quindi il
              modello della card si sceglie per primo e i dati vengono dopo. */}
          {type.id === 'vcard' ? (
            <VCardBuilder type={type} />
          ) : type.id === 'multilink' ? (
            /* La pagina-link ha un Passo 1 tutto suo: si costruisce una
               pagina, non si compila un campo. */
            <MultiLinkBuilder type={type} />
          ) : type.id === 'menu' ? (
            /* Il menu digitale: sezioni e piatti, anteprima del telefono. */
            <MenuBuilder type={type} />
          ) : (
            <QrBuilder
              type={type}
              formTitle={content.formTitle}
              formSubtitle={content.formSubtitle}
              previewCaption={content.previewCaption}
              customizerTitle="Personalizza il tuo QR Code"
            />
          )}
        </div>
      </section>

      <Section title={content.featuresTitle} tone="canvas">
        <FeatureGrid
          features={content.features}
          columns={content.features.length >= 6 ? 6 : 5}
        />
      </Section>

      {content.steps && (
        <Section title={content.stepsTitle ?? 'Come funziona?'}>
          <StepsRow steps={content.steps} />
        </Section>
      )}

      {content.useCases && (
        <Section title={content.useCasesTitle ?? 'Dove puoi usarlo'} tone="canvas">
          <UseCaseGrid items={content.useCases} columns={4} />
        </Section>
      )}

      {content.showAnalytics && (
        <Section>
          <AnalyticsBand
            title={
              <>
                {content.analyticsTitle}
                {content.analyticsAccent && (
                  <span className="text-yellow-500">{content.analyticsAccent}</span>
                )}
              </>
            }
            description={content.analyticsDescription}
            ctaLabel="Scopri i vantaggi"
            series={SCANS_30D}
            devices={DEVICES}
            totals={DASHBOARD_TOTALS}
          />
        </Section>
      )}

      <CtaBand
        title={content.ctaTitle}
        accent={content.ctaAccent}
        description={content.ctaDescription}
        cta={{ label: content.ctaLabel, to: '#builder' }}
        visual={
          <div className="rounded-panel bg-white p-4">
            <QrPreview payload={`${type.id}-cta`} size={124} />
          </div>
        }
      />
    </>
  );
}
