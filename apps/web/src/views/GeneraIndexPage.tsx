'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, Grid2x2, Palette, RefreshCw, Search, Sparkles } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, Section, TypeCardGrid } from '@/components/site/Sections';
import { QrPreview } from '@/components/qr/QrPreview';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Stepper } from '@/components/ui/Stepper';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { ButtonLink } from '@/components/ui/Button';
import { QR_CATEGORIES, QR_TYPES_ATTIVI } from '@/mock/qrTypes';

const ADVANTAGES = [
  {
    icon: RefreshCw,
    title: 'QR Code Dinamici',
    description: 'Modifica e aggiorna in ogni momento senza cambiare il QR Code.',
  },
  {
    icon: BarChart3,
    title: 'Statistiche Avanzate',
    description: 'Monitora scansioni, posizioni e dispositivi in tempo reale.',
  },
  {
    icon: Palette,
    title: 'Personalizzazione',
    description: 'Colori, logo e design unici per comunicare al meglio il tuo brand.',
  },
];

/** Pagina "Cosa vuoi creare?" — mockup s02. */
export function GeneraIndexPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QR_TYPES_ATTIVI.filter(
      (t) =>
        (category === 'all' || t.category === category) &&
        (q === '' ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)),
    );
  }, [query, category]);

  return (
    <>
      <PageHero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Genera QR Code' }]}
        badge="Genera QR Code"
        title="Genera"
        titleAccent="il tuo QR Code"
        lead="Scegli il tipo di contenuto, personalizza il tuo QR Code e rendilo unico. Dinamico, tracciabile e sempre aggiornabile."
        ctaPrimary={{ label: 'Inizia ora', to: '#tipi' }}
        photoSrc="/page-hero/generaindice.webp"
        photoW={900}
        photoH={1163}
        photoAlt="Una mano tiene uno smartphone sopra un ventaglio di schede colorate"
        cards={[
          { icon: Grid2x2, label: 'Oltre 20 soluzioni', position: 'top-[6%] -left-4 lg:-left-10' },
          { icon: Sparkles, label: 'Un tipo per ogni idea', position: 'bottom-[10%] -right-2 lg:-right-8' },
        ]}
      />

      <div className="container-site relative z-10 -mt-8">
        <Card padding="md">
          <Stepper
            current={0}
            steps={[
              { label: 'Scegli il tipo di QR', description: 'Seleziona cosa vuoi condividere' },
              { label: 'Crea il contenuto', description: 'Inserisci e personalizza i dettagli' },
              { label: 'Personalizza e scarica', description: 'Design, test e download' },
            ]}
          />
        </Card>
      </div>

      <Section>
        <div id="tipi" className="scroll-mt-24 text-center">
          <h2 className="text-h2 font-extrabold text-ink">Cosa vuoi creare?</h2>
          <p className="mt-3 text-[14px] text-ink-muted">
            Scegli un tipo di contenuto per il tuo QR Code.
          </p>
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center gap-4">
          <Input
            containerClassName="w-full"
            placeholder="Cerca un tipo di QR Code…"
            aria-label="Cerca un tipo di QR Code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            iconLeft={<Search size={15} />}
          />
          {/* `max-w-full`: in una colonna flex centrata la riga prenderebbe la
              larghezza del contenuto e allargherebbe la pagina su mobile;
              così resta larga quanto lo schermo e scorre al suo interno. */}
          <div className="max-w-full">
          <Tabs
            value={category}
            onChange={setCategory}
            items={[
              { id: 'all', label: 'Tutti', badge: QR_TYPES_ATTIVI.length },
              ...QR_CATEGORIES.map((c) => ({
                id: c.id,
                label: c.label,
                badge: QR_TYPES_ATTIVI.filter((t) => t.category === c.id).length,
              })),
            ]}
          />
          </div>
        </div>

        <div className="mt-8">
          {filtered.length > 0 ? (
            <TypeCardGrid types={filtered} />
          ) : (
            <Card>
              <EmptyState
                icon={Search}
                title="Nessun tipo trovato"
                description="Prova con un altro termine di ricerca oppure cambia categoria."
              />
            </Card>
          )}
        </div>
      </Section>

      {/* Banda vantaggi */}
      <Section>
        <Card tone="dark" radius="panel" padding="lg">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-center">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[32px] leading-[0.95] font-extrabold tracking-[-0.02em] uppercase lg:text-[40px]">
                Trasforma ogni scansione in un’
                <span className="text-yellow-500">opportunità.</span>
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-white/70">
                I nostri QR Code dinamici ti aiutano a crescere: monitora e fai
                crescere il tuo business.
              </p>
              <ButtonLink
                to="/prezzi"
                variant="primary"
                size="md"
                className="mt-6"
                iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
              >
                Scopri i vantaggi
              </ButtonLink>
            </div>

            <ul className="grid gap-6 sm:grid-cols-3">
              {ADVANTAGES.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                  <Icon size={22} className="text-yellow-500" strokeWidth={1.8} aria-hidden />
                  <h3 className="mt-3 text-[13.5px] font-bold">{title}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-white/70">
                    {description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </Section>

      <CtaBand
        title="Pronto a creare il tuo QR Code?"
        description="Inizia subito e rendi ogni connessione più semplice e intelligente."
        cta={{ label: 'Crea il tuo QR Code', to: '/genera/sito-web' }}
        visual={
          <div className="rounded-panel bg-white p-4">
            <QrPreview payload="genera-cta" size={120} />
          </div>
        }
      />
    </>
  );
}
