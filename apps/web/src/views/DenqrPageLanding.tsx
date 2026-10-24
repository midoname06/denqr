'use client';

import { ArrowRight, BarChart3, Check, Contact, MousePointerClick, Palette, RefreshCw, Smartphone } from 'lucide-react';
import { PAGE_TEMPLATE_PRESETS, type DenqrPageData, type PageTemplate } from '@qrv/core';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { PagePreview } from '@/components/denqr-page/PagePreview';
import { DEFAULT_DESIGN } from '@/types/qr';
import { useLingua, useT } from '@/i18n/Traduzioni';
import { paginaTradotta } from '@/lib/esempiTradotti';

const CREA = '/dashboard/pagine/nuova';

/** La pagina d'esempio del telefono nell'hero: la disegna il renderer vero. */
const ESEMPIO: DenqrPageData = {
  template: 'professional',
  ...PAGE_TEMPLATE_PRESETS.professional.aspetto,
  name: 'Studio Giulia',
  role: 'Hair Stylist · Milano',
  bio: 'Tagli moderni, styling e trattamenti professionali.',
  avatar: '/denqr-page/avatar-esempio.webp',
  blocks: [
    { id: '1', kind: 'booking', label: 'Prenota ora', value: 'https://denqr.com' },
    { id: '2', kind: 'whatsapp', label: 'WhatsApp', value: '+39 333 123 4567' },
    { id: '3', kind: 'instagram', label: 'Instagram', value: '@studiogiulia' },
    { id: '4', kind: 'website', label: 'Sito web', value: 'https://denqr.com' },
    { id: '5', kind: 'location', label: 'Come arrivare', value: 'Via Roma 10, Milano' },
  ],
  email: 'ciao@studiogiulia.it',
  socials: { instagram: '@studiogiulia', tiktok: '@studiogiulia', facebook: 'studiogiulia', whatsapp: '+39 333 123 4567' },
};

const PASSI = [
  { titolo: 'Scegli un modello', testo: 'Sei stili pronti: Minimal, Professional, Creator, Business, Dark, Elegant.' },
  { titolo: 'Inserisci le tue informazioni', testo: 'Foto, nome, una riga su cosa fai e una breve descrizione.' },
  { titolo: 'Aggiungi link e social', testo: 'Prenota, WhatsApp, sito, menu, file, Instagram, TikTok e altri 8 tipi.' },
  { titolo: 'Personalizza lo stile', testo: 'Colori, font, forma dei pulsanti, spaziatura, tema chiaro o scuro.' },
  { titolo: 'Genera il QR', testo: 'Un QR dinamico che punta sempre alla tua pagina. PNG o SVG.' },
  { titolo: 'Pubblica', testo: 'La pagina è online subito. La cambi quando vuoi, il QR resta lo stesso.' },
];

const VANTAGGI = [
  { icona: RefreshCw, titolo: 'Modifichi, non ristampi', testo: 'Foto, testi, link, WhatsApp, colori e ordine dei pulsanti cambiano in un attimo. Il QR stampato resta valido.' },
  { icona: Contact, titolo: 'Salva contatto', testo: 'Chi visita la pagina aggiunge nome, telefono, email e indirizzo in rubrica con un tocco.' },
  { icona: MousePointerClick, titolo: 'Un pulsante principale', testo: 'La prima azione è sempre in evidenza: prenota, ordina, chiama. Il resto segue in ordine.' },
  { icona: BarChart3, titolo: 'Scansioni e visite', testo: 'Quante persone inquadrano il QR, da quale dispositivo e da dove, giorno per giorno.' },
];

