'use client';

import Link from '@/components/i18n/Link';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Riquadro di una griglia "bento": quattro varianti, così la griglia non è
 * mai una fila di schede uguali.
 *
 *  - `foto`   foto a tutto riquadro, testo bianco in basso su una sfumatura scura;
 *  - `diviso` testo a sinistra e foto a destra (in colonna su telefono);
 *  - `scuro`  verde scuro con l'icona lime grande;
 *  - `lime`   pieno lime con testo inchiostro.
 *
 * Con `href` il riquadro intero è un link: freccia in alto a destra, al
 * passaggio la foto si avvicina appena e la freccia si sposta.
 */
export interface Riquadro {
  variante: 'foto' | 'diviso' | 'scuro' | 'lime';
  titolo: string;
  testo: string;
  icona?: LucideIcon;
  foto?: string;
  alt?: string;
  href?: string;
  /** Posizione nella griglia da lg in su (es. 'lg:col-span-2 lg:row-span-2'). */
  area?: string;
}

export function Bento({ riquadri, className }: { riquadri: Riquadro[]; className?: string }) {
  return (
    <ul className={cn('grid gap-4 lg:auto-rows-[292px] lg:grid-cols-4', className)}>
      {riquadri.map((r, i) => (
        <Reveal as="li" key={r.titolo} delay={i * 70} className={cn('min-h-0', r.area)}>
          <Contenitore r={r}>
            <Interno r={r} />
          </Contenitore>
        </Reveal>
      ))}
    </ul>
  );
}

function Contenitore({ r, children }: { r: Riquadro; children: ReactNode }) {
  const cls = cn(
    'group relative flex h-full overflow-hidden rounded-panel',
    r.variante === 'foto' && 'min-h-[340px] bg-ink lg:min-h-0',
    r.variante === 'diviso' && 'flex-col bg-surface ring-1 ring-line sm:flex-row',
    r.variante === 'scuro' && 'min-h-[260px] bg-ink-deep text-white lg:min-h-0',
    r.variante === 'lime' && 'min-h-[260px] bg-yellow-500 text-ink lg:min-h-0',
    r.href && 'outline-none focus-visible:ring-4 focus-visible:ring-ink/30',
  );
  return r.href ? (
    <Link href={r.href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}

function Freccia({ chiara }: { chiara?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute top-5 right-5 z-10 flex size-11 items-center justify-center rounded-pill transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none',
        chiara ? 'bg-surface text-ink' : 'bg-ink text-yellow-500',
      )}
    >
      <ArrowUpRight size={20} strokeWidth={2.4} />
    </span>
  );
}

function Foto({ r, className }: { r: Riquadro; className?: string }) {
  const tr = useT();
  return (
    // eslint-disable-next-line @next/next/no-img-element -- foto statiche ottimizzate a mano (webp)
    <img
      src={r.foto}
      alt={r.alt ? tr(r.alt) : ''}
      loading="lazy"
      decoding="async"
      className={cn(
        'object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none',
        className,
      )}
    />
  );
}

function Interno({ r }: { r: Riquadro }) {
  const tr = useT();
  const Icona = r.icona;

  if (r.variante === 'foto') {
    return (
      <>
        <Foto r={r} className="absolute inset-0 size-full" />
        {/* Sfumatura solo dove sta il testo: la foto resta piena in alto. */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
        {r.href && <Freccia chiara />}
        <div className="relative mt-auto p-6 text-white md:p-8">
          <h3 className="font-display-wise text-[30px] leading-[0.95] uppercase md:text-[38px]">{tr(r.titolo)}</h3>
          <p className="mt-3 max-w-[42ch] text-body-lg text-white/85">{tr(r.testo)}</p>
        </div>
      </>
    );
  }

  if (r.variante === 'diviso') {
    return (
      <>
        <div className="flex flex-1 flex-col justify-end p-6 md:p-8">
          {Icona && (
            <span className="mb-auto flex size-11 items-center justify-center rounded-pill bg-yellow-100 text-ink-deep">
              <Icona size={20} strokeWidth={2.3} aria-hidden />
            </span>
          )}
          <h3 className="mt-6 font-display-wise text-[28px] leading-[0.95] text-ink uppercase md:text-[32px]">{tr(r.titolo)}</h3>
          <p className="mt-3 max-w-[36ch] text-body text-ink-muted">{tr(r.testo)}</p>
        </div>
        <div className="relative h-56 shrink-0 overflow-hidden sm:h-auto sm:w-[46%]">
          <Foto r={r} className="absolute inset-0 size-full" />
          {r.href && <Freccia chiara />}
        </div>
      </>
    );
  }

  const scuro = r.variante === 'scuro';
  return (
    <div className="flex w-full flex-col p-6 md:p-7">
      {r.href && <Freccia chiara={scuro} />}
      {Icona && (
        <span
          className={cn(
            'flex size-14 items-center justify-center rounded-[18px]',
            scuro ? 'bg-yellow-500 text-ink' : 'bg-ink text-yellow-500',
          )}
        >
          <Icona size={26} strokeWidth={2.2} aria-hidden />
        </span>
      )}
      <h3 className="mt-auto pt-8 font-display-wise text-[26px] leading-[0.95] uppercase md:text-[28px]">{tr(r.titolo)}</h3>
      <p className={cn('mt-2.5 text-body', scuro ? 'text-white/80' : 'text-ink')}>{tr(r.testo)}</p>
    </div>
  );
}
