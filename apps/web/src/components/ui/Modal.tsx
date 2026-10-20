'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/**
 * Modal — card bianca del DS su overlay navy trasparente.
 * Gestisce ESC, click fuori, focus trap minimo e blocco dello scroll.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  bare = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /**
   * Pannello nudo: niente intestazione, imbottitura o piè di pagina, i figli
   * riempiono il riquadro da bordo a bordo. Serve ai dialoghi illustrati, dove
   * l'immagine deve toccare i lati. `title` resta obbligatorio: non si vede,
   * ma è il nome accessibile del dialogo.
   */
  bare?: boolean;
  children: ReactNode;
}) {
  const tr = useT();
  const panelRef = useRef<HTMLDivElement>(null);

  /* `onClose` è quasi sempre una arrow inline, quindi cambia a ogni render
     del genitore: se fosse una dipendenza dell'effetto, questo ripartirebbe
     a ogni tasto digitato in un campo del dialogo e rimetterebbe il focus
     sul primo elemento (la X), "bloccando" la scrittura. Lo si legge da un
     ref, e l'effetto dipende solo da `open`. */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Prima il campo da compilare, se c'è; altrimenti il primo bottone.
    const panel = panelRef.current;
    const campo =
      panel?.querySelector<HTMLElement>('[data-autofocus]') ??
      panel?.querySelector<HTMLElement>('input:not([type=hidden]):not([type=file]), textarea, select');
    (campo ?? panel?.querySelector<HTMLElement>('button, a'))?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center bg-navy-900/50 p-0 sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? tr(title) : undefined}
        className={cn(
          // `overflow-y-auto` ritaglia anche in orizzontale (con un asse
          // diverso da `visible` l'altro diventa `auto`): gli angoli tondi
          // tagliano l'illustrazione del pannello nudo senza bisogno di
          // `overflow-hidden`, che invece impedirebbe di scorrere un
          // contenuto più alto dello schermo — su mobile la colonna testo
          // finiva fuori dal riquadro e non si poteva raggiungere.
          'animate-fade-up relative max-h-[92vh] w-full overflow-y-auto rounded-t-panel bg-surface shadow-pop sm:rounded-panel',
          size === 'sm' && 'sm:max-w-md',
          size === 'md' && 'sm:max-w-xl',
          size === 'lg' && 'sm:max-w-3xl',
        )}
      >
        {bare ? (
          <>
            {/* Sopra l'illustrazione: il tondo chiaro tiene la X leggibile
                sia sul bianco della colonna testo sia sul fondo scuro. */}
            <button
              type="button"
              onClick={onClose}
              aria-label={tr("Chiudi")}
              className="absolute top-3 right-3 z-10 rounded-full bg-white/85 p-1.5 text-ink-muted shadow-card backdrop-blur-sm transition-colors hover:bg-white hover:text-ink"
            >
              <X size={18} />
            </button>
            {children}
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div>
                <h2 className="text-[17px] font-bold text-ink">{tr(title)}</h2>
                {description && (
                  <p className="mt-1 text-body text-ink-muted">{tr(description)}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={tr("Chiudi")}
                className="rounded-input p-1.5 text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5">{children}</div>

            {footer && (
              <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">
                {tr(footer)}
              </div>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
