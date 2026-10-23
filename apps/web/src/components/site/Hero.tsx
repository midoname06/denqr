'use client';

import type { ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { ArrowRight, ChevronRight, Facebook, Instagram, Twitter } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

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
  const tr = useT();
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      {/* Blob decorativi del DS */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-28 -right-24 size-64 rounded-pill bg-ink-deep sm:-top-40 sm:size-[520px] lg:-right-10 lg:size-[620px]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -right-16 size-48 rounded-pill bg-yellow-500 sm:-bottom-52 sm:right-40 sm:size-[380px] lg:right-64 lg:size-[440px]"
      />

      <div
        className={cn(
          'container-site relative grid items-center gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10',
          compact ? 'py-8 lg:py-12' : 'py-10 lg:py-14',
          // Altezza uniforme su desktop: ogni pagina ha lo stesso hero,
          // cambiano solo testo e illustrazione. Sotto `lg` le due colonne si
          // impilano, quindi le altezze si sommano: lì niente minimo, o l'hero
          // si mangia l'intero schermo prima che si veda il contenuto.
          'lg:min-h-[440px]',
        )}
      >
        <div className="relative">
          {breadcrumb && (
            // Fuori dal flusso su desktop (occupa il padding superiore
            // dell'hero): non deve far crescere l'hero solo nelle pagine
            // che lo hanno, allineato al titolo.
            <nav
              aria-label={tr("Percorso")}
              className="mb-6 lg:absolute lg:-top-10 lg:left-0 lg:mb-0"
            >
              <ol className="flex flex-wrap items-center gap-1.5 text-label text-white/60">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-white">
                        {tr(crumb.label)}
                      </Link>
                    ) : (
                      <span className="text-white/85">{tr(crumb.label)}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {eyebrow && (
            <Badge tone="yellow" uppercase className="mb-5">
              {tr(eyebrow)}
            </Badge>
          )}

          {/* Stessa scala su tutte le pagine (prima le pagine tipo usavano
              `text-display` a 72px e la home 40px: due hero di altezza
              diversa a parità di struttura). */}
          <h1 className="text-display-page">
            <span className={inlineAccent ? 'text-yellow-500' : 'block'}>
              {tr(title)}
            </span>
            {titleAccent &&
              (inlineAccent ? (
                <> {tr(titleAccent)}</>
              ) : (
                /* Lo spazio non si vede ma lo leggono Google e i lettori di schermo. */
                <> <span className="block text-yellow-500">{tr(titleAccent)}</span></>
              ))}
          </h1>

          {/* Riserva lo spazio del sottotitolo più lungo del sito: testi più
              corti non accorciano l'hero, e nessun testo viene troncato. Il
              minimo vale solo da `lg`, dove le colonne sono affiancate. */}
          {subtitle && (
            <p className="mt-4 max-w-lg text-body leading-relaxed text-white/80 lg:mt-5 lg:min-h-[56px] lg:text-body-lg">
              {tr(subtitle)}
            </p>
          )}

          {/* Su schermi stretti i bullet stanno su una riga ciascuno e le
              descrizioni raddoppiavano l'altezza dell'hero: lì restano solo
              icona + etichetta, compatte. Le descrizioni tornano da `sm`. */}
          {bullets && bullets.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 sm:gap-x-6 sm:gap-y-3.5 lg:mt-6">
              {bullets.map(({ icon: Icon, label, description }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 sm:max-w-44 sm:items-start"
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-pill border border-yellow-500/50 text-yellow-500 sm:mt-0.5 sm:size-8"
                    aria-hidden
                  >
                    <Icon size={14} className="sm:size-[15px]" />
                  </span>
                  <span>
                    <span className="block text-body font-bold">{tr(label)}</span>
                    {description && (
                      <span className="hidden text-label leading-snug text-white/65 sm:block">
                        {tr(description)}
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
              className="mt-6 lg:mt-7"
              iconRight={<ArrowRight size={17} strokeWidth={2.5} />}
            >
              {tr(cta.label)}
            </ButtonLink>
          )}

          {showSocials && (
            <div className="mt-6 lg:mt-8">
              <p className="mb-2.5 text-label font-semibold text-white/60">
                {tr("Seguici su")}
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
            {tr(visual)}
          </div>
        )}
      </div>
    </section>
  );
}
