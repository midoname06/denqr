'use client';

import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

/**
 * Tabs — due varianti presenti nei mockup:
 *  - `pill`      : pill piena (nav "HOME", filtri dashboard)
 *  - `underline` : linea gialla sotto la voce attiva (tab analytics)
 */
export function Tabs({
  items,
  value,
  onChange,
  variant = 'pill',
  className,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'underline';
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        // `min-w-0 max-w-full`: senza, la riga si dimensiona sul contenuto
        // invece che sul contenitore, e `overflow-x-auto` non serve a niente
        // perché è la riga stessa a essere più larga della pagina. Con voci
        // corte non si vedeva; appena le etichette sono cresciute, /genera ha
        // iniziato a scorrere in orizzontale.
        'no-scrollbar flex min-w-0 max-w-full gap-2 overflow-x-auto',
        variant === 'underline' && 'gap-6 border-b border-line',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'text-label flex shrink-0 items-center gap-2 transition-colors duration-150',
              variant === 'pill'
                ? cn(
                    'rounded-pill px-4 py-2',
                    active
                      ? 'bg-navy-900 text-white'
                      : 'text-ink-muted hover:bg-canvas hover:text-ink',
                  )
                : cn(
                    '-mb-px border-b-2 px-1 pb-3',
                    active
                      ? 'border-yellow-500 text-ink'
                      : 'border-transparent text-ink-muted hover:text-ink',
                  ),
            )}
          >
            {item.icon}
            {item.label}
            {item.badge !== undefined && (
              <span
                className={cn(
                  'rounded-pill px-1.5 py-0.5 text-[11px]',
                  active && variant === 'pill'
                    ? 'bg-white/15 text-white'
                    : 'bg-canvas text-ink-muted',
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
