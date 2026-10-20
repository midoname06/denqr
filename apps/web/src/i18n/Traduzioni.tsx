'use client';

import { createContext, useCallback, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { LINGUA_BASE, sostituisci, type Lingua } from './lingue';

/**
 * Traduzioni lato client. La chiave è il testo italiano stesso: `t('Prezzi')`
 * restituisce "Pricing" in inglese, e se una frase non è ancora tradotta
 * resta in italiano invece di rompersi. Variabili tra graffe:
 * `t('{n} scansioni', { n: 3 })`.
 */

type Dizionario = Record<string, string>;

const Contesto = createContext<{ lingua: Lingua; dizionario: Dizionario }>({ lingua: LINGUA_BASE, dizionario: {} });

export function ProviderTraduzioni({ lingua, dizionario, children }: { lingua: Lingua; dizionario: Dizionario; children: ReactNode }) {
  const valore = useMemo(() => ({ lingua, dizionario }), [lingua, dizionario]);
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}

export function useLingua(): Lingua {
  return useContext(Contesto).lingua;
}

export function useT() {
  const { dizionario } = useContext(Contesto);
  return useCallback(
    (testo: string, variabili?: Record<string, string | number>) => sostituisci(dizionario[testo] ?? testo, variabili),
    [dizionario],
  );
}
