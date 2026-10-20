'use client';

import { ArrowRight, BookOpen, Code2, HelpCircle, Lightbulb, Smartphone } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, Section } from '@/components/site/Sections';
import { Bento, type Riquadro } from '@/components/site/Bento';
import { Accordion } from '@/components/ui/Accordion';
import { HOME_FAQ } from '@/mock/pageContent';
import { useT } from '@/i18n/Traduzioni';

/* Solo risorse che esistono davvero, ognuna un link: prima c'erano anche
   Blog, Community e Guide, che non portavano da nessuna parte. */
const RISORSE: Riquadro[] = [
  {
    variante: 'foto',
    titolo: 'Tutti i tipi di QR Code',
    testo: 'Sito, menu, WiFi, vCard, WhatsApp, recensioni e altri: per ognuno una pagina che spiega a cosa serve e il generatore pronto.',
    foto: '/risorse/scansiona.webp',
    alt: 'Una mano inquadra con il telefono un QR Code sul tavolo di un bar',
    href: '/genera',
    area: 'lg:col-span-2 lg:row-span-2',
  },
  {
    variante: 'diviso',
    titolo: 'DenQr Page',
    testo: 'Una pagina con link, contatti e social da collegare al tuo QR, pronta in pochi minuti.',
    icona: Smartphone,
    foto: '/risorse/denqr-page.webp',
    alt: 'Una fiorista sorridente dietro il bancone con il telefono in mano',
    href: '/denqr-page',
    area: 'lg:col-span-2',
  },
  {
    variante: 'scuro',
    titolo: 'API per sviluppatori',
    testo: 'Crea e gestisci i QR dal tuo software, con la documentazione completa.',
    icona: Code2,
    href: '/sviluppatori',
  },
  {
    variante: 'lime',
    titolo: 'Domande frequenti',
    testo: 'QR dinamici, statistiche, formati e piani: le risposte rapide.',
    icona: HelpCircle,
    href: '#faq',
  },
];

/** Pagina Risorse — guide, casi d'uso e FAQ complete, con i blocchi del DS. */
export function RisorsePage() {
  const tr = useT();
  return (
    <>
      <PageHero
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Risorse' }]}
        badge={tr("Risorse")}
        title={tr("Guide, casi d’uso")}
        titleAccent={tr("e domande frequenti")}
        lead={tr("Tutto quello che serve per creare QR Code che funzionano davvero, dalla stampa alla misurazione.")}
        ctaPrimary={{ label: 'Vai alle FAQ', to: '#faq' }}
        photoSrc="/page-hero/foto-risorse.jpg"
        photoW={960}
        photoH={1200}
        photoAlt="Una donna legge sorridendo da un tablet"
        cards={[
          { icon: BookOpen, label: 'Guide passo passo', position: 'top-[8%] -left-4 lg:-left-10' },
          { icon: Lightbulb, label: 'Risposte rapide', position: 'bottom-[12%] -right-2 lg:-right-8' },
        ]}
      />

      <Section title={tr("Esplora le risorse")}>
        <Bento riquadri={RISORSE} />
      </Section>

      {/* FAQ a due colonne: il titolo resta fermo a sinistra mentre si
          scorrono le domande; su telefono sta sopra. */}
      <section id="faq" className="scroll-mt-24 bg-canvas py-16 lg:py-24">
        <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start">
            <h2 className="text-display-section text-ink">{tr("Domande frequenti")}</h2>
            <p className="mt-4 max-w-[36ch] text-body-lg text-ink-muted">
              {tr("Le risposte rapide sulle cose che ci chiedono più spesso: QR dinamici, statistiche, formati e piani.")}
            </p>
            <ButtonLink to="/contatti" variant="outline" size="md" className="mt-7" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Fai una domanda")}
            </ButtonLink>
          </div>
          <Accordion items={HOME_FAQ} defaultOpen={0} className="lg:-mt-2" />
        </div>
      </section>

      <CtaBand
        title={tr("Non trovi quello")}
        accent={tr("che cerchi?")}
        description={tr("Il nostro team di supporto risponde entro 24 ore lavorative.")}
        cta={{ label: 'Contatta il supporto', to: '/contatti' }}
      />
    </>
  );
}
