'use client';

import Link from 'next/link';
import { Globe } from 'lucide-react';
import { useLingua } from '@/i18n/Traduzioni';
import { usePercorso } from '@/i18n/usePercorso';
import { LINGUE, LINGUA_BASE, NOMI_LINGUE, PAGINE_TRADOTTE, paginaTradotta, percorsoInLingua } from '@/i18n/lingue';
import { cn } from '@/utils/cn';

/** Si mostra solo quando almeno una pagina esiste in un'altra lingua. */
const ATTIVO = LINGUE.some((l) => l !== LINGUA_BASE && PAGINE_TRADOTTE[l].length > 0);

/**
 * Elenco delle lingue: porta alla stessa pagina nella lingua scelta, oppure
 * alla home di quella lingua se la pagina non è ancora tradotta.
 */
export function SelettoreLingua({ className, tono = 'scuro' }: { className?: string; tono?: 'scuro' | 'chiaro' }) {
  const lingua = useLingua();
  const percorso = usePercorso();
  if (!ATTIVO) return null;
  return (
    <nav aria-label="Lingua · Language" className={cn('flex flex-wrap items-center gap-x-3 gap-y-1.5 text-label', className)}>
      <Globe size={15} aria-hidden className={tono === 'scuro' ? 'text-white/60' : 'text-ink-muted'} />
      {LINGUE.map((l) => {
        const href = percorsoInLingua(paginaTradotta(percorso, l) ? percorso : '/', l);
        const attuale = l === lingua;
        return (
          <Link
            key={l}
            href={href}
            hrefLang={l}
            lang={l}
            aria-current={attuale ? 'true' : undefined}
            className={cn(
              'rounded-pill px-1 py-0.5 transition-colors',
              tono === 'scuro'
                ? attuale ? 'font-semibold text-white' : 'text-white/60 hover:text-white'
                : attuale ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            {NOMI_LINGUE[l]}
          </Link>
        );
      })}
    </nav>
  );
}
