import { config } from './config.js';

/**
 * Lookup geografico opzionale via MaxMind GeoLite2.
 * Senza `GEOIP_MMDB_PATH` i campi geografici restano null: il redirect
 * funziona comunque, semplicemente senza arricchimento di paese/città.
 */
export interface GeoResult {
  country: string | null;
  countryName: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

const EMPTY: GeoResult = {
  country: null,
  countryName: null,
  city: null,
  latitude: null,
  longitude: null,
};

let reader: { get: (ip: string) => unknown } | null | undefined;

async function getReader() {
  if (reader !== undefined) return reader;
  if (!config.GEOIP_MMDB_PATH) {
    reader = null;
    return reader;
  }
  try {
    const maxmind = await import('maxmind');
    reader = await maxmind.open(config.GEOIP_MMDB_PATH);
  } catch (error) {
    console.warn('[geoip] impossibile caricare il database GeoLite2:', (error as Error).message);
    reader = null;
  }
  return reader;
}

export async function lookupGeo(ip: string): Promise<GeoResult> {
  const db = await getReader();
  if (!db || isPrivateIp(ip)) return EMPTY;

  try {
    const record = db.get(ip) as {
      country?: { iso_code?: string; names?: { it?: string; en?: string } };
      city?: { names?: { it?: string; en?: string } };
      location?: { latitude?: number; longitude?: number };
    } | null;

    if (!record) return EMPTY;

    return {
      country: record.country?.iso_code ?? null,
      countryName: record.country?.names?.it ?? record.country?.names?.en ?? null,
      city: record.city?.names?.it ?? record.city?.names?.en ?? null,
      latitude: record.location?.latitude ?? null,
      longitude: record.location?.longitude ?? null,
    };
  } catch {
    return EMPTY;
  }
}

function isPrivateIp(ip: string): boolean {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}
