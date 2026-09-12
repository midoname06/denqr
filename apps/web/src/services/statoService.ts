import { api } from '@/lib/api';

export interface StatoPiattaforma {
  manutenzione: { attiva: boolean; messaggio: string };
}

/** Stato pubblico della piattaforma (manutenzione). Nessuna sessione richiesta. */
export function getStato(): Promise<StatoPiattaforma> {
  return api('/api/v1/stato');
}
