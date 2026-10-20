'use client';

import type { ReactNode } from 'react';
import { useT } from '@/i18n/Traduzioni';

/** Intestazione comune alle pagine della dashboard. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  const tr = useT();
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-display-app text-ink">{tr(title)}</h1>
        {description && (
          <p className="mt-1 text-body text-ink-muted">{tr(description)}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{tr(actions)}</div>}
    </div>
  );
}
