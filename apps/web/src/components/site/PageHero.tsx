'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { DEFAULT_DESIGN } from '@/types/qr';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { QrPreview } from '@/components/qr/QrPreview';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface PageHeroCard {
  icon: LucideIcon;
  label: string;
  /** Posizione della card su telefono e tablet (sopra `lg` la decide il palco). */
  position: string;
}

/**
 * PageHero: hero chiara delle pagine dei tipi QR (e di Risorse), alla stessa
 * altezza in tutto il sito (566px da `lg`, come Home, WiFi e Menu).
 *
 * Da `lg` la colonna destra è un palco in unità `cqw` che si scala con la
 * larghezza: al centro la foto editoriale (Higgsfield, già esistente), a
 * sinistra, se c'è `qr`, una card di vetro con un QR vero, a destra le card.
 * Sotto `lg` resta la foto con le card come prima. Nessun testo dentro le
 * immagini: card e didascalie sono HTML.
 */
const QR_CQW = 21;
const QR_BASE = 150;

export function PageHero({
  breadcrumb,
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
  qr,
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
  /** QR vero mostrato in una card di vetro accanto alla foto. */
  qr?: { payload: string; label: string };
}) {
  const tr = useT();
  /* Il QR è un componente a misura fissa: si scala in base al palco. */
  const palco = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.8);
  useEffect(() => {
    const el = palco.current;
    if (!el || !qr) return;
    const ro = new ResizeObserver(() => setScala((el.clientWidth * QR_CQW) / 100 / QR_BASE));
    ro.observe(el);
    return () => ro.disconnect();
  }, [qr]);

  /* Seconda riga lunga ("Condividi qualsiasi documento"): un passo più piccola,
     così il titolo resta su due-tre righe e l'hero alla stessa altezza. */
  const accentoLungo = typeof titleAccent === 'string' && titleAccent.length > 16;

  return (
    <section className="relative flex items-center overflow-hidden bg-[linear-gradient(115deg,#fbfdf9_0%,#f1f7ec_55%,#e7f3dc_100%)] lg:min-h-[566px]">
      <span aria-hidden className="pointer-events-none absolute -top-40 left-[40%] size-[480px] rounded-pill bg-[#dff2cc]/60 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 size-[440px] rounded-pill bg-[#cfeeae]/55 blur-3xl" />
      {/* Griglia di punti, appena accennata, dietro al palco. */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-10 right-[6%] hidden h-40 w-56 opacity-50 lg:block"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(22,51,0,0.22) 1.2px, transparent 1.4px)', backgroundSize: '18px 18px' }}
      />

      <div className="container-site relative grid w-full grid-cols-1 items-center gap-10 pt-8 pb-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8 lg:py-10">
        <Reveal>
          {breadcrumb && (
            <nav aria-label={tr("Percorso")} className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-label text-ink-muted">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-ink">
                        {tr(crumb.label)}
                      </Link>
                    ) : (
                      <span className="text-ink">{tr(crumb.label)}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Niente badge sopra il titolo (stile Wise): ripeteva il breadcrumb.
              La prop `badge` resta per compatibilità ma non si disegna. */}
          <h1 className={`${`${typeof title === 'string' ? tr(title) : ''} ${typeof titleAccent === 'string' ? tr(titleAccent) : ''}`.trim().length > 22 ? 'text-display-page-lungo' : 'text-display-page'} text-ink`}>
            {tr(title)}
            {/* Lo spazio non si vede (la riga va a capo col `block`) ma lo
                leggono Google e i lettori di schermo: "QR WiFi", non "QRWiFi". */}
            {titleAccent && ' '}
            {titleAccent && (
              <span className={cn('block text-yellow-600', accentoLungo && 'mt-1 text-[0.6em] leading-[1.02]')}>{tr(titleAccent)}</span>
            )}
          </h1>
          <svg viewBox="0 0 300 14" aria-hidden className="mt-1 h-3 w-48 text-yellow-500/70">
            <path d="M4 9C60 2 150 12 296 4" stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
          </svg>

          <p className="mt-4 max-w-xl text-[17px] leading-[1.55] text-ink-muted lg:text-[18px]">{tr(lead)}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink to={ctaPrimary.to} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr(ctaPrimary.label)}
            </ButtonLink>
            {ctaSecondary && (
              <ButtonLink to={ctaSecondary.to} variant="outline" size="lg">
                {tr(ctaSecondary.label)}
              </ButtonLink>
            )}
          </div>

          {trust && trust.length > 0 && (
            <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-[18px] items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {tr(t)}
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={120} className="w-full">
          <div ref={palco} className="relative mx-auto w-full max-w-[380px] lg:aspect-[10/7.2] lg:max-w-none lg:[container-type:inline-size]">
            {/* Foto editoriale nel riquadro tondo. */}
            <div
              className={cn(
                'relative aspect-[4/5] w-full overflow-hidden rounded-[40px] bg-canvas-soft shadow-raised ring-1 ring-white/70',
                'lg:absolute lg:top-[1cqw] lg:w-[49cqw] lg:rounded-[4cqw]',
                qr ? 'lg:left-[22cqw]' : 'lg:left-[18cqw]',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- scena statica, dimensioni note */}
              <img
                src={photoSrc}
                width={photoW}
                height={photoH}
                alt={tr(photoAlt)}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 block size-full object-cover object-top"
              />
            </div>

            {/* Card di vetro con un QR vero, inclinata, a sinistra della foto. */}
            {qr && (
              <div
                aria-hidden
                className="pointer-events-none absolute hidden -rotate-[6deg] rounded-[3cqw] bg-white/75 shadow-raised ring-1 ring-white/90 backdrop-blur-xl lg:top-[18cqw] lg:left-[2cqw] lg:block lg:w-[27cqw] lg:p-[2.1cqw]"
              >
                <p className="mb-[1.3cqw] text-center text-[clamp(9px,1.45cqw,13px)] leading-tight font-semibold text-ink-muted">{tr(qr.label)}</p>
                <div className="overflow-hidden rounded-[1.8cqw] bg-white" style={{ height: `${QR_CQW}cqw` }}>
                  <div className="origin-top-left" style={{ width: QR_BASE, height: QR_BASE, transform: `scale(${scala})` }}>
                    <QrPreview
                      payload={qr.payload}
                      design={{ ...DEFAULT_DESIGN, foreground: '#163300', pattern: 'rounded', eyeStyle: 'rounded-lg' }}
                      size={QR_BASE}
                      showBrackets={false}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Card: su telefono e tablet nella posizione di sempre, da `lg` in colonna a destra della foto. */}
            {cards?.map((card, i) => (
              <span
                key={card.label}
                className={cn(
                  'absolute hidden items-center gap-2.5 rounded-[18px] border border-white/80 bg-white/90 py-2.5 pr-4 pl-2.5 shadow-raised backdrop-blur-md sm:flex',
                  'lg:w-[28cqw] lg:gap-[1.2cqw] lg:rounded-[2cqw] lg:py-[1.1cqw] lg:pr-[1.5cqw] lg:pl-[1.1cqw]',
                  'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                  card.position,
                  qr ? 'lg:right-auto! lg:bottom-auto! lg:left-[70cqw]!' : 'lg:right-auto! lg:bottom-auto! lg:left-[66cqw]!',
                  i === 0 ? 'lg:top-[9cqw]!' : i === 1 ? 'lg:top-[38cqw]!' : 'lg:top-[54cqw]!',
                )}
                style={{ animationDelay: `${i * 900}ms` }}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600 lg:size-[4.2cqw]" aria-hidden>
                  <card.icon className="size-4 lg:size-[55%]" strokeWidth={2.2} />
                </span>
                <span className="text-label leading-tight font-semibold text-ink lg:text-[clamp(10px,1.8cqw,15px)]">{tr(card.label)}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
