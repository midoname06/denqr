'use client';

import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Larghezza opzionale (classe Tailwind). */
  width?: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => ReactNode;
}

/**
 * Table — tabella del DS: header maiuscolo 11px, righe 1px #EDEEF0,
 * hover riga su `--color-canvas`. Sotto `md` ogni riga diventa una card:
 * prima colonna come titolo, le altre come coppie etichetta/valore, le
 * colonne senza etichetta (azioni) in fondo a destra. Niente scorrimento
 * di lato su telefono.
 */
export function Table<T extends { id: string }>({
  columns,
  rows,
  empty,
  loading,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  empty?: ReactNode;
  loading?: boolean;
  className?: string;
}) {
  const tr = useT();
  if (loading) {
    return (
      <div className="divide-y divide-line" aria-busy>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <div className="size-10 animate-pulse rounded-input bg-canvas" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 animate-pulse rounded-pill bg-canvas" />
              <div className="h-3 w-1/5 animate-pulse rounded-pill bg-canvas" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (rows.length === 0 && empty) return <>{tr(empty)}</>;

  return (
    /* `relative`: senza, le etichette `sr-only` (position: absolute) delle
       intestazioni prendono come riferimento la pagina invece di questo
       contenitore, escono dallo scorrimento e allargano tutto il documento
       su mobile (Fatturazione arrivava a 717px su 375). */
    <>
    <ul className={cn('divide-y divide-line md:hidden', className)}>
      {rows.map((row) => (
        <li key={row.id} className="px-5 py-4">
          {columns.map((c, i) =>
            typeof c.header !== 'string' ? (
              <div key={c.key} className="mt-2 flex flex-wrap justify-end gap-2">{c.render(row)}</div>
            ) : i === 0 ? (
              <div key={c.key} className="min-w-0 text-body-lg font-semibold break-words text-ink">{c.render(row)}</div>
            ) : (
              <div key={c.key} className="mt-1.5 flex items-center justify-between gap-4 text-body">
                <span className="shrink-0 text-label text-ink-muted">{c.header}</span>
                <span className="min-w-0 text-right break-words text-ink">{c.render(row)}</span>
              </div>
            ),
          )}
        </li>
      ))}
    </ul>
    <div className={cn('relative hidden w-full overflow-x-auto md:block', className)}>
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(
                  'px-5 py-3 text-label font-bold tracking-[0.06em] text-ink-muted uppercase',
                  c.align === 'right' && 'text-right',
                  c.align === 'center' && 'text-center',
                  c.width,
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className="border-b border-line transition-colors last:border-0 hover:bg-canvas"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    'px-5 py-4 text-body text-ink',
                    c.align === 'right' && 'text-right',
                    c.align === 'center' && 'text-center',
                  )}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
