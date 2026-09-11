'use client';

import { MapPickerGoogle } from './MapPickerGoogle';
import { MapPickerOsm, type Posizione } from './MapPickerOsm';

export type { Posizione } from './MapPickerOsm';

/**
 * Mappa del QR "Posizione": Google Maps quando c'è la chiave, altrimenti
 * OpenStreetMap. Stessa interfaccia, stesso pin, stessa ricerca: chi la
 * usa non deve sapere quale fornitore c'è sotto.
 */
const CHIAVE_GOOGLE = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? '';

export function MapPicker(props: {
  value: Posizione;
  onChange: (v: Posizione) => void;
  height?: number;
  className?: string;
}) {
  return CHIAVE_GOOGLE ? <MapPickerGoogle apiKey={CHIAVE_GOOGLE} {...props} /> : <MapPickerOsm {...props} />;
}
