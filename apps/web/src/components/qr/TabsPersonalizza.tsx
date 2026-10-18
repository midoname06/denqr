'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Barra dei tab dell'editor del codice QR, in quattro versioni da confrontare.
 * Tutte usano le stesse sei voci e le stesse icone a tratto (una libreria, un
 * solo spessore): cambia solo come si presentano.
 *
 *  - `a` Pillole: sbarra sabbia, tab attivo pillola scura con icona lime.
 *  - `b` Sottolineatura: tab piatti, icona in un tondino, barra lime che scorre.
 *  - `c` Tessere: sei riquadri uguali, quello attivo verde scuro con icona lime.
 *  - `d` Laterale: elenco verticale con il valore scelto sotto ogni voce.
 */

export type VarianteTab = 'a' | 'b' | 'c' | 'd';

export interface VoceTab {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Riepilogo della scelta fatta (solo variante `d`). */
  riepilogo?: ReactNode;
}

interface Props {
  variante: VarianteTab;
  voci: VoceTab[];
  attivo: string;
  onScegli: (id: string) => void;
}

const ICONA = { size: 18, strokeWidth: 2 } as const;

/** Frecce della tastiera: sposta la selezione e porta il tab in vista. */
function useFrecce(voci: VoceTab[], attivo: string, onScegli: (id: string) => void, verticale = false) {
  return (e: KeyboardEvent<HTMLDivElement>) => {
    const avanti = verticale ? 'ArrowDown' : 'ArrowRight';
    const indietro = verticale ? 'ArrowUp' : 'ArrowLeft';
    if (e.key !== avanti && e.key !== indietro && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const i = voci.findIndex((v) => v.id === attivo);
    const n =
      e.key === 'Home' ? 0 : e.key === 'End' ? voci.length - 1 : (i + (e.key === avanti ? 1 : -1) + voci.length) % voci.length;
    onScegli(voci[n]!.id);
    (e.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[n])?.focus();
  };
}

export function TabsPersonalizza({ variante, voci, attivo, onScegli }: Props) {
  const onKey = useFrecce(voci, attivo, onScegli, variante === 'd');
  const props = { voci, attivo, onScegli, onKey };
  if (variante === 'b') return <Sottolineatura {...props} />;
  if (variante === 'c') return <Tessere {...props} />;
  if (variante === 'd') return <Laterale {...props} />;
  return <Pillole {...props} />;
}

type Interni = Omit<Props, 'variante'> & { onKey: (e: KeyboardEvent<HTMLDivElement>) => void };

/* ---------------------------------------------------------------- A -- */

function Pillole({ voci, attivo, onScegli, onKey }: Interni) {
  return (
    <div
      role="tablist"
      aria-label="Sezioni di personalizzazione"
      onKeyDown={onKey}
      className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-pill bg-canvas p-1.5"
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
              'flex h-11 shrink-0 items-center gap-2 rounded-pill px-4 text-body font-semibold whitespace-nowrap',
              'transition-[background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
              on
                ? 'bg-ink text-white shadow-[0_6px_14px_-6px_rgba(14,15,12,0.55)]'
                : 'text-ink-muted hover:bg-surface/80 hover:text-ink',
            )}
          >
            <Icona {...ICONA} className={cn('transition-colors', on ? 'text-yellow-500' : 'text-ink-subtle')} aria-hidden />
            {v.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- B -- */

function Sottolineatura({ voci, attivo, onScegli, onKey }: Interni) {
  const barra = useRef<HTMLDivElement>(null);
  const [indicatore, setIndicatore] = useState<{ left: number; width: number } | null>(null);

  /* La barra lime si sposta sotto il tab attivo, misurandone la posizione. */
  useLayoutEffect(() => {
    const el = barra.current?.querySelector<HTMLElement>('[aria-selected=true]');
    if (el) setIndicatore({ left: el.offsetLeft, width: el.offsetWidth });
  }, [attivo, voci.length]);

  return (
    <div
      ref={barra}
      role="tablist"
      aria-label="Sezioni di personalizzazione"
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
              <Icona {...ICONA} size={17} aria-hidden />
            </span>
            {v.label}
          </button>
        );
      })}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 h-[3px] rounded-t-pill bg-ink transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={indicatore ? { left: indicatore.left + 14, width: Math.max(0, indicatore.width - 28) } : { opacity: 0 }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- C -- */

function Tessere({ voci, attivo, onScegli, onKey }: Interni) {
  return (
    <div
      role="tablist"
      aria-label="Sezioni di personalizzazione"
      onKeyDown={onKey}
      className="grid grid-cols-3 gap-2.5 sm:grid-cols-6"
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
              'flex flex-col items-center gap-2.5 rounded-[20px] px-2 pt-4 pb-3.5 text-label font-semibold',
              'transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
              on
                ? '-translate-y-0.5 bg-ink-deep text-white shadow-[0_14px_24px_-14px_rgba(22,51,0,0.7)]'
                : 'bg-surface text-ink ring-1 ring-line hover:-translate-y-0.5 hover:ring-ink/40',
            )}
          >
            <span
              className={cn(
                'flex size-11 items-center justify-center rounded-[14px] transition-colors duration-200',
                on ? 'bg-yellow-500 text-ink-deep' : 'bg-canvas text-ink',
              )}
            >
              <Icona {...ICONA} size={22} aria-hidden />
            </span>
            {v.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- D -- */

function Laterale({ voci, attivo, onScegli, onKey }: Interni) {
  return (
    <div
      role="tablist"
      aria-label="Sezioni di personalizzazione"
      aria-orientation="vertical"
      onKeyDown={onKey}
      /* Sotto `lg` diventa una riga che scorre: l'elenco verticale non ci sta. */
      className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible"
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
              'flex shrink-0 items-center gap-3 rounded-[18px] px-3 py-2.5 text-left transition-[background-color,color,box-shadow] duration-200 lg:w-full',
              on
                ? 'bg-ink-deep text-white shadow-[0_12px_22px_-14px_rgba(22,51,0,0.7)]'
                : 'text-ink hover:bg-canvas',
            )}
          >
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-[12px] transition-colors duration-200',
                on ? 'bg-yellow-500 text-ink-deep' : 'bg-canvas text-ink',
              )}
            >
              <Icona {...ICONA} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-body font-semibold">{v.label}</span>
              {v.riepilogo && (
                <span className={cn('mt-0.5 hidden items-center gap-1.5 truncate text-label lg:flex', on ? 'text-white/70' : 'text-ink-muted')}>
                  {v.riepilogo}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
