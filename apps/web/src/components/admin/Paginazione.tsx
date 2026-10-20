'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatNumber } from '@/utils/format';

/** Barra di paginazione delle tabelle admin: "x–y di z" più avanti/indietro. */
export function Paginazione({
  page,
  perPage,
  totale,
  onChange,
}: {
  page: number;
  perPage: number;
  totale: number;
  onChange: (page: number) => void;
}) {
  const ultima = Math.max(1, Math.ceil(totale / perPage));
  const da = totale === 0 ? 0 : (page - 1) * perPage + 1;
  const a = Math.min(page * perPage, totale);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-5 py-3.5">
      <p className="text-label whitespace-nowrap text-ink-muted">
        {da}–{a} di <b className="text-ink">{formatNumber(totale)}</b>
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          uppercase={false}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          iconLeft={<ChevronLeft size={15} strokeWidth={2.5} />}
        >
          Indietro
        </Button>
        <span className="text-label whitespace-nowrap text-ink-muted">
          {page} / {ultima}
        </span>
        <Button
          variant="outline"
          size="sm"
          uppercase={false}
          disabled={page >= ultima}
          onClick={() => onChange(page + 1)}
          iconRight={<ChevronRight size={15} strokeWidth={2.5} />}
        >
          Avanti
        </Button>
      </div>
    </div>
  );
}
