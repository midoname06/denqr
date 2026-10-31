'use client';

import { useEffect, useState } from 'react';
import { Globe, X } from 'lucide-react';
import Link from 'next/link';
import { useLingua } from '@/i18n/Traduzioni';
import { usePercorso } from '@/i18n/usePercorso';
import { LINGUE, eLingua, paginaTradotta, percorsoInLingua, ricordaLingua, type Lingua } from '@/i18n/lingue';

/**
 * Se il browser parla un'altra lingua in cui la pagina esiste, lo propone
 * con un avviso discreto, scritto in quella lingua. Non reindirizza mai da
 * solo (Google e chi ha scelto una lingua restano dove sono). La scelta,
 * accetta o chiudi, viene ricordata.
 */

const TESTI: Record<Lingua, { frase: string; azione: string; chiudi: string }> = {
  it: { frase: 'Questa pagina è disponibile in italiano.', azione: 'Passa all’italiano', chiudi: 'Chiudi' },
  en: { frase: 'This page is available in English.', azione: 'Switch to English', chiudi: 'Close' },
  es: { frase: 'Esta página está disponible en español.', azione: 'Ver en español', chiudi: 'Cerrar' },
  fr: { frase: 'Cette page est disponible en français.', azione: 'Voir en français', chiudi: 'Fermer' },
  de: { frase: 'Diese Seite ist auf Deutsch verfügbar.', azione: 'Auf Deutsch ansehen', chiudi: 'Schließen' },
  pt: { frase: 'Esta página está disponível em português.', azione: 'Ver em português', chiudi: 'Fechar' },
};

const CHIAVE = 'denqr-avviso-lingua';

export function AvvisoLingua() {
  const lingua = useLingua();
  const percorso = usePercorso();
  const [proposta, setProposta] = useState<Lingua | null>(null);

  /* La lingua della pagina visitata: la usa il login quando ci si arriva dalla dashboard. */
  useEffect(() => ricordaLingua(lingua), [lingua]);

  useEffect(() => {
    try {
      if (localStorage.getItem(CHIAVE)) return;
    } catch {
      return;
    }
    const delBrowser = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map((l) => l.slice(0, 2).toLowerCase())
      .find((l) => eLingua(l));
    if (eLingua(delBrowser) && delBrowser !== lingua && LINGUE.includes(delBrowser) && paginaTradotta(percorso, delBrowser)) {
      setProposta(delBrowser);
    } else {
      setProposta(null);
    }
  }, [lingua, percorso]);

  if (!proposta) return null;
  const t = TESTI[proposta];
  const ricorda = () => {
    try {
      localStorage.setItem(CHIAVE, '1');
    } catch {
      /* navigazione privata: l'avviso tornerà, pazienza */
    }
  };

  return (
    <div
      role="region"
      aria-label={t.frase}
      lang={proposta}
      className="fixed inset-x-3 bottom-[calc(var(--spacing-barra-app)+env(safe-area-inset-bottom)+12px)] z-[87] mx-auto flex max-w-[440px] flex-wrap items-center gap-3 rounded-card border border-line bg-white p-3 pl-4 shadow-[0_18px_40px_-18px_rgba(14,15,12,0.45)] lg:right-5 lg:bottom-5 lg:left-auto lg:mx-0"
    >
      <Globe size={18} className="shrink-0 text-ink-muted" aria-hidden />
      <p className="min-w-[9rem] flex-1 text-label leading-snug text-ink">{t.frase}</p>
      <Link
        href={percorsoInLingua(percorso, proposta)}
        onClick={ricorda}
        className="shrink-0 rounded-pill bg-yellow-500 px-3 py-1.5 text-label font-semibold whitespace-nowrap text-ink-deep hover:bg-yellow-600"
      >
        {t.azione}
      </Link>
      <button
        type="button"
        onClick={() => {
          ricorda();
          setProposta(null);
        }}
        aria-label={t.chiudi}
        className="flex size-8 shrink-0 items-center justify-center rounded-pill text-ink-muted hover:bg-canvas"
      >
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
