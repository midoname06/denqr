'use client';

import { Heart, Rocket, ShieldCheck, Users } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { CtaBand, Section } from '@/components/site/Sections';
import { Bento, type Riquadro } from '@/components/site/Bento';
import { Card } from '@/components/ui/Card';

const TIMELINE = [
  { year: '2023', title: 'L’idea', description: 'Nasce DenQr da un problema concreto: ristampare volantini per un link sbagliato.' },
  { year: '2024', title: 'Il lancio', description: 'Primo rilascio pubblico del generatore con QR dinamici e statistiche.' },
  { year: '2025', title: 'La crescita', description: 'Arrivano pagine ospitate, cartelle e nuovi tipi di QR, dal menu alla vCard.' },
  { year: '2026', title: 'Oggi', description: 'Una piattaforma completa: builder, analytics, template, bulk e team.' },
];

/* I valori come griglia bento (foto Higgsfield in public/chi-siamo/). Le
   promesse restano quelle già fatte altrove sul sito: risposta entro 24 ore
   lavorative come in Contatti, nessuna cadenza di rilascio inventata. */
const VALORI: Riquadro[] = [
  {
    variante: 'foto',
    titolo: 'Supporto vero',
    testo: 'Persone, non un bot. Ti rispondiamo entro 24 ore lavorative e seguiamo la richiesta fino alla fine.',
    foto: '/chi-siamo/supporto.webp',
    alt: 'Due colleghe del supporto alla scrivania, una con le cuffie',
    area: 'lg:col-span-2 lg:row-span-2',
  },
  {
    variante: 'diviso',
    titolo: 'Innovazione continua',
    testo: 'Miglioriamo DenQr di continuo, partendo da quello che ci chiedono ogni giorno i clienti.',
    icona: Rocket,
    foto: '/chi-siamo/innovazione.webp',
    alt: 'Mani che disegnano le schermate di un’app su carta, con post-it lime',
    area: 'lg:col-span-2',
  },
  {
    variante: 'scuro',
    titolo: 'Privacy prima di tutto',
    testo: 'I dati dei tuoi clienti restano tuoi: nessuna rivendita, statistiche anonime.',
    icona: ShieldCheck,
  },
  {
    variante: 'foto',
    titolo: 'Made in Italy',
    testo: 'Progettato e sviluppato in Italia.',
    foto: '/chi-siamo/italia.webp',
    alt: 'Tetti in terracotta di una città italiana al tramonto',
  },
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
        photoSrc="/page-hero/foto-chisiamo.jpg"
        photoW={960}
        photoH={1200}
        photoAlt="Un uomo sorridente seduto alla scrivania con il portatile"
        cards={[
          { icon: Users, label: 'Un team italiano', position: 'top-[6%] -left-4 lg:-left-10' },
          { icon: Heart, label: 'Prodotti fatti con cura', position: 'bottom-[10%] -right-2 lg:-right-8' },
        ]}
      />

      {/* "I nostri numeri" nascosta: i valori venivano da `mock/analytics`
          (cifre e crescite d'esempio, non dati reali). Torna quando ci sarà
          un endpoint pubblico con i totali veri, come `SocialProof` in home. */}

      <Section title="I nostri valori" tone="canvas">
        <Bento riquadri={VALORI} />
      </Section>

      <Section title="La nostra storia">
        <ol className="grid gap-4 md:grid-cols-4">
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <Card className="h-full" padding="md">
                <p className="text-[22px] leading-none font-black text-yellow-600">
                  {t.year}
                </p>
                <h3 className="mt-3 text-body font-bold text-ink">{t.title}</h3>
                <p className="mt-1.5 text-label leading-relaxed text-ink-muted">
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