const MODELLI_VETRINA: { id: PageTemplate; dati: DenqrPageData }[] = [
  {
    id: 'creator',
    dati: {
      template: 'creator', ...PAGE_TEMPLATE_PRESETS.creator.aspetto, name: 'Luca Moretti', role: 'Fotografo · Torino',
      bio: 'Ritratti, eventi e reportage.',
      blocks: [
        { id: 'a', kind: 'booking', label: 'Prenota', value: 'https://denqr.com' },
        { id: 'b', kind: 'instagram', label: 'Il mio portfolio', value: '@lucamoretti' },
        { id: 'c', kind: 'youtube', label: 'Video dietro le quinte', value: '@lucamoretti' },
      ],
      socials: { instagram: 'x', youtube: 'x', tiktok: 'x' },
    },
  },
  {
    id: 'dark',
    dati: {
      template: 'dark', ...PAGE_TEMPLATE_PRESETS.dark.aspetto, name: 'Bar Aurora', role: 'Cocktail bar · Bologna',
      bio: 'Aperti dalle 18 alle 2.',
      blocks: [
        { id: 'a', kind: 'menu', label: 'Guarda il menu', value: 'https://denqr.com' },
        { id: 'b', kind: 'booking', label: 'Prenota un tavolo', value: 'https://denqr.com' },
        { id: 'c', kind: 'location', label: 'Come arrivare', value: 'Bologna' },
      ],
      socials: { instagram: 'x', facebook: 'x' },
    },
  },
  {
    id: 'elegant',
    dati: {
      template: 'elegant', ...PAGE_TEMPLATE_PRESETS.elegant.aspetto, name: 'Villa Sereni', role: 'Agriturismo · Toscana',
      bio: 'Camere, cucina di stagione e vino della casa.',
      blocks: [
        { id: 'a', kind: 'booking', label: 'Prenota', value: 'https://denqr.com' },
        { id: 'b', kind: 'call', label: 'Chiamaci', value: '+39 0577 000000' },
        { id: 'c', kind: 'file', label: 'Scarica la brochure', value: 'https://denqr.com' },
      ],
      socials: { instagram: 'x', facebook: 'x' },
    },
  },
];

