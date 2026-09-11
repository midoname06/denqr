'use client';

import type { ReactNode } from 'react';
import { Info, Lock } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { cn } from '@/utils/cn';

export interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
  locked?: boolean;
}

/**
 * RadioCard — coppia di riquadri selezionabili "Statico / Dinamico"
 * presente in quasi tutti i builder. Selezionato = bordo indigo + tinta.
 */
export function RadioCards({
  name,
  options,
  value,
  onChange,
  columns = 2,
  variant = 'card',
  className,
}: {
  name: string;
  options: RadioCardOption[];
  value: string;
  onChange: (value: string) => void;
  columns?: 2 | 3;
  /** `inline` = pallino + etichetta senza riquadro (builder della home). */
  variant?: 'card' | 'inline';
  className?: string;
}) {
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
              <span className="text-[13px] text-ink">{o.label}</span>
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

  return (
    <div
      role="radiogroup"
      className={cn(
        'grid gap-3',
        columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
        className,
      )}
    >
      {options.map((o) => {
        const checked = o.value === value;
        return (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-start gap-2.5 rounded-input border p-3.5 transition-colors duration-150',
              checked
                ? 'border-indigo-500 bg-indigo-100/50'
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
            <span
              className={cn(
                'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-pill border-2 transition-colors',
                checked ? 'border-indigo-500' : 'border-line-strong',
              )}
              aria-hidden
            >
              {checked && (
                <span className="size-2 rounded-pill bg-indigo-500" />
              )}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                {o.label}
                {o.locked && <Lock size={12} className="text-ink-subtle" />}
              </span>
              {o.description && (
                <span className="mt-0.5 block text-[12px] leading-snug text-ink-subtle">
                  {o.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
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
      <span className="text-[13px] leading-snug text-ink">{label}</span>
    </label>
  );
}
