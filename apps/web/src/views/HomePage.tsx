'use client';

import { ArrowRight, Download, PenLine, QrCode } from 'lucide-react';
import Link from 'next/link';
import { Hero } from '@/components/site/Hero';
import { HeroArt } from '@/components/site/HeroArt';
import { FeatureGrid, Section, TestimonialGrid, TypeChipRow } from '@/components/site/Sections';
import { QrBuilder } from '@/components/qr/QrBuilder';
import { QrPreview } from '@/components/qr/QrPreview';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Accordion';
import { IconTile } from '@/components/ui/IconTile';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import type { QrTypeDefinition } from '@/mock/qrTypes';
import { QR_TYPES_BY_SLUG, getQrType } from '@/mock/qrTypes';
import { HOME_FAQ, HOME_TESTIMONIALS, HOME_WHY } from '@/mock/pageContent';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D } from '@/mock/analytics';
import { DEFAULT_DESIGN } from '@/types/qr';
import { formatDelta, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

/** I 3 passi di "Come creare un QR Code gratuito", con illustrazione dedicata. */
const CREATE_STEPS = [
  {
    label: 'Step 1',
    title: 'Scegli il QR e inserisci i dati',
    description:
      'Scegli il tipo di QR Code che vuoi creare dal menu — Sito web, vCard, WiFi, File, Pagina link e molti altri — e inserisci i dati o il contenuto da condividere.\n\nScegli Statico per un QR gratuito e permanente, oppure Dinamico per un codice modificabile e tracciabile nel tempo.',
    image: '/steps/step-scegli.webp',
    blob: 'bg-yellow-100',
  },
  {
    label: 'Step 2',
    title: 'Personalizza il tuo QR Code',
    description:
      'Rendi il tuo QR Code unico con lo strumento di personalizzazione integrato: scegli pattern, occhi, colori e cornice, e carica il tuo logo.\n\nPuoi anche partire da un template pronto e salvarlo per riutilizzarlo in futuro.',
    image: '/steps/step-personalizza.webp',
    blob: 'bg-red-100',
  },
  {
    label: 'Step 3',
    title: 'Scarica e condividi il tuo QR Code',
    description:
      'Guarda l’anteprima dal vivo — quello che vedi è esattamente quello che ottieni — e quando sei soddisfatto scarica il tuo QR Code in PNG, SVG o PDF.\n\nSe è dinamico, arriva anche con una pagina di statistiche per monitorare ogni scansione.',
    image: '/steps/step-scarica.webp',
    blob: 'bg-indigo-100',
  },
] as const;

/** I 15 tipi della griglia "TUTTI I TIPI DI QR CODE" del mockup. */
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

const HOW_IT_WORKS = [
  { icon: QrCode, title: 'Scegli', description: 'Scegli il tipo di QR Code che desideri creare.' },
  { icon: PenLine, title: 'Personalizza', description: 'Aggiungi logo, colori, forme e dettagli.' },
  { icon: Download, title: 'Scarica', description: 'Scarica il tuo QR Code e condividilo ovunque.' },
];

const CLIENT_LOGOS = ['Coca-Cola', 'NIKE', 'SAMSUNG', 'Adobe', 'amazon'];

/**
 * Campi principali dei vari tipi: il builder della home ne mostra uno solo,
 * come nel mockup ("Scegli il tipo di QR" + Statico/Dinamico + il campo dati).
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

/** Homepage — ricostruita sul mockup "QR CODE VERIFICATION". */
/** Tipo mostrato nel builder inline della home. */
const HOME_DEFAULT_SLUG = 'sito-web';

export function HomePage() {
  const type = getQrType(HOME_DEFAULT_SLUG) ?? QR_TYPES_BY_SLUG.get('sito-web')!;

  return (
    <>
      {/* -------------------------------- Hero ------------------------------- */}
      <Hero
        title={<span className="text-yellow-500">QR CODE</span>}
        titleAccent={
          <span className="block text-[24px] font-semibold tracking-[0.2em] sm:text-[32px] lg:text-[40px]">
            VERIFICATION
          </span>
        }
        subtitle={
          <>
            Crea, personalizza e verifica i tuoi QR Code in pochi
            <br className="hidden sm:block" /> secondi. Soluzioni semplici per
            connessioni potenti.
          </>
        }
        cta={{ label: 'Crea il tuo QR', to: '#builder' }}
        showSocials
        compact
        visualBleed="tight"
        visual={
          <div className="relative max-w-[380px]">
            {/* pattern QR decorativo del mockup, dietro l'illustrazione */}
            <QrPreview
              payload="hero-deco"
              size={150}
              showBrackets={false}
              design={{
                ...DEFAULT_DESIGN,
                foreground: '#0C1B29',
                background: 'transparent',
                frame: 'none',
              }}
              className="pointer-events-none absolute -top-3 -right-3 hidden lg:block"
            />
            <HeroArt
              name="generatore"
              size="md"
              alt="Una mano tiene uno smartphone che mostra un QR Code di pagamento"
              className="relative"
            />
          </div>
        }
      />

      {/* ---------------- Riga dei tipi (fissa sotto la navbar) -------------- */}
      {/* Stesso componente di ogni pagina /genera/:slug: un solo chip-row,
          stesso comportamento sticky ovunque — non una versione a parte
          per la home. */}
      <TypeChipRow activeSlug={HOME_DEFAULT_SLUG} />

      {/* ------------------------------- Builder ------------------------------ */}
      <section id="builder" className="scroll-mt-24 pt-5 pb-10 lg:pt-6 lg:pb-12">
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

      {/* ------------------------- Cos'è un QR Code? -------------------------- */}
      <section className="relative overflow-hidden bg-indigo-100 py-14">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-8 -left-10 size-24 rounded-pill bg-yellow-300/60"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-8 bottom-0 size-20 rotate-12 rounded-[14px] bg-red-500/15"
        />
        <div className="container-site relative max-w-2xl text-center">
          <h2 className="section-title">Cos’è un QR Code?</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-muted">
            Un QR Code è un codice a barre bidimensionale che il tuo smartphone
            legge all’istante, senza bisogno di app dedicate. Può contenere un
            link, i dati di un contatto, un file o le informazioni di un
            prodotto: perfetto per marketing, pagamenti, eventi e packaging. I
            QR Code rendono la condivisione più semplice e veloce che mai.
          </p>
          <ButtonLink
            to="#builder"
            variant="primary"
            size="md"
            className="mt-6"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            Inizia gratis
          </ButtonLink>
        </div>
      </section>

      {/* ------------------- Come creare un QR Code gratuito ------------------ */}
      <Section
        title="Come creare un QR Code gratuito"
        subtitle="Usa il nostro generatore per creare QR Code brandizzati in pochi secondi."
      >
        <div className="space-y-6">
          {CREATE_STEPS.map((step, i) => (
            <Card key={step.title} radius="panel" padding="lg">
              <div
                className={cn(
                  'grid items-center gap-8 lg:grid-cols-2',
                  i % 2 === 1 && 'lg:[&>*:first-child]:order-2',
                )}
              >
                <div>
                  <span className="text-[12px] font-bold tracking-[0.08em] text-yellow-600 uppercase">
                    {step.label}
                  </span>
                  <h3 className="mt-1.5 text-[21px] leading-tight font-extrabold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-md text-[13.5px] leading-relaxed whitespace-pre-line text-ink-muted">
                    {step.description}
                  </p>
                </div>

                <div className="relative flex items-center justify-center py-4">
                  <span
                    aria-hidden
                    className={cn(
                      'pointer-events-none absolute size-40 rounded-full blur-2xl',
                      step.blob,
                    )}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element -- illustrazione statica, no ottimizzazione necessaria */}
                  <img
                    src={step.image}
                    alt=""
                    aria-hidden
                    className="relative w-full max-w-[300px] object-contain"
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* ----------------- Perché scegliere i nostri QR Code ----------------- */}
      <Section title="Perché scegliere i nostri QR Code?">
        <FeatureGrid features={HOME_WHY} columns={6} />
      </Section>

      {/* ------------------------- Tutti i tipi di QR ------------------------ */}
      <Section title="Tutti i tipi di QR Code">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {ALL_TYPES_GRID.map((t) => (
            <li key={t.id}>
              <Link href={`/genera/${t.slug}`} className="block h-full">
                <Card interactive padding="sm" className="flex h-full items-center gap-3">
                  <IconTile icon={t.icon} color={t.color} size="md" />
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-bold text-ink">
                      {t.name}
                    </span>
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

      {/* -------------- Banda scura: come funziona + statistiche ------------- */}
      <section className="relative overflow-hidden bg-navy-800 py-14 text-white">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-10 -left-14 size-28 rounded-pill bg-yellow-500"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-3 -right-5 size-16 rotate-12 rounded-[10px] bg-red-500"
        />

        <div className="container-site relative">
          <h2 className="section-title text-white">Come funziona?</h2>

          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="relative flex items-start gap-4">
                <span
                  className="flex size-14 shrink-0 items-center justify-center rounded-pill border border-white/25"
                  aria-hidden
                >
                  <step.icon size={22} strokeWidth={1.7} />
                </span>
                <div className="min-w-0">
                  <span className="block text-[20px] leading-none font-black text-yellow-500">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-1.5 text-[14px] font-bold">{step.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-white/70">
                    {step.description}
                  </p>
                </div>
                {i < HOW_IT_WORKS.length - 1 && (
                  <span
                    className="absolute top-7 -right-4 hidden w-8 border-t border-dashed border-white/25 md:block"
                    aria-hidden
                  />
                )}
              </li>
            ))}
          </ol>

          <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:items-center">
            <div>
              <h2 className="text-[26px] leading-tight font-extrabold">
                Trasforma ogni scansione
                <br />
                in un’<span className="text-yellow-500">opportunità.</span>
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/70">
                I nostri QR Code dinamici ti aiutano a connetterti, monitorare e
                far crescere il tuo business.
              </p>
              <ButtonLink
                to="/registrati"
                variant="primary"
                size="md"
                className="mt-6"
                iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
              >
                Inizia gratuitamente
              </ButtonLink>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
              <div className="rounded-card bg-white/5 p-4">
                <LineChart data={SCANS_30D} tone="dark" height={150} />
                <ul className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                  {DASHBOARD_TOTALS.map((t) => (
                    <li key={t.label}>
                      <p className="text-[11px] text-white/60">{t.label}</p>
                      <p className="flex items-baseline gap-1.5">
                        <span className="text-[17px] font-extrabold">
                          {formatNumber(t.value)}
                        </span>
                        <span className="text-[11px] font-semibold text-green-500">
                          {formatDelta(t.delta)}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-card bg-white/5 p-4">
                <DonutChart slices={DEVICES} tone="dark" title="Dispositivi" size={104} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------- Testimonianze -------------------------- */}
      <Section title="Cosa dicono i nostri clienti">
        <div className="grid gap-8 lg:grid-cols-[2.2fr_1.15fr] lg:items-center">
          <TestimonialGrid items={HOME_TESTIMONIALS} />

          <div>
            <p className="text-[14px] leading-snug font-bold text-ink">
              Oltre 10.000+ aziende
              <br />
              si fidano di noi
            </p>
            <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              {CLIENT_LOGOS.map((name) => (
                <li
                  key={name}
                  className="text-[13.5px] font-bold tracking-tight text-ink-muted"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* --------------------------- Domande frequenti ----------------------- */}
      <Section title="Domande frequenti" className="pb-16">
        <Accordion items={HOME_FAQ} />
      </Section>
    </>
  );
}
