'use client';

import { Check } from 'lucide-react';
import { ScorriOrizzontale } from '@/components/ui/ScorriOrizzontale';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface Step {
  label: string;
  description?: string;
}

/**
 * Stepper — barra "01 Dati · 02 Personalizza · 03 Scarica" in cima ai builder.
 * Passo fatto = cerchio oro con check, passo attivo = cerchio oro con il
 * numero, passo futuro = cerchio con bordo navy. La linea fra i passi si
 * colora d'oro man mano che si avanza.
 */
export function Stepper({
  steps,
  current,
  onStepClick,
  className,
}: {
  steps: Step[];
  /** Indice 0-based dello step attivo. */
  current: number;
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  const tr = useT();
  return (
    <ScorriOrizzontale
      as="ol"
      className={cn(
        'no-scrollbar flex items-center gap-4 overflow-x-auto md:gap-0',
        className,
      )}
    >
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const clickable = Boolean(onStepClick) && i <= current;

        return (
          <li
            key={step.label}
            className="flex shrink-0 items-center md:flex-1 md:shrink"
            aria-current={active ? 'step' : undefined}
          >
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onStepClick?.(i)}
              className={cn(
                'flex items-center gap-3.5 text-left',
                clickable ? 'cursor-pointer' : 'cursor-default',
              )}
            >
              <span
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-pill text-body font-extrabold tabular-nums transition-all duration-200',
                  (done || active) && 'bg-yellow-500 text-navy-900',
                  active && 'ring-4 ring-yellow-500/25',
                  !done && !active && 'border-2 border-navy-900/60 bg-surface text-navy-900',
                )}
              >
                {done ? <Check size={18} strokeWidth={3} /> : String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'block text-body font-bold whitespace-nowrap',
                    done || active ? 'text-ink' : 'text-ink-muted',
                  )}
                >
                  {tr(step.label)}
                </span>
                {step.description && (
                  <span className="hidden text-label text-ink-muted lg:block">
                    {tr(step.description)}
                  </span>
                )}
              </span>
            </button>

            {i < steps.length - 1 && (
              <span
                className={cn(
                  'mx-5 hidden h-0.5 flex-1 rounded-pill transition-colors duration-300 md:block',
                  done ? 'bg-yellow-500' : 'bg-line-strong',
                )}
                aria-hidden
              />
            )}
          </li>
        );
      })}
    </ScorriOrizzontale>
  );
}
