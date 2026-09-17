import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';

/**
 * TOTP (RFC 6238) fatto in casa: HMAC-SHA1, 6 cifre, finestra di 30 secondi,
 * tolleranza di ±1 finestra. Compatibile con Google Authenticator, 1Password,
 * Authy. Nessuna dipendenza: sono 40 righe e conviene poterle leggere.
 */

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(str: string): Buffer {
  const pulita = str.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of pulita) {
    value = (value << 5) | BASE32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generaSegretoTotp(): string {
  return base32Encode(randomBytes(20));
}

function codiceTotp(secret: string, contatore: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(contatore));
  const h = createHmac('sha1', base32Decode(secret)).update(msg).digest();
  const offset = h[h.length - 1]! & 0x0f;
  const bin = ((h[offset]! & 0x7f) << 24) | (h[offset + 1]! << 16) | (h[offset + 2]! << 8) | h[offset + 3]!;
  return String(bin % 1_000_000).padStart(6, '0');
}

export function verificaTotp(secret: string, token: string, adesso = Date.now()): boolean {
  const t = token.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(t)) return false;
  const passo = Math.floor(adesso / 30_000);
  for (const delta of [0, -1, 1]) {
    const atteso = codiceTotp(secret, passo + delta);
    if (timingSafeEqual(Buffer.from(atteso), Buffer.from(t))) return true;
  }
  return false;
}

export function otpauthUrl(secret: string, email: string): string {
  const issuer = 'DenQr';
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

/* Il segreto TOTP nel DB è cifrato (AES-256-GCM) con una chiave derivata da
   AUTH_SECRET: un dump del database da solo non basta a generare i codici. */
const KEY = createHash('sha256').update(`totp:${config.AUTH_SECRET}`).digest();

export function cifraSegreto(secret: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([c.update(secret, 'utf8'), c.final()]);
  return `${iv.toString('base64url')}.${c.getAuthTag().toString('base64url')}.${enc.toString('base64url')}`;
}

export function decifraSegreto(blob: string): string {
  const [iv, tag, enc] = blob.split('.');
  const d = createDecipheriv('aes-256-gcm', KEY, Buffer.from(iv!, 'base64url'));
  d.setAuthTag(Buffer.from(tag!, 'base64url'));
  return Buffer.concat([d.update(Buffer.from(enc!, 'base64url')), d.final()]).toString('utf8');
}

/** 10 codici di recupero monouso, tipo `k7m2-p9qx`. Nel DB solo gli hash. */
export function generaCodiciRecupero(): string[] {
  const alfabeto = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 10 }, () => {
    const b = randomBytes(8);
    const s = Array.from(b, (x) => alfabeto[x % alfabeto.length]).join('');
    return `${s.slice(0, 4)}-${s.slice(4, 8)}`;
  });
}

export function hashCodiceRecupero(codice: string): string {
  return createHash('sha256').update(codice.toLowerCase().replace(/[^a-z0-9]/g, '')).digest('hex');
}
