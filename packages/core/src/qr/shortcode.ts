/**
 * Alfabeto senza caratteri ambigui (0/O, 1/l/I): i codici brevi finiscono
 * stampati e a volte trascritti a mano.
 */
const ALPHABET = '23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Usa la Web Crypto API (`crypto.getRandomValues`) invece di `node:crypto`:
 * disponibile sia in Node (≥19) sia nel browser, così questo modulo resta
 * bundleable client-side (serve alla preview del QR nel frontend) senza
 * introdurre una dipendenza Node-only in un pacchetto condiviso.
 */
export function generateShortCode(length = 7): string {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i]! % ALPHABET.length];
  }
  return out;
}

export const SHORT_CODE_PATTERN = /^[23456789a-kmnp-zA-HJ-NP-Z]{5,16}$/;

export function isValidShortCode(value: string): boolean {
  return SHORT_CODE_PATTERN.test(value);
}
