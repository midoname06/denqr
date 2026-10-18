'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ChevronRight, RefreshCw, Send, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { MenuPreview } from '@/components/qr/MenuPreview';
import { MENU_MODELLI_PRO, conFotoAssolute } from '@/components/qr/menuModelliPro';
import { cn } from '@/utils/cn';

/**
 * Hero della pagina QR Menu: fondo verde chiarissimo con foglie sfocate, lo
 * chef ritagliato su un riquadro tondo, il menu vero (stesso renderer della
 * pagina pubblica) in un telefono inclinato e tre card fluttuanti.
 *
 * Nessun testo dentro le immagini: titoli, card e menu sono HTML, così si
 * traducono. Le foglie sono disegnate qui (SVG), non foto.
 */

const CARD: { icon: LucideIcon; label: string; position: string }[] = [
  { icon: RefreshCw, label: 'Menu sempre aggiornato', position: 'top-[8%] -left-3 lg:-left-14' },
  { icon: Smartphone, label: 'Nessuna app richiesta', position: 'top-[58%] -right-3 lg:-right-10' },
  { icon: Send, label: 'Facile da condividere', position: 'top-[31%] -left-3 lg:-left-16' },
];

/** Foglia disegnata: due tinte di verde e una nervatura chiara. */
function Foglia({ className, id, ruota = 0, scura }: { className?: string; id: string; ruota?: number; scura?: boolean }) {
  const a = scura ? '#2f8f2f' : '#7ccf3e';
  const b = scura ? '#14532d' : '#2f9e44';
  return (
    <svg viewBox="0 0 120 160" aria-hidden className={className} style={{ transform: `rotate(${ruota}deg)` }}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <path d="M60 4C18 34 8 92 48 152c4 6 20 6 24 0 40-60 30-118-12-148Z" fill={`url(#${id}-g)`} />
      <path d="M60 14c-2 40-2 90 2 136" stroke="#e9f7d8" strokeOpacity=".55" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M61 50c-14-8-22-16-26-26M61 78c16-8 24-18 28-30M60 108c-14-6-22-14-28-24M61 128c10-6 16-12 20-20" stroke="#e9f7d8" strokeOpacity=".35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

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
  /* Le foto del menu nel telefono hanno bisogno di un indirizzo completo:
     l'origine si legge dopo il montaggio, così server e client coincidono. */
  const [origine, setOrigine] = useState('');
  useEffect(() => setOrigine(window.location.origin), []);
  const dati = origine ? conFotoAssolute(MENU_MODELLI_PRO.find((m) => m.id === 'minimal')!.dati, origine) : null;

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(115deg,#f7fcf2_0%,#edf8e3_55%,#e3f4d3_100%)]">
      {/* Macchie morbide e foglie sfocate sullo sfondo. */}
      <span aria-hidden className="pointer-events-none absolute -top-40 left-[38%] size-[520px] rounded-pill bg-[#d9f0c3]/60 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -right-24 bottom-0 size-[420px] rounded-pill bg-[#cdeea9]/60 blur-3xl" />
      <Foglia id="f1" className="pointer-events-none absolute top-6 left-[44%] hidden w-14 opacity-90 blur-[1.5px] lg:block" ruota={-28} />
      <Foglia id="f2" scura className="pointer-events-none absolute -right-6 -bottom-8 hidden w-44 rotate-[18deg] opacity-95 blur-[2px] lg:block" ruota={-24} />
      <Foglia id="f3" className="pointer-events-none absolute right-[30%] bottom-3 hidden w-10 opacity-80 blur-[1px] xl:block" ruota={40} />

      <div className="container-site relative grid items-center gap-10 pt-8 pb-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pt-8 lg:pb-12">
        <Reveal>
          {breadcrumb && (
            <nav aria-label="Percorso" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-label text-ink-muted">
                {breadcrumb.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight size={13} aria-hidden />}
                    {crumb.to ? (
                      <Link href={crumb.to} className="transition-colors hover:text-ink">{crumb.label}</Link>
                    ) : (
                      <span className="text-ink">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className="text-display-page text-ink">
            {title}
            {titleAccent && <span className="block text-yellow-600">{titleAccent}</span>}
          </h1>
          {/* Pennellata lime sotto il titolo, come nel riferimento. */}
          <svg viewBox="0 0 300 14" aria-hidden className="-mt-1 mb-1 h-3 w-56 text-yellow-500/70">
            <path d="M4 9C60 2 150 12 296 4" stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
          </svg>

          <p className="mt-5 max-w-xl text-[17px] leading-[1.55] text-ink-muted lg:text-[19px]">{lead}</p>

          <div className="mt-8">
            <ButtonLink to={ctaPrimary.to} variant="primary" size="lg" iconRight={<ArrowRight size={16} strokeWidth={2.5} />}>
              {ctaPrimary.label}
            </ButtonLink>
          </div>

          {trust && trust.length > 0 && (
            <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2 text-body text-ink-muted">
                  <span className="flex size-[18px] items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={120} className="relative mx-auto w-full max-w-[400px] lg:max-w-[352px]">
          {/* Telefono con il menu vero, inclinato e sfumato dietro lo chef. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-2 -right-24 hidden h-[430px] w-[232px] rotate-[8deg] opacity-90 [mask-image:linear-gradient(to_bottom,#000_62%,transparent_96%)] lg:block"
          >
            {dati && (
              <div className="absolute top-0 left-0 w-[320px] origin-top-left scale-[0.72]">
                <MenuPreview dati={dati} altezza={560} larghezza={320} />
              </div>
            )}
          </div>

          {/* Riquadro tondo con lo chef ritagliato. */}
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[44px] bg-[linear-gradient(160deg,#eaf8dc_0%,#cfeeb0_100%)] shadow-raised ring-1 ring-white/70">
            <span aria-hidden className="absolute -top-10 -left-10 size-56 rounded-pill bg-white/45 blur-2xl" />
            <span aria-hidden className="absolute right-0 bottom-0 left-0 h-1/3 bg-gradient-to-t from-[#b5e48a]/40 to-transparent" />
            {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio statico, dimensioni note */}
            <img
              src="/page-hero/chef-menu.webp"
              width={840}
              height={1050}
              alt="Uno chef sorridente mostra un cartoncino con il QR del menu"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-x-0 bottom-0 block w-full object-contain object-bottom"
            />
          </div>

          {CARD.map((card, i) => (
            <span
              key={card.label}
              className={cn(
                'absolute hidden items-center gap-2.5 rounded-[20px] border border-white/80 bg-white/90 py-2.5 pr-4 pl-2.5 shadow-raised backdrop-blur-md sm:flex',
                'motion-safe:animate-[qrv-float_6s_ease-in-out_infinite]',
                card.position,
              )}
              style={{ animationDelay: `${i * 900}ms` }}
            >
              <span className="flex size-9 items-center justify-center rounded-pill bg-green-100 text-green-600" aria-hidden>
                <card.icon size={17} strokeWidth={2.2} />
              </span>
              <span className="max-w-[9.5rem] text-label leading-tight font-semibold text-ink">{card.label}</span>
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
