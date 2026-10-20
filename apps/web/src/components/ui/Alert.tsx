'use client';

import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Alert — riquadro informativo dei mockup:
 *  - `info`    : "Suggerimento: aggiungi un messaggio precompilato…" (blu)
 *  - `secure`  : "I tuoi dati sono al sicuro" (giallo tenue)
 *  - `success` / `error` : stati dei form
 */
export type AlertTone = 'info' | 'secure' | 'success' | 'error';

const TONES = {
  info: {
    box: 'bg-indigo-100/60 border-indigo-100',
    icon: 'text-indigo-500',
    Glyph: Info,
  },
  secure: {
    box: 'bg-yellow-100 border-yellow-100',
    icon: 'text-yellow-600',
    Glyph: ShieldCheck,
  },
  success: {
    box: 'bg-green-100 border-green-100',
    icon: 'text-green-500',
    Glyph: CheckCircle2,
  },
  error: {
    box: 'bg-red-100 border-red-100',
    icon: 'text-red-500',
    Glyph: AlertCircle,
  },
} as const satisfies Record<AlertTone, unknown>;

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const tr = useT();
  const { box, icon, Glyph } = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={cn('flex gap-3 rounded-input border p-3.5', box, className)}
    >
      <Glyph size={17} className={cn('mt-px shrink-0', icon)} aria-hidden />
      <div className="min-w-0 text-label leading-relaxed">
        {title && <p className="font-semibold text-ink">{tr(title)}</p>}
        {children && <p className="text-ink-muted">{children}</p>}
      </div>
    </div>
  );
}
