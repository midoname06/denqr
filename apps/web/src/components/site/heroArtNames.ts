/**
 * Elenco delle illustrazioni hero disponibili (vedi `HeroArt.tsx`).
 * Separato dal componente perché `hasHeroArt` viene chiamato anche da
 * Server Component (es. `QrTypePage`): un modulo `'use client'` può essere
 * solo renderizzato, non importato e invocato come funzione da codice server.
 */
export const HERO_ART_NAMES = [
  'home',
  'genera',
  'generatore',
  'personalizza',
  'contatti',
  'chi-siamo',
  'sito-web',
  'whatsapp',
  'youtube',
  'file',
  'pinterest',
  'sms',
  'musica',
  'posizione',
  'immagine',
  'app-store',
  'instagram',
  'piu-links',
  'facebook',
  'wifi',
  'email',
  'tiktok',
  'vcard',
] as const;

export type HeroArtName = (typeof HERO_ART_NAMES)[number];

const HERO_ART_SET = new Set<string>(HERO_ART_NAMES);

export function hasHeroArt(name: string): name is HeroArtName {
  return HERO_ART_SET.has(name);
}
