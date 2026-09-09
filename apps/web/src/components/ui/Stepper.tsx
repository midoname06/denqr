'use client';

import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface Step {
  label: string;
  description?: string;
}

/**
 * Stepper — barra "1 Scegli · 2 Crea · 3 Personalizza" presente in cima
 * ai builder. Step completato = cerchio navy con check, step attivo =
 * cerchio indigo, step futuro = cerchio con bordo grigio.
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
  return (
    <ol
      className={cn(
        'no-scrollbar flex items-center gap-3 overflow-x-auto md:gap-0',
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
                'flex items-center gap-3 text-left',
                clickable ? 'cursor-pointer' : 'cursor-default',
              )}
            >
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-pill text-[12px] font-bold transition-colors',
                  done && 'bg-navy-900 text-white',
                  active && 'bg-indigo-500 text-white',
                  !done &&
                    !active &&
                    'border border-line-strong bg-surface text-ink-subtle',
                )}
              >
                {done ? <Check size={14} strokeWidth={3} /> : i + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'block text-[13px] font-semibold whitespace-nowrap',
                    done || active ? 'text-ink' : 'text-ink-subtle',
                  )}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="hidden text-[12px] text-ink-subtle lg:block">
                    {step.description}
                  </span>
                )}
              </span>
            </button>

            {i < steps.length - 1 && (
              <span
                className={cn(
                  'mx-3 hidden h-px flex-1 md:block',
                  done ? 'bg-navy-900/25' : 'bg-line',
                )}
                aria-hidden
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
