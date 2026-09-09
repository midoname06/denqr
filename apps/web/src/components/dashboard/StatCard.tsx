'use client';

import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Sparkline } from '@/components/ui/Chart';
import { IconTile } from '@/components/ui/IconTile';
import { formatDelta } from '@/utils/format';
import { cn } from '@/utils/cn';

/** Card statistica della dashboard — stessa grammatica visiva della StatBand. */
export function StatCard({
  icon,
  color,
  label,
  value,
  delta,
  trend,
}: {
  icon: LucideIcon;
  color: string;
  label: string;
  value: string;
  delta?: number;
  trend?: number[];
}) {
  return (
    <Card padding="md">
      <div className="flex items-start justify-between gap-3">
        <IconTile icon={icon} color={color} size="lg" />
        {delta !== undefined && (
          <span
            className={cn(
              'text-[12px] font-bold',
              delta >= 0 ? 'text-green-500' : 'text-red-500',
            )}
          >
            {formatDelta(delta)}
          </span>
        )}
      </div>

      <p className="mt-4 text-[12.5px] text-ink-muted">{label}</p>
      <p className="mt-1 text-[26px] leading-tight font-extrabold text-ink">
        {value}
      </p>

      {trend && <Sparkline data={trend} color={color} className="mt-3" />}
    </Card>
  );
}
