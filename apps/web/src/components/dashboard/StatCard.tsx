'use client';

import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Sparkline } from '@/components/ui/Chart';
import { formatDelta } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Card statistica della dashboard e dell'admin.
 *
 * Niente più un colore per card: con il lime come unico accento le icone
 * stanno tutte su lime pallido con il verde scuro. Il rosso resta solo come
 * significato (`tone="negative"`, es. errori di sistema > 0). Prima il colore
 * arrivava anche come `var(--color-…)`, e `IconTile` ci attaccava `1F` per
 * la trasparenza: CSS non valido, tile senza sfondo.
 */
export function StatCard({
  icon: Icon,
  tone = 'default',
  label,
  value,
  delta,
  trend,
}: {
  icon: LucideIcon;
  tone?: 'default' | 'negative';
  label: string;
  value: string;
  delta?: number;
  trend?: number[];
}) {
  const tr = useT();
  return (
    <Card padding="md">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className={cn(
            'inline-flex size-12 shrink-0 items-center justify-center rounded-card',
            tone === 'negative' ? 'bg-red-100 text-red-500' : 'bg-yellow-100 text-yellow-600',
          )}
        >
          <Icon size={22} strokeWidth={1.9} />
        </span>
        {delta !== undefined && (
          <span
            className={cn(
              'text-label font-bold',
              delta >= 0 ? 'text-green-600' : 'text-red-500',
            )}
          >
            {formatDelta(delta)}
          </span>
        )}
      </div>

      <p className="mt-4 text-label text-ink-muted">{tr(label)}</p>
      <p className="mt-1 text-[26px] leading-tight font-extrabold text-ink">
        {tr(value)}
      </p>

      {trend && (
        <Sparkline
          data={trend}
          color={tone === 'negative' ? 'var(--color-red-500)' : 'var(--color-yellow-600)'}
          className="mt-3"
        />
      )}
    </Card>
  );
}
