'use client';

import { useEffect, useState } from 'react';
import Link from '@/components/i18n/Link';
import { useSearchParams } from 'next/navigation';
import { conRitorno, paginaDiRitorno, percorsoSicuro } from '@/lib/ritorno';
import { ArrowRight } from 'lucide-react';
import { useT } from '@/i18n/Traduzioni';

/**
 * Link in alto a destra della pagina di login, invita a registrarsi.
 *
 * Vive solo in `(auth)/layout.tsx`, che ora avvolge solo login e le pagine
 * di recupero password: "Crea il tuo account" è uscita dal gruppo `(auth)`
 * ed è una pagina pubblica a sé (navbar + footer del sito), quindi qui non
 * serve più distinguere in quale delle due pagine ci si trova.
 */
export function AuthTopLink() {
  const tr = useT();
  const nextParam = percorsoSicuro(useSearchParams().get('next'));
  const [next, setNext] = useState<string | null>(nextParam);
  useEffect(() => {
    if (!nextParam) setNext(paginaDiRitorno());
  }, [nextParam]);

  return (
    <div className="flex items-center gap-4">
      <span className="hidden text-body text-ink-muted sm:inline">{tr("Non hai un account?")}</span>
      <Link
        href={conRitorno('/registrati', next)}
        className="inline-flex h-10 items-center gap-2 rounded-pill border border-yellow-500 px-5 text-body font-bold text-yellow-600 transition-colors hover:bg-yellow-500 hover:text-navy-900"
      >
        {tr("Registrati")}
        <ArrowRight size={15} strokeWidth={2.5} aria-hidden />
      </Link>
    </div>
  );
}
