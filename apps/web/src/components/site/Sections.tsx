'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink } from './NavLink';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { ButtonLink } from '@/components/ui/Button';
import { TipoCard } from '@/components/site/TipoCard';
import { IconaTipo } from '@/components/site/IconaTipo';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { CHIP_ROW_TYPES, QR_TYPES_ATTIVI, QR_TYPES_VETRINA, hrefBuilderTipo, hrefTipo } from '@/mock/qrTypes';
import type { SeriesPoint } from '@/components/ui/Chart';
import { formatDelta, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/* -------------------------------------------------------------------------
   Sezioni ricorrenti delle pagine pubbliche.
   Ogni blocco esiste nei mockup ed è qui una sola volta (single source).
   ------------------------------------------------------------------------- */

export function Section({
  title,
  subtitle,
  tone = 'light',
  children,
  className,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  tone?: 'light' | 'canvas';
  children: ReactNode;
  className?: string;
}) {
  const tr = useT();
  return (
    <section
      className={cn('py-12 lg:py-16', tone === 'canvas' && 'bg-canvas', className)}
    >
      <div className="container-site">
        {title && <h2 className="section-title">{tr(title)}</h2>}
        {subtitle && (
          <p className="mx-auto mt-3 max-w-2xl text-center text-body text-ink-muted">
            {tr(subtitle)}
          </p>
        )}
        <div className={cn(title && 'mt-8 lg:mt-10')}>{children}</div>
      </div>
    </section>
  );
}

/* ------------------------------- Feature grid ----------------------------- */

export interface Feature {
  icon: LucideIcon;
  color: string;
  title: string;
  description: string;
}

/**
 * Tile icona delle griglie di vantaggi e casi d'uso: sempre lime pallido con
 * icona verde scuro. Il colore per voce (`color` nei contenuti) resta nei dati
 * ma qui non si usa più: con il lime come unico accento, quattro icone di
 * quattro colori in una riga erano quattro accenti in competizione. I colori
 * per tipo di QR restano solo dove identificano il tipo (card e chip).
 */
function AccentTile({ icon: Icon, size }: { icon: LucideIcon; size: 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-yellow-100 text-yellow-600',
        size === 'lg' ? 'size-12 rounded-card' : 'size-10 rounded-input',
      )}
    >
      <Icon size={size === 'lg' ? 22 : 18} strokeWidth={1.9} />
    </span>
  );
}

