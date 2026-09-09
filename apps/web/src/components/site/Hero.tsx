'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Facebook, Instagram, Twitter } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

export interface HeroBullet {
  icon: LucideIcon;
  label: string;
  description?: string;
}

/**
 * Hero — blocco di apertura navy comune a tutte le pagine dei mockup:
 * blob rosso in alto a destra, blob giallo in basso, titolo display,
 * sottotitolo, CTA gialla, eventuali bullet e visual a destra.
 */
export function Hero({
  eyebrow,
  title,
  titleAccent,
  subtitle,
  cta = { label: 'Inizia ora', to: '/genera' },
  bullets,
  showSocials,
  visual,
  breadcrumb,
  compact,
  inlineAccent,
  flushVisual = true,
  visualBleed = 'full',
}: {
  /**
   * Ancora l'illustrazione al bordo inferiore dell'hero, come nei mockup
   * (la mano viene tagliata dalla fascia navy).
   */
  flushVisual?: boolean;
  /**
   * Quanto l'illustrazione sborda oltre il bordo dell'hero.
   *
   * 'full' (default) è il bleed dei mockup: l'immagine tocca il bordo
   * inferiore della fascia navy. 'tight' alza l'illustrazione quel tanto che
   * basta a non finire sotto la riga dei tipi (`TypeChipRow`), che segue
   * l'hero e sale di 32px al suo interno (il suo `-mt-8`): con 'full' il
   * bordo dell'immagine spariva dietro quella card bianca invece che essere
   * tagliato dalla fascia navy come nel resto del sito.
   */
  visualBleed?: 'full' | 'tight';
  eyebrow?: string;
  /** Prima riga del titolo (bianca). */
  title: ReactNode;
  /** Seconda riga del titolo (gialla). */
  titleAccent?: ReactNode;
  /** Titolo e accento sulla stessa riga (es. "QR WhatsApp"). */
  inlineAccent?: boolean;
  subtitle?: ReactNode;
  cta?: { label: string; to: string } | null;
  bullets?: HeroBullet[];
  showSocials?: boolean;
  visual?: ReactNode;
  breadcrumb?: { label: string; to?: string }[];
  compact?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      {/* Blob decorativi del DS */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-28 -right-24 size-64 rounded-pill bg-red-500 sm:-top-40 sm:size-[520px] lg:-right-10 lg:size-[620px]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -right-16 size-48 rounded-pill bg-yellow-500 sm:-bottom-52 sm:right-40 sm:size-[380px] lg:right-64 lg:size-[440px]"
      />

      <div
        className={cn(
          'container-site relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]',
          compact ? 'py-12 lg:py-16' : 'py-14 lg:py-20',
          // Altezza uniforme su desktop: ogni pagina ha lo stesso hero,
          // cambiano solo testo e illustrazione.
          'lg:min-h-[526px]',
        )}
      >
        <div className="relative">
          {breadcrumb && (
            // Fuori dal flusso su desktop (occupa il padding superiore
            // dell'hero): non deve far crescere l'hero solo nelle pagine
            // che lo hanno, allineato al titolo.
            <nav
              aria-label="Percorso"
              className="mb-6 lg:absolute lg:-top-10 lg:left-0 lg:mb-0"
            >
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-white/60">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-white">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-white/85">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {eyebrow && (
            <Badge tone="yellow" uppercase className="mb-5">
              {eyebrow}
            </Badge>
          )}

          {/* Stessa scala su tutte le pagine (prima le pagine tipo usavano
              `text-display` a 72px e la home 40px: due hero di altezza
              diversa a parità di struttura). */}
          <h1 className="text-[36px] leading-[1.05] font-black tracking-[-0.01em] sm:text-[44px] lg:text-[52px]">
            <span className={inlineAccent ? 'text-yellow-500' : 'block'}>
              {title}
            </span>
            {titleAccent &&
              (inlineAccent ? (
                <> {titleAccent}</>
              ) : (
                <span className="block text-yellow-500">{titleAccent}</span>
              ))}
          </h1>

          {/* Riserva lo spazio del sottotitolo più lungo del sito (3 righe):
              testi più corti non accorciano l'hero, e nessun testo viene
              troncato. */}
          {subtitle && (
            <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-white/80 lg:min-h-[80px] lg:text-[16.5px]">
              {subtitle}
            </p>
          )}

          {bullets && bullets.length > 0 && (
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-4">
              {bullets.map(({ icon: Icon, label, description }) => (
                <li key={label} className="flex max-w-44 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-pill border border-yellow-500/50 text-yellow-500"
                    aria-hidden
                  >
                    <Icon size={15} />
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold">{label}</span>
                    {description && (
                      <span className="block text-[12px] leading-snug text-white/65">
                        {description}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {cta && (
            <ButtonLink
              to={cta.to}
              variant="primary"
              size="lg"
              className="mt-8"
              iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
            >
              {cta.label}
            </ButtonLink>
          )}

          {showSocials && (
            <div className="mt-10">
              <p className="mb-3 text-[11px] font-bold tracking-[0.1em] text-white/60 uppercase">
                Seguici su
              </p>
              <ul className="flex gap-3">
                {[Twitter, Facebook, Instagram].map((Icon, i) => (
                  <li key={i}>
                    <a
                      href="#"
                      aria-label={['Twitter', 'Facebook', 'Instagram'][i]}
                      className="flex size-9 items-center justify-center rounded-pill bg-white/10 text-white transition-colors hover:bg-yellow-500 hover:text-navy-900"
                    >
                      <Icon size={15} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {visual && (
          <div
            className={cn(
              'relative flex justify-center self-end lg:justify-end',
              flushVisual &&
                (visualBleed === 'tight'
                  ? '-mb-2 lg:-mb-6'
                  : compact
                    ? '-mb-12 lg:-mb-16'
                    : '-mb-14 lg:-mb-20'),
            )}
          >
            {visual}
          </div>
        )}
      </div>
    </section>
  );
}