export function DenqrPageLanding() {
  const tr = useT();
  const lingua = useLingua();
  return (
    <>
      {/* ------------------------------------------------------- hero -- */}
      <section className="relative overflow-hidden bg-canvas-soft">
        <div className="container-site grid grid-cols-1 items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pt-12 lg:pb-14">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-label font-bold tracking-[0.08em] text-yellow-500">
              <Smartphone size={14} aria-hidden />{' '}{tr("DENQR PAGE")}
            </p>
            <h1 className="mt-6 text-display-hero text-ink">
              {tr("Tutto ciò che vuoi condividere.")}{' '}<span className="text-ink-deep">{tr("In un solo QR.")}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.45] font-medium text-ink lg:text-[20px]">
              {tr("Crea la tua pagina digitale con link, social, contatti, foto e WhatsApp. Personalizzala in pochi minuti e collegala al tuo QR.")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={CREA} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                {tr("Crea la tua pagina")}
              </ButtonLink>
              <ButtonLink to="#esempi" variant="outline" size="lg">
                {tr("Guarda un esempio")}
              </ButtonLink>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
              {['Pronta in pochi minuti', 'Modificabile dopo la stampa', 'Nessuna app da installare'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-4.5 items-center justify-center rounded-pill bg-yellow-500 text-ink-deep" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto flex w-full max-w-[520px] items-center justify-center gap-4 sm:gap-6">
            {/* QR → pagina: il codice accanto al telefono dice subito cosa succede. */}
            <div className="hidden shrink-0 flex-col items-center sm:flex">
              <div className="rounded-[22px] bg-surface p-3 shadow-card ring-1 ring-line">
                <QrPreview payload="https://denqr.com/denqr-page" design={{ ...DEFAULT_DESIGN, foreground: '#0E0F0C' }} size={112} showBrackets={false} />
              </div>
              <svg viewBox="0 0 120 40" className="mt-3 h-8 w-24 text-ink" fill="none" aria-hidden>
                <path d="M4 8c30 26 70 30 104 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 7" />
                <path d="M100 16l10 9-13 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-1 text-label font-semibold text-ink-muted">{tr("Inquadra")}</p>
            </div>
            <div className="w-full max-w-[330px] [mask-image:linear-gradient(to_bottom,#000_82%,transparent_100%)]">
              <PagePreview dati={paginaTradotta(ESEMPIO, tr)} lingua={lingua} altezza={480} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- percorso -- */}
      <section className="py-16 lg:py-24">
        <div className="container-site">
          <h2 className="section-title">{tr("Dal modello al QR in sei passi")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-body-lg text-ink-muted">
            {tr("Niente codice, niente grafico. Scegli, scrivi, pubblichi.")}
          </p>
          <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {PASSI.map((p, i) => (
              <li key={p.titolo} className="relative border-t-2 border-ink pt-5">
                <span className="font-display-wise text-[44px] leading-none text-ink-deep">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-[20px] leading-tight font-bold text-ink">{tr(p.titolo)}</h3>
                <p className="mt-2 text-body text-ink-muted">{tr(p.testo)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------- vantaggi -- */}
      <section className="pb-16 lg:pb-24">
        <div className="container-site">
          <div className="overflow-hidden rounded-panel bg-ink-deep px-6 py-12 text-white md:px-12 lg:py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <h2 className="font-display-wise text-[40px] leading-[0.92] uppercase lg:text-[56px]">
                  {tr("Non solo un QR.")}{' '}<span className="text-yellow-500">{tr("Una pagina che lavora per te.")}</span>
                </h2>
                <p className="mt-5 max-w-[42ch] text-body-lg text-white/80">
                  {tr("Stampa il QR su biglietti, vetrine, menu e packaging. Quello che c'è dietro lo cambi tu, quando vuoi.")}
                </p>
                <ButtonLink to={CREA} variant="primary" size="lg" className="mt-8" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
                  {tr("Crea la tua pagina")}
                </ButtonLink>
              </div>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {VANTAGGI.map(({ icona: Icona, titolo, testo }) => (
                  <li key={titolo} className="rounded-[22px] bg-white/[0.07] p-5 ring-1 ring-white/10">
                    <span className="flex size-11 items-center justify-center rounded-pill bg-yellow-500 text-ink">
                      <Icona size={20} strokeWidth={2.3} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-body-lg font-bold">{tr(titolo)}</h3>
                    <p className="mt-1.5 text-body leading-relaxed text-white/75">{tr(testo)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- esempi -- */}
      <section id="esempi" className="scroll-mt-24 bg-canvas-soft py-16 lg:py-24">
        <div className="container-site">
          <h2 className="section-title">{tr("Un modello per ogni attività")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-body-lg text-ink-muted">
            {tr("Parti da uno stile e rendilo tuo: colori, font e pulsanti si cambiano in un clic.")}
          </p>
          <ul className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
            {MODELLI_VETRINA.map(({ id, dati }) => (
              <li key={id} className="flex flex-col items-center">
                <div className="w-full max-w-[310px] [mask-image:linear-gradient(to_bottom,#000_80%,transparent_100%)]">
                  <PagePreview dati={paginaTradotta(dati, tr)} lingua={lingua} altezza={500} />
                </div>
                <p className="mt-2 flex items-center gap-2 text-body-lg font-bold text-ink">
                  <Palette size={16} aria-hidden className="text-ink-deep" /> {tr(PAGE_TEMPLATE_PRESETS[id].nome)}
                </p>
                <p className="text-body text-ink-muted">{tr(PAGE_TEMPLATE_PRESETS[id].nota)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex justify-center">
            <ButtonLink to={CREA} variant="dark" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr("Crea la tua pagina")}
            </ButtonLink>
          </div>
          <p className="mt-4 text-center text-label text-ink-muted">{tr("Pubblicazione inclusa nei piani Starter e Pro.")}</p>
        </div>
      </section>
    </>
  );
}
