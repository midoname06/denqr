'use client';

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** EmptyState — stato vuoto per liste, tabelle e cartelle della dashboard. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  const tr = useT();
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 py-14 text-center',
        className,
      )}
    >
      <span
        className="mb-4 flex size-14 items-center justify-center rounded-pill bg-canvas"
        aria-hidden
      >
        <Icon size={24} className="text-ink-subtle" strokeWidth={1.7} />
      </span>
      <h3 className="text-body-lg font-bold text-ink">{tr(title)}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-body leading-relaxed text-ink-muted">
          {tr(description)}
        </p>
      )}
      {action && <div className="mt-5">{tr(action)}</div>}
    </div>
  );
}

/** Skeleton — placeholder di caricamento coerente col DS. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-input bg-canvas', className)}
      aria-hidden
    />
  );
}
