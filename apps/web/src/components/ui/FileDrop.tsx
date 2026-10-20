'use client';

import { useRef, useState } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * FileDrop — area di caricamento dei mockup (pagine PDF, Immagine, Logo):
 * bordo tratteggiato, cerchio icona, testo "Trascina qui…" + bottone.
 *
 * FASE 1: nessun upload reale. Espone solo il nome del file selezionato.
 */
export function FileDrop({
  title = 'Trascina qui il tuo file',
  hint,
  accept,
  buttonLabel = 'Scegli file',
  compact,
  value,
  onChange,
  onFile,
  className,
}: {
  title?: string;
  hint?: string;
  accept?: string;
  buttonLabel?: string;
  compact?: boolean;
  value?: string | null;
  onChange?: (fileName: string | null) => void;
  /** Il file vero e proprio, per chi deve leggerlo (es. il logo del QR). */
  onFile?: (file: File | null) => void;
  className?: string;
}) {
  const tr = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (file?: File) => {
    onChange?.(file?.name ?? null);
    onFile?.(file ?? null);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files?.[0]);
      }}
      className={cn(
        'flex flex-col items-center justify-center rounded-input border border-dashed text-center transition-colors',
        compact ? 'gap-2 px-4 py-5' : 'gap-3 px-6 py-10',
        dragging
          ? 'border-indigo-500 bg-indigo-100/40'
          : 'border-line-strong bg-canvas/60',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => pick(e.target.files?.[0])}
      />

      {value ? (
        <div className="flex items-center gap-2 text-body font-medium text-ink">
          <span className="max-w-56 truncate">{tr(value)}</span>
          <button
            type="button"
            aria-label={tr("Rimuovi file")}
            onClick={() => pick(undefined)}
            className="rounded-pill p-1 text-ink-muted hover:bg-line hover:text-ink"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <>
          <span
            className={cn(
              'flex items-center justify-center rounded-pill bg-surface shadow-card',
              compact ? 'size-9' : 'size-14',
            )}
            aria-hidden
          >
            <UploadCloud
              size={compact ? 18 : 24}
              className="text-ink-muted"
              strokeWidth={1.8}
            />
          </span>
          <p
            className={cn(
              'font-semibold text-ink',
              compact ? 'text-body' : 'text-body-lg',
            )}
          >
            {tr(title)}
          </p>
          {!compact && <p className="text-label text-ink-subtle">{tr("oppure")}</p>}
          <Button
            size="sm"
            variant="primary"
            onClick={() => inputRef.current?.click()}
          >
            {tr(buttonLabel)}
          </Button>
          {hint && <p className="text-label text-ink-subtle">{tr(hint)}</p>}
        </>
      )}
    </div>
  );
}
