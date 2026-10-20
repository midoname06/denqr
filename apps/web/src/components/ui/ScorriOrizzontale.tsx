'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Riga che scorre di lato, pensata per il telefono: sotto `md` mostra
 * sfumature ai bordi (solo dal lato dove c'è altro), due frecce tonde per
 * scorrere con un tocco e, a richiesta, una barretta che dice a che punto
 * si è. Da `md` in su non aggiunge nulla: la riga resta com'era.
 *
 * `className` va all'elemento che scorre (come prima), `fade` è la classe
 * `from-*` del colore dello sfondo su cui sta la riga.
 */

interface Props extends Omit<HTMLAttributes<HTMLElement>, 'className'> {
  children: ReactNode;
  /** Tag dell'elemento che scorre (`ul`, `ol`, `div`…). */
  as?: ElementType;
  className?: string;
  wrapperClassName?: string;
  /** Classe `from-*` dello sfondo, per far svanire i bordi nello stesso colore. */
  fade?: string;
  /** Barretta di avanzamento sotto la riga. */
  indicatore?: boolean;
  innerRef?: Ref<HTMLElement>;
}

interface Stato {
  sx: boolean;
  dx: boolean;
  quota: number;
  pos: number;
}

const INIZIALE: Stato = { sx: false, dx: false, quota: 1, pos: 0 };

export function ScorriOrizzontale({
  children,
  as,
  className,
  wrapperClassName,
  fade = 'from-surface',
  indicatore = false,
  innerRef,
  ...resto
}: Props) {
  const tr = useT();
  const Tag = (as ?? 'div') as ElementType;
  const scroller = useRef<HTMLElement | null>(null);
  const [stato, setStato] = useState<Stato>(INIZIALE);

  const imposta = useCallback((el: HTMLElement | null) => {
    scroller.current = el;
    if (typeof innerRef === 'function') innerRef(el);
    else if (innerRef) (innerRef as { current: HTMLElement | null }).current = el;
  }, [innerRef]);

  const aggiorna = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const prossimo: Stato = {
      sx: el.scrollLeft > 4,
      dx: el.scrollLeft < max - 4,
      quota: Math.round((el.clientWidth / Math.max(el.scrollWidth, 1)) * 100) / 100,
      pos: max > 0 ? Math.round((el.scrollLeft / max) * 100) / 100 : 0,
    };
    setStato((p) => (p.sx === prossimo.sx && p.dx === prossimo.dx && p.quota === prossimo.quota && p.pos === prossimo.pos ? p : prossimo));
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    aggiorna();
    el.addEventListener('scroll', aggiorna, { passive: true });
    const ro = new ResizeObserver(aggiorna);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    const mo = new MutationObserver(() => {
      Array.from(el.children).forEach((c) => ro.observe(c));
      aggiorna();
    });
    mo.observe(el, { childList: true });
    return () => {
      el.removeEventListener('scroll', aggiorna);
      ro.disconnect();
      mo.disconnect();
    };
  }, [aggiorna]);

  const scorri = (verso: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: verso * Math.max(160, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  const freccia =
    'absolute top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-pill border border-line bg-surface text-ink shadow-raised transition-opacity duration-200 md:hidden';
  const bordo = 'pointer-events-none absolute inset-y-0 z-10 w-12 to-transparent transition-opacity duration-200 md:hidden';

  return (
    <div className={cn('min-w-0', wrapperClassName)}>
      <div className="relative">
        <Tag ref={imposta} className={className} {...resto}>
          {children}
        </Tag>

        <span aria-hidden className={cn(bordo, 'left-0 bg-gradient-to-r', fade, stato.sx ? 'opacity-100' : 'opacity-0')} />
        <span aria-hidden className={cn(bordo, 'right-0 bg-gradient-to-l', fade, stato.dx ? 'opacity-100' : 'opacity-0')} />

        <button
          type="button"
          aria-label={tr("Scorri a sinistra")}
          tabIndex={stato.sx ? 0 : -1}
          onClick={() => scorri(-1)}
          className={cn(freccia, 'left-1', stato.sx ? 'opacity-100' : 'pointer-events-none opacity-0')}
        >
          <ChevronLeft size={18} strokeWidth={2.4} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={tr("Scorri a destra")}
          tabIndex={stato.dx ? 0 : -1}
          onClick={() => scorri(1)}
          className={cn(freccia, 'right-1', stato.dx ? 'opacity-100' : 'pointer-events-none opacity-0')}
        >
          <ChevronRight size={18} strokeWidth={2.4} aria-hidden />
        </button>
      </div>

      {indicatore && stato.quota < 0.99 && (
        <div aria-hidden className="mx-auto mt-2 h-1 w-14 overflow-hidden rounded-pill bg-line md:hidden">
          <span
            className="block h-full rounded-pill bg-ink transition-[margin] duration-150"
            style={{ width: `${stato.quota * 100}%`, marginLeft: `${stato.pos * (1 - stato.quota) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
