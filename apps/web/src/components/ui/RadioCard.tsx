'use client';

import type { ReactNode } from 'react';
import { Check, Info, Lock } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
  locked?: boolean;
}

/**
 * RadioCards — scelta "Statico / Dinamico" (e simili) presente in quasi
 * tutti i builder: chip arrotondati, quello scelto con la spunta lime.
 */
export function RadioCards({
  name,
  options,
  value,
  onChange,
  variant = 'card',
  className,
}: {
  name: string;
  options: RadioCardOption[];
  value: string;
  onChange: (value: string) => void;
  /** Non più usato: i chip vanno a capo da soli. Resta per compatibilità. */
  columns?: 2 | 3;
  /** `inline` = pallino + etichetta senza riquadro (builder della home). */
  variant?: 'card' | 'inline';
  className?: string;
}) {
  const tr = useT();
  if (variant === 'inline') {
    return (
      <div role="radiogroup" className={cn('flex flex-wrap items-center gap-5', className)}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label key={o.value} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  'flex size-4 items-center justify-center rounded-pill border-2 transition-colors',
                  checked ? 'border-indigo-500' : 'border-line-strong',
                )}
                aria-hidden
              >
                {checked && <span className="size-1.5 rounded-pill bg-indigo-500" />}
              </span>
              <span className="text-body text-ink">{tr(o.label)}</span>
              {o.description && (
                <Tooltip content={o.description}>
                  <Info size={13} className="text-ink-subtle" aria-hidden />
                </Tooltip>
              )}
            </label>
          );
        })}
      </div>
    );
  }

  /* Chip arrotondati: quello scelto ha il fondo tinto e il cerchietto lime
     con la spunta. La descrizione dell'opzione scelta sta sotto il gruppo,
     così i chip restano corti e leggibili anche su mobile. */
  const scelta = options.find((o) => o.value === value);
  return (
    <div className={className}>
      <div role="radiogroup" className="flex flex-wrap gap-2.5">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                'inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-pill border px-5 text-body-lg text-ink transition-colors duration-150',
                'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-yellow-500/35',
                checked
                  ? 'border-line-strong bg-[#f2f3f0] pl-3.5 font-medium'
                  : 'border-line-strong bg-surface hover:border-ink-subtle',
                o.locked && 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                disabled={o.locked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {checked && (
                <span
                  className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-yellow-500 text-navy-900"
                  aria-hidden
                >
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
              {tr(o.label)}
              {o.locked && <Lock size={13} className="text-ink-subtle" aria-hidden />}
            </label>
          );
        })}
      </div>
      {scelta?.description && (
        <p className="mt-2.5 text-body leading-snug text-ink-muted">{tr(scelta.description)}</p>
      )}
    </div>
  );
}

/** Checkbox del DS — usata nei filtri e nei consensi dei form. */
export function Checkbox({
  checked,
  onChange,
  label,
  className,
  tone = 'indigo',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
  className?: string;
  /** Colore della spunta: `yellow` per i form di accesso, come nel mockup. */
  tone?: 'indigo' | 'yellow';
}) {
  const tr = useT();
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5', className)}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={cn(
          'mt-0.5 size-4 shrink-0 cursor-pointer rounded-[4px] border-line-strong',
          tone === 'yellow' ? 'accent-yellow-500' : 'accent-indigo-500',
        )}
      />
      <span className="text-body leading-snug text-ink">{tr(label)}</span>
    </label>
  );
}
