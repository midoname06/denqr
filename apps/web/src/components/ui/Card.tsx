'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Card — superficie bianca con bordo #EDEEF0 e raggio 12px.
 * `tone="dark"` è la banda navy usata per stat band e CTA finali.
 */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'light' | 'dark';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  radius?: 'card' | 'panel';
  /** Leggero sollevamento all'hover, come le card cliccabili dei mockup. */
  interactive?: boolean;
  children: ReactNode;
}

const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-5 md:p-6',
  lg: 'p-6 md:p-8',
} as const;

export function Card({
  tone = 'light',
  padding = 'md',
  radius = 'card',
  interactive,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        radius === 'card' ? 'rounded-card' : 'rounded-panel',
        PADDING[padding],
        tone === 'light'
          ? 'border border-line bg-surface shadow-card'
          : 'bg-navy-800 text-white',
        interactive &&
          'cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-raised',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Intestazione di card: titolo MAIUSCOLO bold + eventuale sottotitolo. */
export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const tr = useT();
  return (
    <div className={cn('mb-5 flex items-start justify-between gap-4', className)}>
      <div>
        <h3 className="text-body leading-tight font-bold tracking-[0.03em] text-ink uppercase">
          {tr(title)}
        </h3>
        {subtitle && (
          <p className="mt-1 text-body text-ink-muted">{tr(subtitle)}</p>
        )}
      </div>
      {tr(action)}
    </div>
  );
}
