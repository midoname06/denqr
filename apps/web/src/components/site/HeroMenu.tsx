'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from '@/components/i18n/Link';
import { ArrowRight, Check, ChevronRight, RefreshCw, Send, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { MenuPreview } from '@/components/qr/MenuPreview';
import { MENU_MODELLI_PRO, conFotoAssolute } from '@/components/qr/menuModelliPro';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Hero della pagina QR Menu.
 *
 * Da `lg` in su la scena è un palco che si scala con la larghezza della
 * colonna (unità `cqw`): card a sinistra, foto dello chef al centro, telefono
 * col menu vero (stesso renderer della pagina pubblica) a destra e davanti.
 * Nessuna card tocca il viso e il telefono si vede intero. Sotto `lg` resta
 * solo la foto.
 *
 * Nessun testo dentro le immagini: titoli, card e menu sono HTML, quindi si
 * traducono. Foto dello chef e foglie sono generate con Higgsfield.
 */

const CARD: { icon: LucideIcon; label: string; top: string; left: string }[] = [
  { icon: RefreshCw, label: 'Menu sempre aggiornato', top: 'lg:top-[6cqw]', left: 'lg:left-0' },
  { icon: Send, label: 'Facile da condividere', top: 'lg:top-[27cqw]', left: 'lg:left-[1.5cqw]' },
  { icon: Smartphone, label: 'Nessuna app richiesta', top: 'lg:top-[48cqw]', left: 'lg:left-0' },
];

/** Larghezza del telefono in unità del palco, e dimensione di partenza dell'anteprima. */
const TEL_CQW = 33;
const TEL_BASE = 320;

export function HeroMenu({
  breadcrumb,
  title,
  titleAccent,
  lead,
  ctaPrimary,
  trust,
}: {
  breadcrumb?: { label: string; to?: string }[];
  title: ReactNode;
  titleAccent?: ReactNode;
  lead: string;
  ctaPrimary: { label: string; to: string };
  trust?: string[];
}) {
  const tr = useT();
  /* Le foto del menu nel telefono hanno bisogno di un indirizzo completo:
     l'origine si legge dopo il montaggio, così server e client coincidono. */
  const [origine, setOrigine] = useState('');
  useEffect(() => setOrigine(window.location.origin), []);
  const dati = origine ? conFotoAssolute(MENU_MODELLI_PRO.find((m) => m.id === 'minimal')!.dati, origine) : null;

  /* Il telefono è un iframe di larghezza fissa: si scala in base al palco. */
  const palco = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.7);
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScala((el.clientWidth * TEL_CQW) / 100 / TEL_BASE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="relative flex items-center overflow-hidden bg-[linear-gradient(115deg,#f7fcf2_0%,#edf8e3_55%,#e3f4d3_100%)] lg:min-h-[566px]">
      {/* Macchie morbide e foglie vere, sfocate, sullo sfondo. */}
      <span aria-hidden className="pointer-events-none absolute -top-40 left-[38%] size-[520px] rounded-pill bg-[#d9f0c3]/60 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -right-24 bottom-0 size-[420px] rounded-pill bg-[#cdeea9]/60 blur-3xl" />
      {/* eslint-disable @next/next/no-img-element -- ritagli statici decorativi */}
      <img src="/page-hero/foglia-2.webp" alt="" aria-hidden width={640} height={272} loading="lazy"
        className="pointer-events-none absolute top-7 left-[41%] hidden w-24 rotate-[-24deg] opacity-90 blur-[1.5px] lg:block" />
      <img src="/page-hero/foglia-1.webp" alt="" aria-hidden width={560} height={538} loading="lazy"
        className="pointer-events-none absolute -right-8 -bottom-10 hidden w-44 rotate-[14deg] opacity-95 blur-[2.5px] lg:block" />
      {/* eslint-enable @next/next/no-img-element */}

      <div className="container-site relative grid w-full grid-cols-1 items-center gap-10 pt-8 pb-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-8 lg:py-10">
        <Reveal>
          {breadcrumb && (
            <nav aria-label={tr("Percorso")} className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-label text-ink-muted">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-ink">{tr(crumb.label)}</Link>
                    ) : (
                      <span className="text-ink">{tr(crumb.label)}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className={`${`${tr(title)} ${tr(titleAccent ?? '')}`.trim().length > 22 ? 'text-display-page-lungo' : 'text-display-page'} text-ink`}>
            {tr(title)}
            {/* Spazio invisibile ma letto da Google: "QR Menu", non "QRMenu". */}
            {titleAccent && <> <span className="block text-yellow-600">{tr(titleAccent)}</span></>}
          </h1>
          {/* Pennellata lime sotto il titolo, come nel riferimento. */}
          <svg viewBox="0 0 300 14" aria-hidden className="-mt-1 mb-1 h-3 w-56 text-yellow-500/70">
            <path d="M4 9C60 2 150 12 296 4" stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
          </svg>

          <p className="mt-4 max-w-xl text-[17px] leading-[1.5] text-ink-muted lg:text-[18px]">{tr(lead)}</p>

          <div className="mt-6">
            <ButtonLink to={ctaPrimary.to} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {tr(ctaPrimary.label)}
            </ButtonLink>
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
          {/* Palco: da `lg` ha proporzioni fisse e tutto dentro è in unità `cqw`. */}
          <div ref={palco} className="relative mx-auto w-full max-w-[420px] lg:aspect-[10/7] lg:max-w-none lg:[container-type:inline-size]">
            {/* Foto dello chef, nel riquadro tondo. */}
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[44px] bg-[#cfeeb0] shadow-raised ring-1 ring-white/70 lg:absolute lg:top-[1.5cqw] lg:left-[15cqw] lg:w-[50cqw] lg:rounded-[4.2cqw]">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto statica, dimensioni note */}
              <img
                src="/page-hero/chef-menu-ristorante.webp"
                width={900}
                height={1200}
                alt={tr("Uno chef sorridente porta un piatto di pasta fresca in sala")}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 block size-full object-cover object-[50%_20%]"
              />
            </div>

            {/* Telefono col menu vero, inclinato, davanti e intero. */}
            <div
              aria-hidden
              className="pointer-events-none absolute hidden rotate-[6deg] drop-shadow-[0_24px_40px_rgba(22,51,0,0.28)] lg:block lg:top-[4cqw] lg:left-[58cqw]"
              style={{ width: `${TEL_CQW}cqw`, height: `${TEL_CQW * 1.86}cqw` }}
            >
              {dati && (
                <div className="absolute top-0 left-0 origin-top-left" style={{ width: TEL_BASE, transform: `scale(${scala})` }}>
                  <MenuPreview dati={dati} altezza={580} larghezza={TEL_BASE} />
                </div>
              )}
            </div>

            {CARD.map((card, i) => (
              <span
                key={card.label}
                className={cn(
                  'absolute hidden w-[24.5cqw] items-center gap-[1.3cqw] rounded-[2cqw] border border-white/80 bg-white/90 py-[1.1cqw] pr-[1.6cqw] pl-[1.1cqw] shadow-raised backdrop-blur-md lg:flex',
                  'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                  card.top,
                  card.left,
                )}
                style={{ animationDelay: `${i * 900}ms` }}
              >
                <span className="flex size-[4.2cqw] shrink-0 items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                  <card.icon className="size-[55%]" strokeWidth={2.2} />
                </span>
                <span className="text-[clamp(11px,1.9cqw,15px)] leading-tight font-semibold text-ink">{tr(card.label)}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
