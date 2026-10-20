'use client';

import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

export interface AccordionItem {
  question: string;
  answer: ReactNode;
}

/**
 * Domande frequenti: un elenco a una colonna, righe separate da una linea
 * sottile invece di schede bordate. La domanda è il testo principale (18px),
 * a destra un tondo col "+" che diventa lime e ruota in "×" quando è aperta;
 * la riga aperta si posa su un fondo sabbia. La risposta si apre con
 * un'animazione d'altezza in CSS (righe della griglia 0fr → 1fr), senza
 * misure in JavaScript; a movimento ridotto si apre e basta.
 */
export function Accordion({
  items,
  defaultOpen = null,
  className,
}: {
  items: AccordionItem[];
  /** Indice della domanda aperta all'inizio (es. 0 nella pagina Risorse). */
  defaultOpen?: number | null;
  /** @deprecated L'elenco è sempre a una colonna; resta per compatibilità. */
  columns?: 1 | 2;
  className?: string;
}) {
  const tr = useT();
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();

  /* Senza `className` l'elenco si centra a 768px; chi lo passa decide la larghezza. */
  return (
    <ul className={cn('w-full', className ?? 'mx-auto max-w-3xl')}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const idDomanda = `${base}-d${i}`;
        const idRisposta = `${base}-r${i}`;
        return (
          <li
            key={item.question}
            className={cn(
              'relative rounded-[24px] transition-colors duration-300',
              /* Linea tra le righe, nascosta attorno a quella aperta. */
              'after:absolute after:inset-x-5 after:bottom-0 after:h-px after:bg-line last:after:hidden',
              isOpen ? 'bg-canvas-soft after:opacity-0' : 'hover:bg-canvas-soft/60',
              open === i + 1 && 'after:opacity-0',
            )}
          >
            <h3>
              <button
                type="button"
                id={idDomanda}
                aria-expanded={isOpen}
                aria-controls={idRisposta}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-5 rounded-[24px] px-5 py-5 text-left md:px-6 md:py-6"
              >
                <span className="text-[17px] leading-snug font-semibold text-ink md:text-[19px]">{tr(item.question)}</span>
                <span
                  aria-hidden
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-pill transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isOpen ? 'rotate-45 bg-yellow-500 text-ink' : 'bg-canvas-soft text-ink group-hover:bg-surface',
                  )}
                >
                  <Plus size={18} strokeWidth={2.5} />
                </span>
              </button>
            </h3>
            <div
              id={idRisposta}
              role="region"
              aria-labelledby={idDomanda}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-[60ch] px-5 pb-6 text-body-lg leading-relaxed text-ink-muted md:px-6 md:pr-20">{tr(item.answer)}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
