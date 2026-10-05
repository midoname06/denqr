'use client';

import { notFound, redirect } from 'next/navigation';
import { MapPin, MessageSquare, Navigation, Play, RefreshCw, Share2, ShieldCheck, Smartphone, Star, Upload, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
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
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { getPageContent } from '@/mock/pageContent';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D } from '@/mock/analytics';

/**
 * Foto dell'hero per categoria (`mock/qrTypes.ts`): una per `base`, `social`,
 * `business`, `media` — non una per tipo, altrimenti sarebbero 26 scatti.
 * Tutte Higgsfield, sfondo tolto, senza alcun testo inciso (il sito diventerà
 * multilingua): il QR che si vede nelle foto è un pattern generico stampato
 * su carta, non testo, e non ha nulla a che fare col vero payload del tipo.
 */
const HERO_BY_CATEGORY: Record<
  QrTypeDefinition['category'],
  {
    src: string;
    w: number;
    h: number;
    alt: string;
    cards: { icon: LucideIcon; label: string; position: string }[];
  }
> = {
  base: {
    src: '/page-hero/foto-base.jpg',
    w: 960,
    h: 1200,
    alt: 'Una donna inquadra qualcosa con lo smartphone',
    cards: [
      { icon: Zap, label: 'Scansione istantanea', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[10%] -right-2 lg:-right-8' },
    ],
  },
  social: {
    src: '/page-hero/foto-social.jpg',
    w: 960,
    h: 1200,
    alt: 'Una ragazza ride guardando lo smartphone',
    cards: [
      { icon: Share2, label: 'Condividi ovunque', position: 'top-[8%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Funziona su ogni telefono', position: 'bottom-[14%] -right-2 lg:-right-8' },
    ],
  },
  business: {
    src: '/page-hero/foto-business.jpg',
    w: 960,
    h: 1200,
    alt: 'Un uomo in giacca mostra un biglietto da visita',
    cards: [
      { icon: RefreshCw, label: 'Sempre aggiornabile', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Condividi in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  media: {
    src: '/page-hero/foto-media.jpg',
    w: 960,
    h: 1200,
    alt: 'Una ragazza con le cuffie guarda un video sullo smartphone',
    cards: [
      { icon: Upload, label: 'Carica in sicurezza', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: ShieldCheck, label: 'Sempre sotto controllo', position: 'bottom-[10%] -right-2 lg:-right-8' },
    ],
  },
};

/** Foto dedicate per i tipi che meritano una scena propria, sopra quella
    della categoria (stesso stile: studio grigio-salvia, tocco lime). */
const HERO_BY_SLUG: Partial<Record<string, (typeof HERO_BY_CATEGORY)[QrTypeDefinition['category']]>> = {
  menu: {
    src: '/page-hero/foto-menu.jpg',
    w: 960,
    h: 1200,
    alt: 'Uno chef sorridente mostra un cartoncino con il QR del menu',
    cards: [
      { icon: RefreshCw, label: 'Menu sempre aggiornato', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  youtube: {
    src: '/page-hero/foto-youtube.jpg',
    w: 960,
    h: 1200,
    alt: 'Una ragazza tiene lo smartphone in orizzontale per guardare un video',
    cards: [
      { icon: Play, label: 'Video in un attimo', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Share2, label: 'Più iscritti al canale', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  sms: {
    src: '/page-hero/foto-sms.jpg',
    w: 960,
    h: 1200,
    alt: 'Un ragazzo sorride mentre scrive un messaggio sul telefono',
    cards: [
      { icon: MessageSquare, label: 'Messaggio già scritto', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Smartphone, label: 'Nessuna app richiesta', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  posizione: {
    src: '/page-hero/foto-posizione.jpg',
    w: 960,
    h: 1200,
    alt: 'Una ragazza con lo zaino tiene il telefono e indica la strada',
    cards: [
      { icon: MapPin, label: 'Il punto esatto sulla mappa', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Navigation, label: 'Indicazioni in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
  recensioni: {
    src: '/page-hero/foto-recensioni.jpg',
    w: 960,
    h: 1200,
    alt: 'Un negoziante con il grembiule alza il pollice, con un QR nel taschino',
    cards: [
      { icon: Star, label: 'Più recensioni a 5 stelle', position: 'top-[6%] -left-4 lg:-left-10' },
      { icon: Zap, label: 'Lasciala in un tocco', position: 'bottom-[12%] -right-2 lg:-right-8' },
    ],
  },
};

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

  const hero = HERO_BY_SLUG[slug] ?? HERO_BY_CATEGORY[type.category];

  return (
    <>
      {/* Hero fotografica, stessa taglia di quella della home: cambiano solo
          testo (per tipo, da `pageContent.ts`) e foto (per categoria — 26
          scatti diversi non erano gestibili, quattro sì). */}
      <PageHero
        breadcrumb={[
          { label: 'Home', to: '/' },
          { label: `QR ${type.name}` },
        ]}
        badge={`QR ${type.name}`}
        title={content.heroTitle}
        titleAccent={content.heroAccent}
        lead={content.heroSubtitle}
        ctaPrimary={{ label: `Crea il tuo QR ${type.name}`, to: '#builder' }}
        photoSrc={hero.src}
        photoW={hero.w}
        photoH={hero.h}
        photoAlt={hero.alt}
        cards={hero.cards}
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
                  <span className="text-yellow-600">{content.analyticsAccent}</span>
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
