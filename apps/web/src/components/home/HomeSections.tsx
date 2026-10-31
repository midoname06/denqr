'use client';

import { useEffect, useId, useState } from 'react';
import Link from '@/components/i18n/Link';
import {
  ArrowRight,
  BarChart3,
  Check,
  Grid2x2,
  Palette,
  Play,
  Plus,
  Minus,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { TipoCard } from '@/components/site/TipoCard';
import { IconaTipo } from '@/components/site/IconaTipo';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { QR_TYPES_BY_SLUG, QR_TYPES_VETRINA, hrefBuilderTipo } from '@/mock/qrTypes';
import { DASHBOARD_TOTALS, DEVICES, SCANS_30D, TOP_COUNTRIES } from '@/mock/analytics';
import {
  HOME_ALL_TYPES,
  HOME_ALL_TYPES_GRID,
  HOME_ANALYTICS,
  HOME_CLIENT_LOGOS,
  HOME_FEATURES,
  HOME_FINAL_CTA,
  HOME_QR_MENU,
  HOME_SOLUTIONS,
  HOME_STATS,
  HOME_STEPS,
  HOME_STEPS_SUBTITLE,
  HOME_STEPS_TITLE,
} from '@/content/home';
import { DEFAULT_DESIGN } from '@/types/qr';
import { formatDelta, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/* =========================================================================
   SEZIONI DELLA HOME
   Solo la home le usa: le sezioni condivise con le altre pagine restano in
   `components/site/Sections.tsx` e non sono state toccate.
   ========================================================================= */

/* ----------------------------------------------- Menu rapido dei tipi -- */

/**
 * Scorciatoie ai tipi di QR più richiesti, nella card che scavalca il bordo
 * dell'hero. Icona, colore e rotta arrivano dal registro dei tipi: uno slug
 * ritirato sparisce da solo invece di portare a una pagina 404.
 */
export function QrTypeMenu() {
  const tr = useT();
  const [aperto, setAperto] = useState(false);
  const pannelloId = useId();

  const voci = HOME_QR_MENU.map((v) => {
    const tipo = QR_TYPES_BY_SLUG.get(v.slug);
    return tipo ? { tipo, label: v.label ?? tipo.name } : null;
  }).filter((v): v is { tipo: NonNullable<typeof v>['tipo']; label: string } => v !== null);

  /* "E molto altro" apre qui sotto gli altri tipi (quelli che non sono già
     nella riga), invece di portare via dalla pagina. */
  const inRiga = new Set(voci.map((v) => v.tipo.slug));
  const altri = QR_TYPES_VETRINA.filter((t) => !inRiga.has(t.slug));

  useEffect(() => {
    if (!aperto) return;
    const chiudi = (e: KeyboardEvent) => e.key === 'Escape' && setAperto(false);
    window.addEventListener('keydown', chiudi);
    return () => window.removeEventListener('keydown', chiudi);
  }, [aperto]);

  const voce =
    'group/voce flex h-[112px] flex-col items-center justify-center gap-1.5 rounded-input px-2 text-center transition-colors hover:bg-canvas';

  return (
    <div className="container-site relative z-10 -mt-6 lg:-mt-10">
      <Card padding="sm" radius="panel" className="relative shadow-raised">
        <ScorriOrizzontale as="ul" indicatore className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {voci.map(({ tipo, label }) => (
              <li key={tipo.id} className="min-w-[104px] flex-1">
                <Link href={hrefBuilderTipo(tipo.slug)} className={voce}>
                  <IconaTipo slug={tipo.slug} fallback={tipo.icon} color={tipo.color} />
                  <span className="text-label leading-tight font-semibold text-ink">
                    {tr(label)}
                  </span>
                </Link>
              </li>
            ))}

            <li className="min-w-[104px] flex-1">
              <button
                type="button"
                onClick={() => setAperto((v) => !v)}
                aria-expanded={aperto}
                aria-controls={pannelloId}
                className={cn(voce, 'w-full', aperto && 'bg-canvas')}
              >
                {/* Tondo piatto, non 3D: "+" apre gli altri tipi, "−" li richiude.
                    Stessa misura (56px) delle icone dei tipi accanto. */}
                <span
                  aria-hidden
                  className={cn(
                    'flex size-14 items-center justify-center rounded-pill transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/voce:-translate-y-0.5',
                    aperto ? 'bg-ink text-yellow-500' : 'bg-yellow-500 text-ink',
                  )}
                >
                  {aperto ? <Minus size={24} strokeWidth={2.6} /> : <Plus size={24} strokeWidth={2.6} />}
                </span>
                <span className="text-label leading-tight font-semibold text-ink">
                  {aperto ? tr("Mostra meno") : tr("E molto altro")}
                </span>
              </button>
            </li>
        </ScorriOrizzontale>

        {/* Pannello con gli altri tipi: si apre sotto la riga, nella stessa card. */}
        <div
          id={pannelloId}
          className={cn(
            'grid transition-[grid-template-rows] duration-300 ease-out',
            aperto ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          <div className="overflow-hidden" inert={!aperto}>
            <div className="mt-2 border-t border-line px-1 pt-4 pb-2">
              <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
                {altri.map((tipo) => (
                  <li key={tipo.id}>
                    <Link href={hrefBuilderTipo(tipo.slug)} className={voce}>
                      <IconaTipo slug={tipo.slug} fallback={tipo.icon} color={tipo.color} />
                      <span className="text-label leading-tight font-semibold text-ink">
                        {tr(tipo.name)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-center">
                <Link
                  href="/genera"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-pill px-4 py-2 text-body font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  {tr("Vedi tutti i tipi di QR Code")}
                  <ArrowRight size={14} strokeWidth={2.4} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------- Statistiche -- */

/**
 * Fascia numeri, in un unico pannello bianco appoggiato sulla pagina invece
 * che una riga di testo nuda: ogni voce ha la sua icon-tile, come le card
 * tipo QR del resto del sito.
 *
 * Sono fatti sul prodotto — quanti tipi esistono davvero, quali formati si
 * scaricano — non metriche di business: non abbiamo dati reali su clienti o
 * scansioni e scriverli sarebbe inventarli.
 */
export function StatsBand() {
  const tr = useT();
  return (
    <section className="py-10 lg:py-14">
      {/* `card-feature-dark` del design system: nero-oliva con i numeri in
          lime e display. Sono fatti sul prodotto, non metriche di business. */}
      <Reveal as="div" className="container-site">
        <div className="rounded-panel bg-navy-900 p-5 text-white sm:p-7 lg:p-10">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {HOME_STATS.map((s) => {
              const value = s.value ?? String(QR_TYPES_VETRINA.length);
              return (
                <li key={s.label} className="min-w-0">
                  <span className="block font-display-wise text-[64px] leading-[0.85] text-yellow-500 lg:text-[88px]">
                    {tr(value)}
                  </span>
                  <span className="mt-3 block text-body-lg font-semibold break-words hyphens-auto text-white">
                    {tr(s.label)}
                  </span>
                  <span className="mt-0.5 block text-body text-white/65">{tr(s.hint)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

/* ----------------------------------------------------- Prova sociale -- */

/**
 * Loghi clienti. Si mostra da sé solo quando `HOME_CLIENT_LOGOS` contiene
 * loghi veri: finché è vuoto la sezione non esiste, invece di riempirla di
 * marchi che non sono nostri clienti.
 */
export function SocialProof() {
  const tr = useT();
  if (HOME_CLIENT_LOGOS.length === 0) return null;

  return (
    <section className="py-12">
      <div className="container-site">
        <p className="text-center text-label font-semibold text-ink-subtle">
          {tr("Scelto da aziende e professionisti")}
        </p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {HOME_CLIENT_LOGOS.map((logo) => (
            <li key={logo.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- logo statico */}
              <img
                src={logo.src}
                alt={tr(logo.name)}
                loading="lazy"
                className="h-7 w-auto opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Soluzioni -- */

/*
  Foto della sezione (`/public/home/solutions-foto.webp`, API Higgsfield):
  una ragazza al tavolo di un ristorante luminoso inquadra con il telefono un
  cartoncino con il QR. Nessun testo nella foto (il sito sarà multilingue):
  prima c'era un cartoncino vuoto con logo, QR e "Scansiona il menu" in HTML
  sovrapposto, che sembrava finto.
*/
const SOLUTIONS_IMG_W = 1168;
const SOLUTIONS_IMG_H = 876;

export function SolutionsSection() {
  const tr = useT();
  return (
    <section id="soluzioni" className="scroll-mt-24 py-12 lg:py-16">
      <div className="container-site grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <Reveal>
          <h2 className="text-display-section text-ink">
            {tr(HOME_SOLUTIONS.titleBefore)}{' '}
            <br />
            <span className="text-yellow-600">{tr(HOME_SOLUTIONS.titleAccent)}</span>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-[1.55] text-ink-muted">
            {tr(HOME_SOLUTIONS.lead)}
          </p>

          {/* Chi lo usa: una sola tinta, il lime pallido del design system. */}
          <ul className="mt-6 grid grid-cols-4 gap-2">
            {HOME_SOLUTIONS.useCases.map((u) => (
              <li key={u.label} className="min-w-0 text-center">
                <span
                  className="mx-auto flex size-11 items-center justify-center rounded-card bg-yellow-100 text-ink-deep"
                  aria-hidden
                >
                  <u.icon size={19} strokeWidth={1.9} />
                </span>
                <span className="mt-1.5 block text-label leading-tight font-bold break-words hyphens-auto text-ink">
                  {tr(u.label)}
                </span>
                <span className="hidden text-caption leading-tight break-words hyphens-auto text-ink-muted sm:block">
                  {tr(u.hint)}
                </span>
              </li>
            ))}
          </ul>

          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {HOME_SOLUTIONS.bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-body text-ink">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600"
                  aria-hidden
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                {tr(b)}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <ButtonLink
              to={HOME_SOLUTIONS.cta.to}
              variant="primary"
              size="md"
              iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
            >
              {tr(HOME_SOLUTIONS.cta.label)}
            </ButtonLink>
            <Link
              href={HOME_SOLUTIONS.ctaSecondary.to}
              className="flex min-h-11 items-center gap-2.5 text-body font-bold text-ink transition-colors hover:text-yellow-600"
            >
              <span
                className="flex size-8 items-center justify-center rounded-pill bg-yellow-100 text-yellow-600"
                aria-hidden
              >
                <Play size={12} strokeWidth={2.5} fill="currentColor" className="ml-0.5" />
              </span>
              {tr(HOME_SOLUTIONS.ctaSecondary.label)}
            </Link>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-5 -right-3 hidden -rotate-12 gap-1.5 sm:flex"
          >
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-6 w-1.5 rounded-pill bg-yellow-500" />
            ))}
          </span>

          <div className="relative w-full">
            <img
              src="/home/solutions-foto.webp"
              width={SOLUTIONS_IMG_W}
              height={SOLUTIONS_IMG_H}
              alt={tr(HOME_SOLUTIONS.captionMain)}
              loading="lazy"
              decoding="async"
              className="block w-full rounded-panel border border-line shadow-raised"
            />

          </div>

          {/* Card che raccontano cosa succede dopo la scansione: nessun
              numero inventato (niente "+320%"), solo cosa fa il prodotto. */}
          <span className="absolute top-[10%] -left-3 hidden max-w-[190px] items-start gap-2.5 rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur-sm sm:flex">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-input bg-yellow-100 text-yellow-600"
              aria-hidden
            >
              <BarChart3 size={15} strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-label leading-tight font-bold text-ink">
                {tr("Più interazioni")}
              </span>
              <span className="block text-label leading-snug text-ink-muted">
                {tr("Ogni scansione registrata in tempo reale")}
              </span>
            </span>
          </span>

          <span className="absolute top-[38%] -right-3 hidden max-w-[168px] items-start gap-2.5 rounded-card border border-line bg-surface/95 p-3 shadow-raised backdrop-blur-sm sm:flex">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-input bg-yellow-100 text-yellow-600"
              aria-hidden
            >
              <Palette size={15} strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span className="block text-label leading-tight font-bold text-ink">
                {tr("Personalizza")}
              </span>
              <span className="block text-label leading-snug text-ink-muted">
                {tr("Colori, logo e stile del brand")}
              </span>
            </span>
          </span>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Tre passi -- */

/**
 * "Tre passi": le illustrazioni (`/public/steps`) sono isometriche, generate
 * con l'API Higgsfield nella palette del design system (lime, nero-oliva,
 * verde scuro, sabbia), senza testo; il lime è stato riportato a #9fe870 in
 * post-produzione e lo sfondo bianco esterno tolto.
 */
export function StepsSection() {
  const tr = useT();
  const [attivo, setAttivo] = useState(0);
  const idBase = useId();

  /* Un solo passo aperto alla volta, con l'illustrazione a fianco: prima
     erano tre blocchi immagine+testo uno dopo l'altro, cioè lo stesso
     schema ripetuto cinque volte con le sezioni vicine. */
  return (
    <section id="come-funziona" className="scroll-mt-24 bg-canvas-soft py-14 lg:py-20">
      <div className="container-site">
        <h2 className="section-title">{tr(HOME_STEPS_TITLE)}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-center text-[17px] leading-[1.55] text-ink-muted">
          {tr(HOME_STEPS_SUBTITLE)}
        </p>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1fr_1fr] lg:gap-8">
          <div role="tablist" aria-label={tr(HOME_STEPS_TITLE)} className="flex flex-col gap-3">
            {HOME_STEPS.map((step, i) => {
              const aperto = i === attivo;
              return (
                  <button
                    key={step.title}
                    type="button"
                    role="tab"
                    id={`${idBase}-tab-${i}`}
                    aria-selected={aperto}
                    aria-controls={`${idBase}-panel`}
                    tabIndex={aperto ? 0 : -1}
                    onClick={() => setAttivo(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        const n = (i + 1) % HOME_STEPS.length;
                        setAttivo(n);
                        document.getElementById(`${idBase}-tab-${n}`)?.focus();
                      }
                      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const n = (i - 1 + HOME_STEPS.length) % HOME_STEPS.length;
                        setAttivo(n);
                        document.getElementById(`${idBase}-tab-${n}`)?.focus();
                      }
                    }}
                    className={cn(
                      'rounded-panel p-5 text-left transition-colors duration-200 lg:p-6',
                      aperto ? 'bg-surface' : 'bg-transparent hover:bg-surface/60',
                    )}
                  >
                    <span className="flex items-center gap-4">
                      <span
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-pill font-display-wise text-[18px] leading-none transition-colors duration-200',
                          aperto ? 'bg-yellow-500 text-ink' : 'bg-surface text-ink-muted',
                        )}
                        aria-hidden
                      >
                        {i + 1}
                      </span>
                      <span className="text-[20px] leading-tight font-extrabold tracking-[-0.01em] text-ink lg:text-[24px]">
                        {tr(step.title)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                        aperto ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="mt-4 block pl-14 text-body-lg leading-relaxed whitespace-pre-line text-ink-muted">
                          {tr(step.description)}
                        </span>
                      </span>
                    </span>
                  </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${idBase}-panel`}
            aria-labelledby={`${idBase}-tab-${attivo}`}
            className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-panel bg-surface p-8 lg:min-h-[440px]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute size-56 rounded-full bg-yellow-100 blur-3xl"
            />
            {HOME_STEPS.map((step, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- illustrazione statica
              <img
                key={step.image}
                src={step.image}
                alt=""
                aria-hidden
                loading="lazy"
                decoding="async"
                className={cn(
                  'absolute w-full max-w-[320px] object-contain transition-opacity duration-300 motion-reduce:transition-none',
                  i === attivo ? 'opacity-100' : 'opacity-0',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Analytics -- */

/**
 * Il mockup a sinistra non è un'immagine: è la dashboard vera, costruita coi
 * componenti che usa `/dashboard` (`Card`, `LineChart`, `DonutChart`). Così
 * quello che si vede in home è davvero quello che si trova dentro, e i numeri
 * d'esempio sono dichiarati tali dall'etichetta in alto.
 */
export function AnalyticsSection() {
  const tr = useT();
  return (
    // Più stretta sotto che sopra: le tre schede che seguono (`FeatureCards`)
    // sono il seguito dello stesso discorso, "cosa ottieni", non un capitolo nuovo.
    <section className="pt-12 pb-6 lg:pt-16 lg:pb-8">
      <div className="container-site grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <Reveal className="order-2 lg:order-1">
          <Card radius="panel" padding="none" className="overflow-hidden shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2.5 rounded-pill bg-red-500/70" />
                <span className="size-2.5 rounded-pill bg-yellow-500/80" />
                <span className="size-2.5 rounded-pill bg-green-500/70" />
              </div>
              <span className="rounded-pill bg-canvas px-2.5 py-1 text-caption font-semibold text-ink-subtle">
                {tr(HOME_ANALYTICS.demoNote)}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <ul className="grid grid-cols-3 gap-3">
                {DASHBOARD_TOTALS.map((t) => (
                  <li key={t.label} className="rounded-card border border-line bg-canvas p-3">
                    <p className="text-label text-ink-muted">{tr(t.label)}</p>
                    <p className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-[18px] font-extrabold text-ink">
                        {formatNumber(t.value)}
                      </span>
                      <span className="text-label font-semibold text-green-600">
                        {formatDelta(t.delta)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>

              <div className="rounded-card border border-line p-4">
                <p className="mb-2 text-label font-bold text-ink">{tr("Andamento scansioni")}</p>
                <LineChart data={SCANS_30D} tone="light" height={150} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-card border border-line p-4">
                  <DonutChart slices={DEVICES} tone="light" title={tr("Dispositivi")} size={92} />
                </div>
                <div className="rounded-card border border-line p-4">
                  <p className="mb-2.5 text-label font-bold text-ink">{tr("Paesi")}</p>
                  <ul className="space-y-2">
                    {TOP_COUNTRIES.slice(0, 4).map((c) => (
                      <li key={c.country} className="flex items-center gap-2.5">
                        <span className="w-16 shrink-0 truncate text-label text-ink-muted">
                          {tr(c.country)}
                        </span>
                        <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-line">
                          <span
                            className="block h-full rounded-pill bg-yellow-500"
                            style={{ width: `${c.share}%` }}
                          />
                        </span>
                        <span className="w-7 shrink-0 text-right text-label font-semibold text-ink">
                          {c.share}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={120} className="order-1 lg:order-2">
          <h2 className="text-display-section text-ink">
            {tr(HOME_ANALYTICS.titleBefore)}{' '}
            <br />
            <span className="text-yellow-600">{tr(HOME_ANALYTICS.titleAccent)}</span>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-[1.55] text-ink-muted">
            {tr(HOME_ANALYTICS.lead)}
          </p>

          <ul className="mt-6 space-y-3">
            {HOME_ANALYTICS.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-body text-ink">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-indigo-100 text-indigo-500"
                  aria-hidden
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                {tr(f)}
              </li>
            ))}
          </ul>

          <ButtonLink
            to={HOME_ANALYTICS.cta.to}
            variant="primary"
            size="md"
            className="mt-8"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {tr(HOME_ANALYTICS.cta.label)}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Card funzioni -- */

/** Le tre varianti di card del design system, una per funzione. */
const FEATURE_TONES = [
  { card: 'bg-canvas-soft text-ink', icon: 'bg-surface text-ink-deep', body: 'text-ink-muted', link: 'text-ink' },
  { card: 'bg-yellow-100 text-ink', icon: 'bg-surface text-ink-deep', body: 'text-ink-muted', link: 'text-ink' },
  { card: 'bg-navy-900 text-yellow-500', icon: 'bg-yellow-500 text-navy-900', body: 'text-white/70', link: 'text-white' },
] as const;

export function FeatureCards() {
  const tr = useT();
  return (
    <section className="pt-6 pb-12 lg:pt-8 lg:pb-16">
      <ul className="container-site grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-3">
        {HOME_FEATURES.map((f, i) => {
          const tono = FEATURE_TONES[i % FEATURE_TONES.length] ?? FEATURE_TONES[0];
          return (
            <Reveal as="li" key={f.title} delay={i * 80}>
              <div className={cn('flex h-full flex-col rounded-panel p-7 lg:p-8', tono.card)}>
                <span
                  className={cn('flex size-12 items-center justify-center rounded-pill', tono.icon)}
                  aria-hidden
                >
                  <f.icon size={22} strokeWidth={2} />
                </span>
                <h3 className="mt-6 font-display-wise text-[32px] leading-[0.9] uppercase [overflow-wrap:anywhere] sm:text-[38px]">
                  {tr(f.title)}
                </h3>
                <p className={cn('mt-4 flex-1 text-body-lg leading-relaxed', tono.body)}>
                  {tr(f.description)}
                </p>
                <Link
                  href={f.link.to}
                  className={cn(
                    // `py-3 -my-3`: l'area di tocco arriva a 48px senza spostare nulla.
                    'mt-6 -mb-3 inline-flex items-center gap-1.5 py-3 text-body-lg font-semibold underline-offset-4 hover:underline',
                    tono.link,
                  )}
                >
                  {tr(f.link.label)}
                  <ArrowRight size={15} strokeWidth={2.5} aria-hidden />
                </Link>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

/* ------------------------------------------------- Tutti i tipi di QR -- */

/** Quanti tipi della griglia si vedono sotto `sm` (telefono). */
const TIPI_VISIBILI_SU_TELEFONO = 7;

const ALL_TYPES_GRID = HOME_ALL_TYPES_GRID.map((slug) => QR_TYPES_BY_SLUG.get(slug)).filter(
  (t): t is NonNullable<typeof t> => Boolean(t),
);

/**
 * Griglia completa del catalogo, in fondo alla home. Icona, colore e
 * descrizione di ogni card vengono dal registro dei tipi — nessun testo
 * duplicato qui dentro (vedi `HOME_ALL_TYPES_GRID` in `content/home.ts`).
 *
 * Le due note decorative (il numero di soluzioni a sinistra, l'appunto a
 * mano a destra) restano solo da `lg` in su: sotto quella soglia non c'è
 * spazio perché non si sovrappongano al testo centrato.
 */
export function AllTypesSection() {
  const tr = useT();
  return (
    // Più aria sopra che sotto: qui comincia il catalogo, dopo il blocco
    // "cosa ottieni" appena concluso.
    <section id="tutti-i-tipi" className="scroll-mt-24 pt-14 pb-12 lg:pt-24 lg:pb-16">
      <div className="container-site relative">
        <span
          aria-hidden
          className="pointer-events-none absolute top-8 left-0 hidden items-center gap-2.5 rounded-card border border-line bg-surface px-3.5 py-2.5 shadow-raised lg:flex"
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-input bg-indigo-100 text-indigo-500"
            aria-hidden
          >
            <Grid2x2 size={15} strokeWidth={2.2} />
          </span>
          <span className="text-left">
            <span className="block text-label leading-tight font-extrabold text-ink">
              {QR_TYPES_VETRINA.length}{' '}{tr("soluzioni")}
            </span>
            <span className="block text-label leading-tight text-ink-muted">
              {tr(HOME_ALL_TYPES.miniCardLabel)}
            </span>
          </span>
        </span>

        <span
          aria-hidden
          className="pointer-events-none absolute top-0 right-2 hidden -rotate-[4deg] flex-col items-end xl:flex"
        >
          <span className="font-caveat text-[23px] leading-none text-indigo-500">
            {tr(HOME_ALL_TYPES.annotation)}
          </span>
          <svg
            width="50"
            height="38"
            viewBox="0 0 50 38"
            fill="none"
            className="mt-1 text-indigo-500"
          >
            <path
              d="M44 4C38 18 22 22 6 24"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 16L5 25L16 27"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-display-section text-ink">
            {tr(HOME_ALL_TYPES.titleBefore)}{' '}
            <span className="text-yellow-600">{tr(HOME_ALL_TYPES.titleAccent)}</span>
          </h2>
          <p className="mt-6 text-[17px] leading-[1.55] text-ink-muted">
            {tr(HOME_ALL_TYPES.lead)}
          </p>
        </div>

        <Reveal>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
            {ALL_TYPES_GRID.map((t, i) => (
              // Su telefono sette tipi bastano: la barra in cima li offre già
              // tutti, e "Vedi tutti" sta sotto. Da `sm` in su la griglia è intera.
              <li key={t.id} className={i >= TIPI_VISIBILI_SU_TELEFONO ? 'hidden sm:block' : undefined}>
                <TipoCard
                  href={`/genera/${t.slug}`}
                  icona={`/home/tipi/${t.slug}.webp`}
                  /* In questa griglia il tipo "Sito web" si chiama "Website", uguale in tutte le lingue. */
                  titolo={t.id === 'website' ? 'Website' : tr(t.name)}
                  titoloFisso={t.id === 'website'}
                  descrizione={tr(t.description)}
                />
              </li>
            ))}

            <li className="hidden sm:block">
              <TipoCard
                href="/genera"
                icona="/home/tipi/altro.webp"
                titolo={tr(HOME_ALL_TYPES.more.label)}
                descrizione={tr(HOME_ALL_TYPES.more.hint)}
              />
            </li>
          </ul>
        </Reveal>

        <div className="mt-8 text-center lg:mt-10">
          <ButtonLink
            to={HOME_ALL_TYPES.cta.to}
            variant="primary"
            size="md"
            iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
          >
            {tr(HOME_ALL_TYPES.cta.label)}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- CTA finale -- */

/*
  HIGGSFIELD_IMAGE: final-cta-qr  →  non generata, e di proposito.
  Il QR qui sotto è disegnato da `QrPreview`, cioè dallo stesso renderer che
  produce i file scaricati: è un codice vero e scansionabile che porta al
  sito, non la foto di un QR finto. Se un giorno vuoi comunque uno scatto:
    prompt: Premium product photography of a single white card with a crisp
    black QR code pattern floating at a slight angle over a deep navy
    background, warm golden rim light, soft realistic shadow, minimal
    high-end technology advertising aesthetic, photorealistic, no text, no
    letters, no logos, no watermark.  [1:1]
*/
export function FinalCta() {
  const tr = useT();
  return (
    <section className="pb-14 lg:pb-20">
      <div className="container-site">
        <Reveal className="relative overflow-hidden rounded-panel bg-navy-900 px-7 py-12 text-white lg:px-14 lg:py-20">

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              {/* `hero-band-dark`: titolo lime su nero-oliva. */}
              <h2 className="text-display-section max-w-2xl text-yellow-500">
                {tr(HOME_FINAL_CTA.title)}
              </h2>
              <p className="mt-6 max-w-lg text-[17px] leading-[1.55] text-white/75">
                {tr(HOME_FINAL_CTA.lead)}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  to={HOME_FINAL_CTA.ctaPrimary.to}
                  variant="primary"
                  size="lg"
                  iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
                >
                  {tr(HOME_FINAL_CTA.ctaPrimary.label)}
                </ButtonLink>
                <ButtonLink to={HOME_FINAL_CTA.ctaSecondary.to} variant="onDark" size="lg">
                  {tr(HOME_FINAL_CTA.ctaSecondary.label)}
                </ButtonLink>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
                {HOME_FINAL_CTA.bullets.map((b) => (
                  <li
                    key={b.label}
                    className="flex items-center gap-2 text-label text-white/70"
                  >
                    <b.icon size={14} className="text-yellow-500" strokeWidth={2.2} aria-hidden />
                    {tr(b.label)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[220px] lg:mx-0 lg:ml-auto">
              <div className="rotate-[-4deg] rounded-panel bg-white p-5 shadow-pop">
                <QrPreview
                  payload="https://denqr.com"
                  design={{ ...DEFAULT_DESIGN, frame: 'none' }}
                  size={180}
                  showBrackets={false}
                  className="w-full [&>div]:!w-full"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
