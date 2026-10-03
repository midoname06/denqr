'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/utils/cn';

export interface PageHeroCard {
  icon: LucideIcon;
  label: string;
  /** Posizione sulla colonna visual, in percentuale del contenitore. */
  position: string;
}

/**
 * PageHero — hero chiara con foto, stessa taglia e struttura di `HomeHero`
 * (testo a sinistra, foto ritagliata + card fluttuanti a destra), riusata
 * su tutte le pagine che prima avevano l'hero navy generica (`Hero.tsx`,
 * ancora in uso solo dove non è stato ancora sostituito).
 *
 * La foto è sempre un ritaglio Higgsfield su fondo tolto (PNG con alpha):
 * il colore dietro lo decide il tema (gli aloni sfocati), non lo scatto.
 */
export function PageHero({
  breadcrumb,
  badge,
  title,
  titleAccent,
  lead,
  ctaPrimary,
  ctaSecondary,
  trust,
  photoSrc,
  photoW,
  photoH,
  photoAlt,
  cards,
}: {
  breadcrumb?: { label: string; to?: string }[];
  badge?: string;
  title: ReactNode;
  titleAccent?: ReactNode;
  lead: string;
  ctaPrimary: { label: string; to: string };
  ctaSecondary?: { label: string; to: string };
  trust?: string[];
  photoSrc: string;
  photoW: number;
  photoH: number;
  photoAlt: string;
  cards?: PageHeroCard[];
}) {
  return (
    <section className="relative overflow-hidden bg-canvas-soft">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-32 right-[8%] size-[480px] rounded-full bg-yellow-500/12 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-[-10%] size-[440px] rounded-full bg-indigo-500/8 blur-3xl"
      />

      <div className="container-site relative grid items-center gap-10 pt-8 pb-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:pt-12 lg:pb-16">
        <Reveal>
          {breadcrumb && (
            <nav aria-label="Percorso" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-muted">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-ink">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-ink">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {badge && (
            <Badge tone="yellow" uppercase className="mb-5">
              {badge}
            </Badge>
          )}

          <h1 className="text-[34px] leading-[1.08] font-black tracking-[-0.02em] text-ink sm:text-[42px] lg:text-[52px]">
            {title}
            {titleAccent && <span className="block text-yellow-600">{titleAccent}</span>}
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted lg:text-[16px]">
            {lead}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink
              to={ctaPrimary.to}
              variant="primary"
              size="lg"
              iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
            >
              {ctaPrimary.label}
            </ButtonLink>
            {ctaSecondary && (
              <ButtonLink to={ctaSecondary.to} variant="outline" size="lg">
                {ctaSecondary.label}
              </ButtonLink>
            )}
          </div>

          {trust && trust.length > 0 && (
            <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <span
                    className="flex size-4.5 items-center justify-center rounded-pill bg-green-100 text-green-600"
                    aria-hidden
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={120} className="relative mx-auto w-full max-w-[380px] lg:max-w-[420px]">
          {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio statico, dimensioni note */}
          <img
            src={photoSrc}
            width={photoW}
            height={photoH}
            alt={photoAlt}
            fetchPriority="high"
            decoding="async"
            className="relative block w-full"
          />

          {cards?.map((card, i) => (
            <span
              key={card.label}
              className={cn(
                'absolute hidden items-center gap-2 rounded-card border border-line bg-surface/95 px-3 py-2.5 shadow-raised backdrop-blur-sm sm:flex',
                'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                card.position,
              )}
              style={{ animationDelay: `${i * 900}ms` }}
            >
              <card.icon size={15} className="shrink-0 text-yellow-600" strokeWidth={2.2} />
              <span className="text-[12px] font-semibold whitespace-nowrap text-ink">
                {card.label}
              </span>
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
