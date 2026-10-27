'use client';

import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Badge — pill piccola usata nei mockup per:
 *  - tag categoria sulle card tipo QR ("Più usati", "Networking")
 *  - stato QR in dashboard (Attivo / In pausa)
 *  - label hero ("NUOVO", "QR SITO WEB")
 */
export type BadgeTone =
  | 'neutral'
  | 'yellow'
  | 'amber'
  | 'red'
  | 'green'
  | 'indigo'
  | 'dark';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-canvas text-ink-muted border-line',
  yellow: 'bg-yellow-100 text-yellow-600 border-yellow-100',
  /* Giallo vero (ambra): `yellow` nel tema è il lime del marchio. Per "scaduto", avvisi. */
  amber: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  red: 'bg-red-100 text-red-500 border-red-100',
  green: 'bg-green-100 text-[#15803d] border-green-100',
  indigo: 'bg-indigo-100 text-indigo-500 border-indigo-100',
  dark: 'bg-navy-900 text-white border-navy-900',
};

export function Badge({
  tone = 'neutral',
  uppercase,
  children,
  className,
}: {
  tone?: BadgeTone;
  uppercase?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-pill border px-2.5 py-1 text-label font-semibold',
        uppercase && 'tracking-[0.06em] uppercase',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
