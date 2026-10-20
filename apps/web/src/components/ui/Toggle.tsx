'use client';

import { useId } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Toggle — switch dei mockup: pill grigia spenta, gialla accesa.
 * (Nel mockup "QR Code Dinamico" della pagina Facebook è blu: variante `indigo`.)
 */
export function Toggle({
  checked,
  onChange,
  label,
  description,
  tone = 'yellow',
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  tone?: 'yellow' | 'indigo';
  disabled?: boolean;
  className?: string;
}) {
  const tr = useT();
  const id = useId();
  const on = tone === 'yellow' ? 'bg-yellow-500' : 'bg-indigo-500';

  const control = (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label ? undefined : tr("Attiva/disattiva")}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-pill transition-colors duration-150',
        checked ? on : 'bg-line-strong',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <span
        className={cn(
          'inline-block size-5 rounded-pill bg-white shadow-card transition-transform duration-150',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
      />
    </button>
  );

  if (!label) return <div className={className}>{tr(control)}</div>;

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <div>
        <label htmlFor={id} className="text-body font-medium text-ink">
          {tr(label)}
        </label>
        {description && (
          <p className="mt-0.5 text-label text-ink-subtle">{tr(description)}</p>
        )}
      </div>
      {tr(control)}
    </div>
  );
}
