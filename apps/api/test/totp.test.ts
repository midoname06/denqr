import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  cifraSegreto,
  decifraSegreto,
  generaCodiciRecupero,
  generaSegretoTotp,
  hashCodiceRecupero,
  otpauthUrl,
  verificaTotp,
} from '../src/lib/totp.js';

/* Vettori RFC 6238, appendice B: chiave "12345678901234567890" (SHA-1, 6 cifre),
   ridotti alle ultime 6 cifre dei codici a 8 riportati nell'RFC. */
const SEGRETO_RFC = base32Encode(Buffer.from('12345678901234567890', 'ascii'));
const VETTORI: [number, string][] = [
  [59, '287082'],
  [1111111109, '081804'],
  [1111111111, '050471'],
  [1234567890, '005924'],
  [2000000000, '279037'],
];

describe('TOTP (RFC 6238)', () => {
  it('base32: andata e ritorno', () => {
    const b = Buffer.from('12345678901234567890', 'ascii');
    expect(SEGRETO_RFC).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(base32Decode(SEGRETO_RFC).equals(b)).toBe(true);
    expect(base32Decode('gezd gnbv gy3t qojq gezd gnbv gy3t qojq').equals(b)).toBe(true);
  });

  it.each(VETTORI)('al tempo %i accetta il codice %s', (t, codice) => {
    expect(verificaTotp(SEGRETO_RFC, codice, t * 1000)).toBe(true);
  });

  it('accetta il passo precedente e il successivo, non oltre', () => {
    const t = 1111111111 * 1000;
    expect(verificaTotp(SEGRETO_RFC, '050471', t + 30_000)).toBe(true); // passo -1
    expect(verificaTotp(SEGRETO_RFC, '050471', t - 30_000)).toBe(true); // passo +1
    expect(verificaTotp(SEGRETO_RFC, '050471', t + 61_000)).toBe(false);
  });

  it('rifiuta formati storti senza lanciare', () => {
    expect(verificaTotp(SEGRETO_RFC, '12345', 59_000)).toBe(false);
    expect(verificaTotp(SEGRETO_RFC, 'abcdef', 59_000)).toBe(false);
    expect(verificaTotp(SEGRETO_RFC, '287 082', 59_000)).toBe(true); // spazi ammessi
  });

  it('il segreto generato è base32 da 20 byte e l’URL otpauth è ben formato', () => {
    const s = generaSegretoTotp();
    expect(s).toMatch(/^[A-Z2-7]{32}$/);
    const url = new URL(otpauthUrl(s, 'mario@esempio.it'));
    expect(url.protocol).toBe('otpauth:');
    expect(url.searchParams.get('secret')).toBe(s);
    expect(url.searchParams.get('issuer')).toBe('DenQr');
  });

  it('cifratura: il blob non contiene il segreto e si decifra', () => {
    const s = generaSegretoTotp();
    const blob = cifraSegreto(s);
    expect(blob).not.toContain(s);
    expect(decifraSegreto(blob)).toBe(s);
    expect(cifraSegreto(s)).not.toBe(blob); // IV casuale
    expect(() => decifraSegreto(blob.slice(0, -4) + 'AAAA')).toThrow();
  });

  it('codici di recupero: 10, formato xxxx-xxxx, hash insensibile a maiuscole e trattino', () => {
    const codici = generaCodiciRecupero();
    expect(codici).toHaveLength(10);
    for (const c of codici) expect(c).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}$/);
    expect(new Set(codici).size).toBe(10);
    expect(hashCodiceRecupero('K7M2-P9QX')).toBe(hashCodiceRecupero('k7m2p9qx'));
    expect(hashCodiceRecupero('k7m2-p9qx')).not.toBe(hashCodiceRecupero('k7m2-p9qy'));
  });
});
