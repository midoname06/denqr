'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface AccordionItem {
  question: string;
  answer: ReactNode;
}

/**
 * Accordion — blocco "Domande frequenti" dei mockup: righe bianche con
 * bordo, chevron a destra che ruota all'apertura.
 */
export function Accordion({
  items,
  columns = 2,
  className,
}: {
  items: AccordionItem[];
  columns?: 1 | 2;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div
      className={cn(
        'grid gap-3',
        columns === 2 && 'md:grid-cols-2',
        className,
      )}
    >
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.question}
            className="h-fit rounded-input border border-line bg-surface"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
            >
              <span className="text-[13px] font-medium text-ink">
                {item.question}
              </span>
              <ChevronDown
                size={16}
                className={cn(
                  'shrink-0 text-ink-muted transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
                aria-hidden
              />
            </button>
            {isOpen && (
              <div className="animate-fade-up border-t border-line px-4 py-3.5 text-[13px] leading-relaxed text-ink-muted">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
