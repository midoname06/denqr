'use client';

import { useEffect } from 'react';
import { segnaPassaggioAuth } from '@/hooks/useQrBuilder';

/**
 * Annota che la scheda è passata da login o registrazione: tornando al
 * builder, e solo in quel caso, l'utente ritrova la bozza del QR (vedi
 * `useQrBuilder`). Non disegna nulla.
 */
export function SegnaPassaggioAuth() {
  useEffect(() => {
    segnaPassaggioAuth();
  }, []);
  return null;
}
