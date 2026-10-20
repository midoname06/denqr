'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface DropdownItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  tone?: 'default' | 'danger';
  divider?: boolean;
}

/**
 * Dropdown — menu contestuale (azioni tabella, menu utente, filtri).
 * Superficie bianca, raggio 12px, ombra `pop`, righe 36px.
 */
export function Dropdown({
  trigger,
  items,
  align = 'right',
  className,
}: {
  trigger: (props: { open: boolean }) => ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
}) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="block"
      >
        {trigger({ open })}
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'animate-fade-up absolute z-50 mt-2 min-w-52 rounded-card border border-line bg-surface p-1.5 shadow-pop',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, i) => (
            <div key={`${item.label}-${i}`}>
              {item.divider && <div className="my-1.5 h-px bg-line" />}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-input px-3 py-2 text-left text-body font-medium transition-colors',
                  item.tone === 'danger'
                    ? 'text-red-500 hover:bg-red-100'
                    : 'text-ink hover:bg-canvas',
                )}
              >
                {item.icon}
                {tr(item.label)}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
