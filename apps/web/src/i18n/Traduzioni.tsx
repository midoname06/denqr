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

const Contesto = createContext<{ lingua: Lingua; dizionario: Dizionario; presente: boolean; sito: boolean }>({ lingua: LINGUA_BASE, dizionario: {}, presente: false, sito: false });

/** `sito`: pagine pubbliche (lingua nel percorso); falso in dashboard, dove la lingua è quella dell'account. */
export function ProviderTraduzioni({ lingua, dizionario, sito = false, children }: { lingua: Lingua; dizionario: Dizionario; sito?: boolean; children: ReactNode }) {
  const valore = useMemo(() => ({ lingua, dizionario, presente: true, sito }), [lingua, dizionario, sito]);
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}

/** Vero dentro le pagine pubbliche (layout delle lingue), falso in dashboard e admin. */
export function useTraduzioniPresenti(): boolean {
  return useContext(Contesto).presente;
}

/** Vero nel sito pubblico: i link verso la dashboard portano con sé la lingua della pagina. */
export function useSitoPubblico(): boolean {
  return useContext(Contesto).sito;
}

export function useLingua(): Lingua {
  return useContext(Contesto).lingua;
}

/**
 * `t(testo)` traduce una stringa; qualunque altra cosa (un elemento React,
 * un numero, undefined) passa così com'è, così si può avvolgere senza paura
 * anche una prop che a volte è testo e a volte no.
 */
export function useT() {
  const { dizionario } = useContext(Contesto);
  return useCallback(
    <T,>(testo: T, variabili?: Record<string, string | number>): T extends string ? string : T =>
      (typeof testo === 'string' ? sostituisci(dizionario[testo] ?? testo, variabili) : testo) as T extends string ? string : T,
    [dizionario],
  );
}