export function FeatureGrid({
  features,
  columns = 6,
}: {
  features: Feature[];
  columns?: 3 | 4 | 5 | 6;
}) {
  const tr = useT();
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-4 sm:grid-cols-3',
        columns === 3 && 'grid-cols-1 sm:grid-cols-3',
        columns === 4 && 'lg:grid-cols-4',
        columns === 5 && 'lg:grid-cols-5',
        columns === 6 && 'lg:grid-cols-6',
      )}
    >
      {features.map((f) => (
        <li key={f.title}>
          <Card className="flex h-full flex-col items-center gap-3 text-center" padding="md">
            <AccentTile icon={f.icon} size="lg" />
            <h3 className="text-body leading-snug font-bold text-ink">
              {tr(f.title)}
            </h3>
            <p className="text-label leading-relaxed text-ink-muted">
              {tr(f.description)}
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------- Use cases -------------------------------- */

export function UseCaseGrid({
  items,
  columns = 4,
}: {
  items: { icon: LucideIcon; color: string; title: string; description?: string }[];
  columns?: 3 | 4 | 5;
}) {
  const tr = useT();
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-4',
        columns === 3 && 'lg:grid-cols-3',
        columns === 4 && 'md:grid-cols-4',
        columns === 5 && 'md:grid-cols-5',
      )}
    >
      {items.map((i) => (
        <li key={i.title} className="min-w-0">
          <Card className="flex h-full flex-col items-start gap-3 lg:flex-row" padding="sm">
            <AccentTile icon={i.icon} size="md" />
            <span className="min-w-0">
              <span className="block text-body font-bold break-words hyphens-auto text-ink">{tr(i.title)}</span>
              {i.description && (
                <span className="mt-0.5 block text-label leading-snug break-words hyphens-auto text-ink-muted">
                  {tr(i.description)}
                </span>
              )}
            </span>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------- Steps ---------------------------------- */

export interface HowStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** "COME FUNZIONA?" — numero giallo, icona in cerchio, connettori tratteggiati. */
export function StepsRow({ steps }: { steps: HowStep[] }) {
  const tr = useT();
  return (
    <ol
      className={cn(
        'grid gap-6 md:grid-cols-2',
        steps.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
      )}
    >
      {steps.map((step, i) => (
        <li key={step.title} className="relative flex items-start gap-4">
          <span
            className="flex size-14 shrink-0 items-center justify-center rounded-pill bg-yellow-100"
            aria-hidden
          >
            <step.icon size={22} className="text-navy-900" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <span className="block text-[20px] leading-none font-black text-yellow-500">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-1.5 text-body font-bold text-ink">{tr(step.title)}</h3>
            <p className="mt-1 text-label leading-relaxed text-ink-muted">
              {tr(step.description)}
            </p>
          </div>

          {i < steps.length - 1 && (
            <span
              className="absolute top-7 -right-3 hidden w-6 border-t border-dashed border-line-strong lg:block"
              aria-hidden
            />
          )}
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------- Stat band ------------------------------- */

export interface StatItem {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: number;
  caption?: string;
}

/** Banda navy "STATISTICHE IN TEMPO REALE". */
export function StatBand({ stats }: { stats: StatItem[] }) {
  const tr = useT();
  return (
    <Card tone="dark" radius="panel" padding="lg">
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <li
            key={s.label}
            className={cn(
              'flex items-center gap-4',
              i > 0 && 'lg:border-l lg:border-white/10 lg:pl-6',
            )}
          >
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-pill border border-white/25"
              aria-hidden
            >
              <s.icon size={20} strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="text-label text-white/70">{tr(s.label)}</p>
              <p className="flex items-baseline gap-2">
                <span className="text-[26px] leading-tight font-extrabold">
                  {s.value}
                </span>
                {s.delta !== undefined && (
                  <span className="text-label font-semibold text-green-500">
                    {formatDelta(s.delta)}
                  </span>
                )}
              </p>
              {s.caption && (
                <p className="text-label text-white/60">{tr(s.caption)}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ----------------------------- Analytics band ----------------------------- */

/** Banda navy con grafico a linee + ciambella, presente in molte pagine. */
export function AnalyticsBand({
  title,
  description,
  ctaLabel,
  ctaTo = '/dashboard/analytics',
  series,
  devices,
  totals,
}: {
  title: ReactNode;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  series: SeriesPoint[];
  devices: { label: string; value: number; color: string }[];
  totals: { label: string; value: number; delta: number }[];
}) {
  const tr = useT();
  return (
    <Card tone="dark" radius="panel" padding="lg">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.3fr_0.9fr] lg:items-center">
        <div>
          <h3 className="text-[24px] leading-tight font-extrabold">{tr(title)}</h3>
          {description && (
            <p className="mt-3 text-body leading-relaxed text-white/70">
              {tr(description)}
            </p>
          )}
          {ctaLabel && (
            <ButtonLink
              to={ctaTo}
              variant="primary"
              size="md"
              className="mt-6"
              iconRight={<ArrowRight size={15} strokeWidth={2.5} />}
            >
              {tr(ctaLabel)}
            </ButtonLink>
          )}
        </div>

        <div className="rounded-card bg-white/5 p-4">
          <LineChart data={series} tone="dark" height={170} />
          <ul className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 sm:gap-3">
            {totals.map((t) => (
              <li key={t.label} className="min-w-0">
                <p className="text-label break-words hyphens-auto text-white/60">{tr(t.label)}</p>
                <p className="flex items-baseline gap-1.5">
                  <span className="text-[18px] font-extrabold">
                    {formatNumber(t.value)}
                  </span>
                  <span className="text-label font-semibold text-green-500">
                    {formatDelta(t.delta)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-card bg-white/5 p-4">
          <DonutChart slices={devices} tone="dark" title={tr("Dispositivi")} size={112} />
        </div>
      </div>
    </Card>
  );
}

/* --------------------------------- CTA band ------------------------------- */

/** Banda finale navy con blob gialli e CTA, presente in ogni pagina. */
export function CtaBand({
  title,
  accent,
  description,
  cta,
  visual,
}: {
  title: ReactNode;
  accent?: ReactNode;
  description?: string;
  cta: { label: string; to: string };
  visual?: ReactNode;
}) {
  const tr = useT();
  return (
    <section className="pb-14">
      <div className="container-site">
        <div className="relative overflow-hidden rounded-panel bg-navy-800 px-6 py-10 text-white md:px-14">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-12 -left-14 size-28 rounded-pill bg-yellow-500"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -bottom-14 size-32 rounded-pill border-[14px] border-yellow-500/35"
          />

          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-display-section">
                {tr(title)} {accent && <span className="text-yellow-500">{tr(accent)}</span>}
              </h2>
              {description && (
                <p className="mt-3 text-body leading-relaxed text-white/75">
                  {tr(description)}
                </p>
              )}
              <ButtonLink
                to={cta.to}
                variant="primary"
                size="lg"
                className="mt-7"
                iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
              >
                {tr(cta.label)}
              </ButtonLink>
            </div>
            {visual && <div className="shrink-0">{tr(visual)}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Chip row -------------------------------- */

/**
 * Riga di chip dei tipi di QR in cima ai builder.
 * Attivo = riquadro indigo pieno con icona bianca (come nei mockup). Icona
 * su tinta del colore proprietario del tipo, stessa resa di `QrTypeMenu`
 * nella home: le due righe dei tipi ora si assomigliano ovunque nel sito.
 */
export function TypeChipRow({ activeSlug }: { activeSlug?: string }) {
  const tr = useT();
  const [aperto, setAperto] = useState(false);

  /* Chiuso: una riga sola con i tipi più usati, che scorre di lato.
     Aperto: tutto il catalogo a capo, come nel riferimento. Il tipo della
     pagina corrente entra comunque nella riga chiusa, altrimenti si aprirebbe
     una pagina il cui menu non mostra dove ti trovi. */
  const primaRiga = CHIP_ROW_TYPES.some((t) => t.slug === activeSlug)
    ? CHIP_ROW_TYPES
    : [...CHIP_ROW_TYPES, ...QR_TYPES_ATTIVI.filter((t) => t.slug === activeSlug)];
  const tipi = aperto ? QR_TYPES_VETRINA : primaRiga;

  return (
    // Sale sopra il bordo dell'hero (-mt-8) ma non resta fissa durante lo
    // scroll: solo in cima alla pagina, come richiesto — non deve seguire
    // l'utente mentre legge il resto della pagina.
    <div className="container-site relative z-10 -mt-8">
      <Card padding="sm" className="relative overflow-hidden">
        <ScorriOrizzontale
          as="ul"
          indicatore={!aperto}
          className={cn(
            'gap-1.5',
            aperto
              ? 'grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))]'
              : 'no-scrollbar flex overflow-x-auto',
          )}
        >
          {tipi.map((t) => {
            const active = t.slug === activeSlug;
            return (
              <li key={t.id} className={aperto ? undefined : 'min-w-[92px] flex-1'}>
                <NavLink
                  to={hrefBuilderTipo(t.slug)}
                  className={cn(
                    'group/voce flex h-[104px] flex-col items-center justify-center gap-1.5 rounded-input px-2 text-center transition-colors',
                    active
                      ? 'bg-indigo-500 text-white'
                      : 'text-ink hover:bg-canvas',
                  )}
                >
                  <IconaTipo slug={t.slug} fallback={t.icon} color={active ? '#ffffff' : t.color} size={52} />
                  <span className="text-label font-semibold whitespace-nowrap">
                    {tr(t.chipLabel)}
                  </span>
                </NavLink>
              </li>
            );
          })}

          {/* Ultima casella della lista, come nel riferimento: un tipo in
              più, raggiungibile scorrendo come tutti gli altri. */}
          <li className={aperto ? undefined : 'min-w-[92px] flex-1'}>
            <button
              type="button"
              aria-expanded={aperto}
              aria-label={aperto ? tr("Mostra meno tipi di QR Code") : tr("Mostra tutti i tipi di QR Code")}
              onClick={() => setAperto((v) => !v)}
              className={cn(
                'group/voce flex h-[104px] w-full flex-col items-center justify-center gap-1.5 rounded-input px-2 text-center text-ink transition-colors hover:bg-canvas',
                aperto && 'bg-canvas',
              )}
            >
              {/* Stesso tondo piatto del menu della home: "+" apre, "−" chiude. */}
              <span
                aria-hidden
                className={cn(
                  'flex size-[52px] items-center justify-center rounded-pill transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/voce:-translate-y-0.5',
                  aperto ? 'bg-ink text-yellow-500' : 'bg-yellow-500 text-ink',
                )}
              >
                {aperto ? <Minus size={24} strokeWidth={2.6} /> : <Plus size={24} strokeWidth={2.6} />}
              </span>
              <span className="text-label leading-tight font-semibold">
                {aperto ? tr("Mostra meno") : tr("E molto altro")}
              </span>
            </button>
          </li>
        </ScorriOrizzontale>
      </Card>
    </div>
  );
}

/* ------------------------------- Testimonials ----------------------------- */

export function TestimonialGrid({
  items,
}: {
  items: { quote: string; name: string; role: string; rating: number }[];
}) {
  const tr = useT();
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((t) => (
        <li key={t.name}>
          <Card className="h-full" padding="md">
            <p className="text-body text-yellow-500" aria-label={tr('{n} stelle su 5', { n: t.rating })}>
              {'★'.repeat(t.rating)}
              <span className="text-line-strong">{'★'.repeat(5 - t.rating)}</span>
            </p>
            <blockquote className="mt-3 text-body leading-relaxed text-ink">
              “{tr(t.quote)}”
            </blockquote>
            <footer className="mt-4 flex items-center gap-3">
              <span
                className="flex size-9 items-center justify-center rounded-pill bg-canvas text-label font-bold text-ink-muted"
                aria-hidden
              >
                {t.name.charAt(0)}
              </span>
              <span>
                <span className="block text-body font-bold text-ink">{tr(t.name)}</span>
                <span className="block text-label text-ink-muted">{tr(t.role)}</span>
              </span>
            </footer>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------- Type cards ------------------------------- */

/** Griglia "Cosa vuoi creare?" — card cliccabili con icona, testo e tag. */
export function TypeCardGrid({
  types,
}: {
  types: {
    slug: string;
    name: string;
    description: string;
    icon: LucideIcon;
    color: string;
    tag?: string;
  }[];
}) {
  const tr = useT();
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {types.map((t) => (
        <li key={t.slug}>
          <TipoCard
            href={hrefTipo(t.slug)}
            icona={`/home/tipi/${t.slug}.webp`}
            titolo={tr(t.name)}
            descrizione={tr(t.description)}
            etichetta={tr(t.tag)}
          />
        </li>
      ))}
    </ul>
  );
}
