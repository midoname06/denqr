'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Tooltip — bolla navy, testo bianco 12px. Si apre su hover e su focus
 * da tastiera (accessibilità) senza alterare l'aspetto del DS.
 */
export function Tooltip({
  content,
  side = 'top',
  children,
  className,
}: {
  content: ReactNode;
  side?: 'top' | 'bottom';
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={cn(
            'absolute left-1/2 z-50 w-max max-w-56 -translate-x-1/2 rounded-input bg-navy-900 px-2.5 py-1.5 text-center text-[12px] leading-snug font-medium text-white shadow-pop',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
