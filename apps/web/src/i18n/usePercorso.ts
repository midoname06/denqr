'use client';

import { usePathname } from 'next/navigation';
import { dividiPercorso } from './lingue';

/** Indirizzo della pagina senza prefisso di lingua: su /en/prezzi è "/prezzi". */
export function usePercorso(): string {
  return dividiPercorso(usePathname() ?? '/').resto;
}
