import 'server-only';
import type { RiepilogoValutazione } from '@qrv/core';
import { API_URL } from '@/lib/api';

/**
 * Media e numero di voti di ogni strumento ("vota questo generatore"), letti
 * dall'API lato server e tenuti in cache 5 minuti. Se l'API non risponde la
 * pagina esce lo stesso, senza stelle.
 */
export async function valutazioniStrumenti(): Promise<Record<string, RiepilogoValutazione>> {
  try {
    const res = await fetch(`${API_URL}/api/v1/public/valutazioni`, { next: { revalidate: 300 } });
    if (!res.ok) return {};
    const dati = (await res.json()) as { valutazioni?: Record<string, RiepilogoValutazione> };
    return dati.valutazioni ?? {};
  } catch {
    return {};
  }
}
