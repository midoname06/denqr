'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { NavLink } from './NavLink';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { DonutChart, LineChart } from '@/components/ui/Chart';
import { CHIP_ROW_TYPES, QR_TYPES_ATTIVI } from '@/mock/qrTypes';
import type { SeriesPoint } from '@/components/ui/Chart';
import { formatDelta, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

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
  return (
    <section
      className={cn('py-12 lg:py-16', tone === 'canvas' && 'bg-canvas', className)}
    >
      <div className="container-site">
        {title && <h2 className="section-title">{title}</h2>}
        {subtitle && (
          <p className="mx-auto mt-3 max-w-2xl text-center text-[14px] text-ink-muted">
            {subtitle}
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
  columns?: 4 | 5 | 6;
}) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-4 sm:grid-cols-3',
        columns === 4 && 'lg:grid-cols-4',
        columns === 5 && 'lg:grid-cols-5',
        columns === 6 && 'lg:grid-cols-6',
      )}
    >
      {features.map((f) => (
        <li key={f.title}>
          <Card className="flex h-full flex-col items-center gap-3 text-center" padding="md">
            <AccentTile icon={f.icon} size="lg" />
            <h3 className="text-[13.5px] leading-snug font-bold text-ink">
              {f.title}
            </h3>
            <p className="text-[12px] leading-relaxed text-ink-muted">
              {f.description}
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
        <li key={i.title}>
          <Card className="flex h-full items-start gap-3" padding="sm">
            <AccentTile icon={i.icon} size="md" />
            <span className="min-w-0">
              <span className="block text-[13px] font-bold text-ink">{i.title}</span>
              {i.description && (
                <span className="mt-0.5 block text-[12px] leading-snug text-ink-muted">
                  {i.description}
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
            <h3 className="mt-1.5 text-[14px] font-bold text-ink">{step.title}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              {step.description}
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
  return (
    <Card tone="dark" radius="panel" padding="lg">
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
              <p className="text-[12.5px] text-white/70">{s.label}</p>
              <p className="flex items-baseline gap-2">
                <span className="text-[26px] leading-tight font-extrabold">
                  {s.value}
                </span>
                {s.delta !== undefined && (
                  <span className="text-[12px] font-semibold text-green-500">
                    {formatDelta(s.delta)}
                  </span>
                )}
              </p>
              {s.caption && (
                <p className="text-[12px] text-white/60">{s.caption}</p>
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
  return (
    <Card tone="dark" radius="panel" padding="lg">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.3fr_0.9fr] lg:items-center">
        <div>
          <h3 className="text-[24px] leading-tight font-extrabold">{title}</h3>
          {description && (
            <p className="mt-3 text-[13px] leading-relaxed text-white/70">
              {description}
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
              {ctaLabel}
            </ButtonLink>
          )}
        </div>

        <div className="rounded-card bg-white/5 p-4">
          <LineChart data={series} tone="dark" height={170} />
          <ul className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
            {totals.map((t) => (
              <li key={t.label}>
                <p className="text-[11px] text-white/60">{t.label}</p>
                <p className="flex items-baseline gap-1.5">
                  <span className="text-[18px] font-extrabold">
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
          <DonutChart slices={devices} tone="dark" title="Dispositivi" size={112} />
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
              <h2 className="text-[26px] leading-tight font-extrabold sm:text-[30px]">
                {title} {accent && <span className="text-yellow-500">{accent}</span>}
              </h2>
              {description && (
                <p className="mt-3 text-[14px] leading-relaxed text-white/75">
                  {description}
                </p>
              )}
              <ButtonLink
                to={cta.to}
                variant="primary"
                size="lg"
                className="mt-7"
                iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
              >
                {cta.label}
              </ButtonLink>
            </div>
            {visual && <div className="shrink-0">{visual}</div>}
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
  const [aperto, setAperto] = useState(false);

  /* Chiuso: una riga sola con i tipi più usati, che scorre di lato.
     Aperto: tutto il catalogo a capo, come nel riferimento. Il tipo della
     pagina corrente entra comunque nella riga chiusa, altrimenti si aprirebbe
     una pagina il cui menu non mostra dove ti trovi. */
  const primaRiga = CHIP_ROW_TYPES.some((t) => t.slug === activeSlug)
    ? CHIP_ROW_TYPES
    : [...CHIP_ROW_TYPES, ...QR_TYPES_ATTIVI.filter((t) => t.slug === activeSlug)];
  const tipi = aperto ? QR_TYPES_ATTIVI : primaRiga;

  return (
    // Sale sopra il bordo dell'hero (-mt-8) ma non resta fissa durante lo
    // scroll: solo in cima alla pagina, come richiesto — non deve seguire
    // l'utente mentre legge il resto della pagina.
    <div className="container-site relative z-10 -mt-8">
      <Card padding="sm" className="relative overflow-hidden">
        {/* Sfumatura sul bordo destro invece di un "Altro" sticky: da chiuso
            quello restava incollato al bordo e finiva sopra l'ultimo tipo
            visibile, tipo attivo compreso, quando la riga non ci stava tutta
            su schermi stretti. Stesso indizio di scroll di `QrTypeMenu`. */}
        {!aperto && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-1.5 right-1.5 z-10 w-10 rounded-r-input bg-gradient-to-l from-surface to-transparent"
          />
        )}
        <ul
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
                  to={`/genera/${t.slug}`}
                  className={cn(
                    'flex h-[76px] flex-col items-center justify-center gap-2 rounded-input px-2 text-center transition-colors',
                    active
                      ? 'bg-indigo-500 text-white'
                      : 'text-ink hover:bg-canvas',
                  )}
                >
                  <span
                    className="flex size-9 items-center justify-center rounded-input"
                    style={active ? undefined : { backgroundColor: `${t.color}1F` }}
                    aria-hidden
                  >
                    <t.icon size={18} strokeWidth={1.9} color={active ? '#ffffff' : t.color} />
                  </span>
                  <span className="text-[11.5px] font-medium whitespace-nowrap">
                    {t.chipLabel}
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
              aria-label={aperto ? 'Mostra meno tipi di QR Code' : 'Mostra tutti i tipi di QR Code'}
              onClick={() => setAperto((v) => !v)}
              className="flex h-[76px] w-full flex-col items-center justify-center gap-2 rounded-input bg-canvas px-2 text-center text-ink transition-colors hover:bg-indigo-100"
            >
              <span
                className="flex size-9 items-center justify-center rounded-input bg-indigo-100"
                aria-hidden
              >
                {aperto ? (
                  <Minus size={18} strokeWidth={1.9} className="text-indigo-500" />
                ) : (
                  <Plus size={18} strokeWidth={1.9} className="text-indigo-500" />
                )}
              </span>
              <span className="text-[11.5px] font-medium whitespace-nowrap">
                {aperto ? 'Meno' : 'Altro'}
              </span>
            </button>
          </li>
        </ul>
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
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {items.map((t) => (
        <li key={t.name}>
          <Card className="h-full" padding="md">
            <p className="text-[13px] text-yellow-500" aria-label={`${t.rating} stelle su 5`}>
              {'★'.repeat(t.rating)}
              <span className="text-line-strong">{'★'.repeat(5 - t.rating)}</span>
            </p>
            <blockquote className="mt-3 text-[13px] leading-relaxed text-ink">
              “{t.quote}”
            </blockquote>
            <footer className="mt-4 flex items-center gap-3">
              <span
                className="flex size-9 items-center justify-center rounded-pill bg-canvas text-[12px] font-bold text-ink-muted"
                aria-hidden
              >
                {t.name.charAt(0)}
              </span>
              <span>
                <span className="block text-[13px] font-bold text-ink">{t.name}</span>
                <span className="block text-[12px] text-ink-muted">{t.role}</span>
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
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {types.map((t) => (
        <li key={t.slug}>
          <Link href={`/genera/${t.slug}`} className="block h-full">
            <Card interactive padding="md" className="flex h-full flex-col gap-3">
              <div className="flex items-start gap-3">
                <IconTile icon={t.icon} color={t.color} size="lg" />
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-bold text-ink">{t.name}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                    {t.description}
                  </p>
                </div>
              </div>
              {t.tag && (
                <span
                  className="mt-auto self-start rounded-[5px] px-2 py-1 text-[10.5px] font-semibold"
                  style={{ backgroundColor: `${t.color}1A`, color: t.color }}
                >
                  {t.tag}
                </span>
              )}
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
