'use client';

import { BarChart3, QrCode, ScanLine, Users } from 'lucide-react';
import { Hero } from '@/components/site/Hero';
import { CtaBand, FeatureGrid, Section, StatBand } from '@/components/site/Sections';
import { HeroArt } from '@/components/site/HeroArt';
import { Card } from '@/components/ui/Card';
import { ABOUT_VALUES } from '@/mock/pageContent';
import { HOMEPAGE_STATS } from '@/mock/analytics';
import { formatNumber, formatPercent } from '@/utils/format';

const TIMELINE = [
  { year: '2023', title: 'L’idea', description: 'Nasce DenQr da un problema concreto: ristampare volantini per un link sbagliato.' },
  { year: '2024', title: 'Il lancio', description: 'Primo rilascio pubblico del generatore con QR dinamici e statistiche.' },
  { year: '2025', title: 'La crescita', description: 'Oltre 10.000 aziende usano DenQr per le loro campagne.' },
  { year: '2026', title: 'Oggi', description: 'Una piattaforma completa: builder, analytics, template, bulk e team.' },
];

/** Pagina Chi siamo — riusa hero, stat band, feature grid e CTA band del DS. */
export function ChiSiamoPage() {
  return (
    <>
      <Hero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Chi siamo' }]}
        title="CHI SIAMO"
        titleAccent="LA SQUADRA DIETRO DenQr"
        subtitle="Siamo un team italiano che costruisce strumenti semplici per collegare il mondo fisico a quello digitale."
        cta={{ label: 'Contattaci', to: '/contatti' }}
        compact
        visual={
          <div className="relative max-w-[380px]">
            <HeroArt
              name="chi-siamo"
              size="md"
              alt="Una mano tiene uno smartphone con un QR Code DenQr"
            />
          </div>
        }
      />

      <Section title="I nostri numeri">
        <StatBand
          stats={[
            { icon: QrCode, label: 'QR Code Generati', value: formatNumber(HOMEPAGE_STATS.generated), delta: 12.5 },
            { icon: ScanLine, label: 'Scansioni Totali', value: formatNumber(HOMEPAGE_STATS.scans), delta: 18.3 },
            { icon: Users, label: 'Utenti Attivi', value: formatNumber(HOMEPAGE_STATS.activeUsers), delta: 8.7 },
            { icon: BarChart3, label: 'Tasso di Scansione', value: formatPercent(HOMEPAGE_STATS.scanRate), delta: 5.2 },
          ]}
        />
      </Section>

      <Section title="I nostri valori" tone="canvas">
        <FeatureGrid features={ABOUT_VALUES} columns={4} />
      </Section>

      <Section title="La nostra storia">
        <ol className="grid gap-4 md:grid-cols-4">
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <Card className="h-full" padding="md">
                <p className="text-[22px] leading-none font-black text-yellow-500">
                  {t.year}
                </p>
                <h3 className="mt-3 text-[14px] font-bold text-ink">{t.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
                  {t.description}
                </p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand
        title="Vuoi lavorare"
        accent="con noi?"
        description="Cerchiamo persone curiose che amano i prodotti fatti bene."
        cta={{ label: 'Scrivici', to: '/contatti' }}
      />
    </>
  );
}
