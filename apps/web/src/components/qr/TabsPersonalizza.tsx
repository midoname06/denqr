'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Barra dei tab dell'editor del codice QR: tab piatti con l'icona a tratto in
 * un tondino (lime quando è attivo) e una linea scura che scorre sotto il tab
 * scelto. Frecce, Home e Fine spostano la selezione.
 */

export interface VoceTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface Props {
  voci: VoceTab[];
  attivo: string;
  onScegli: (id: string) => void;
}

export function TabsPersonalizza({ voci, attivo, onScegli }: Props) {
  const tr = useT();
  const barra = useRef<HTMLElement | null>(null);
  const [indicatore, setIndicatore] = useState<{ left: number; width: number } | null>(null);

  /* La linea si sposta sotto il tab attivo, misurandone la posizione. */
  useLayoutEffect(() => {
    const el = barra.current?.querySelector<HTMLElement>('[aria-selected=true]');
    if (el) setIndicatore({ left: el.offsetLeft, width: el.offsetWidth });
    /* Su telefono la barra scorre: il tab scelto si porta al centro. */
    const barraEl = barra.current;
    if (el && barraEl && barraEl.scrollWidth > barraEl.clientWidth) {
      barraEl.scrollTo({ left: el.offsetLeft - (barraEl.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [attivo, voci.length]);

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const i = voci.findIndex((v) => v.id === attivo);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? voci.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + voci.length) % voci.length;
    onScegli(voci[n]!.id);
    e.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[n]?.focus();
  };

  return (
    <ScorriOrizzontale
      innerRef={barra}
      role="tablist"
      aria-label={tr("Sezioni di personalizzazione")}
      onKeyDown={onKey}
      className="no-scrollbar relative flex items-center gap-1 overflow-x-auto border-b border-line"
    >
      {voci.map((v) => {
        const on = v.id === attivo;
        const Icona = v.icon;
        return (
          <button
            key={v.id}
            role="tab"
            type="button"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onScegli(v.id)}
            className={cn(
              'group flex shrink-0 items-center gap-2.5 px-3.5 pt-2.5 pb-3.5 text-body font-semibold whitespace-nowrap transition-colors duration-150',
              on ? 'text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            <span
              className={cn(
                'flex size-8 items-center justify-center rounded-[10px] transition-colors duration-200',
                on ? 'bg-yellow-500 text-ink-deep' : 'bg-canvas text-ink-muted group-hover:bg-canvas-soft',
              )}
            >
              <Icona size={17} strokeWidth={2} aria-hidden />
            </span>
            {tr(v.label)}
          </button>
        );
      })}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 h-[3px] rounded-t-pill bg-ink transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={indicatore ? { left: indicatore.left + 14, width: Math.max(0, indicatore.width - 28) } : { opacity: 0 }}
      />
    </ScorriOrizzontale>
  );
}
