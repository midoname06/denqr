'use client';

import { BarChart3, Heart, QrCode, ScanLine, Users } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, FeatureGrid, Section, StatBand } from '@/components/site/Sections';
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
      <PageHero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Chi siamo' }]}
        badge="Chi siamo"
        title="La squadra dietro"
        titleAccent="DenQr"
        lead="Siamo un team italiano che costruisce strumenti semplici per collegare il mondo fisico a quello digitale."
        ctaPrimary={{ label: 'Contattaci', to: '/contatti' }}
        photoSrc="/page-hero/chisiamo.webp"
        photoW={900}
        photoH={944}
        photoAlt="Tre persone del team collaborano davanti a un laptop"
        cards={[
          { icon: Users, label: 'Un team italiano', position: 'top-[6%] -left-4 lg:-left-10' },
          { icon: Heart, label: 'Prodotti fatti con cura', position: 'bottom-[10%] -right-2 lg:-right-8' },
        ]}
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
                <p className="text-[22px] leading-none font-black text-yellow-600">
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
