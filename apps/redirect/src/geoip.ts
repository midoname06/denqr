import { createWriteStream } from 'node:fs';
import { mkdir, rename, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip } from 'node:zlib';
import { config } from './config.js';

/**
 * Lookup geografico (paese, città, coordinate) dall'IP di chi scansiona.
 * Serve alle regole Smart URL per paese/città/geo-fencing e alle
 * statistiche.
 *
 * Il database è un file `.mmdb` in formato MaxMind. Due modi per averlo:
 *
 * 1. `GEOIP_MMDB_PATH` punta a un file tuo (es. GeoLite2-City di MaxMind,
 *    che richiede un account). Ha la precedenza.
 * 2. Altrimenti, se `GEOIP_AUTO_DOWNLOAD` non è `0`, all'avvio il servizio
 *    scarica **DB-IP Lite** (db-ip.com, licenza CC BY 4.0: va citato nella
 *    privacy policy) nella cartella temporanea e lo usa. Nessuna chiave,
 *    nessun account. Il download avviene in background: finché non è
 *    pronto i campi geografici restano null e il redirect funziona lo
 *    stesso, semplicemente le regole geografiche non scattano.
 *
 * Su Railway il filesystem è effimero: a ogni deploy si riscarica (~60 MB
 * compressi, una manciata di secondi). Il file esce con il mese nel nome
 * e ne esce uno nuovo ogni mese: se quello del mese corrente non c'è
 * ancora, si prova il precedente.
 */
export interface GeoResult {
  country: string | null;
  countryName: string | null;
  /** Regione/stato in inglese (DB-IP ha solo `names.en`), es. "Lombardy". */
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

const EMPTY: GeoResult = {
  country: null,
  countryName: null,
  region: null,
  city: null,
  latitude: null,
  longitude: null,
};

type Reader = { get: (ip: string) => unknown };

let reader: Reader | null | undefined;
let apertura: Promise<Reader | null> | null = null;

function urlDbIp(data: Date): string {
  const anno = data.getUTCFullYear();
  const mese = String(data.getUTCMonth() + 1).padStart(2, '0');
  return `https://download.db-ip.com/free/dbip-city-lite-${anno}-${mese}.mmdb.gz`;
}

/** Scarica e decomprime DB-IP Lite. Ritorna il percorso del file pronto. */
async function scaricaDbIp(): Promise<string> {
  const cartella = join(tmpdir(), 'denqr-geoip');
  const destinazione = join(cartella, 'dbip-city-lite.mmdb');
  await mkdir(cartella, { recursive: true });

  // Già scaricato in un avvio precedente sulla stessa macchina: riusalo.
  const esistente = await stat(destinazione).catch(() => null);
  if (esistente && esistente.size > 1_000_000) return destinazione;

  const oggi = new Date();
  const mesePrecedente = new Date(Date.UTC(oggi.getUTCFullYear(), oggi.getUTCMonth() - 1, 1));
  let risposta: Response | null = null;
  for (const url of [urlDbIp(oggi), urlDbIp(mesePrecedente)]) {
    const r = await fetch(url);
    if (r.ok && r.body) {
      risposta = r;
      console.log(`[geoip] scarico ${url}`);
      break;
    }
  }
  if (!risposta?.body) throw new Error('DB-IP Lite non disponibile per questo mese né per il precedente');

  // Scrittura su file temporaneo e rinomina atomica: se il processo muore
  // a metà non resta un .mmdb troncato che al prossimo avvio sembrerebbe valido.
  const parziale = `${destinazione}.parziale`;
  await pipeline(
    Readable.fromWeb(risposta.body as import('node:stream/web').ReadableStream),
    createGunzip(),
    createWriteStream(parziale),
  );
  await rename(parziale, destinazione);
  return destinazione;
}

async function apri(): Promise<Reader | null> {
  const maxmind = await import('maxmind');

  if (config.GEOIP_MMDB_PATH) {
    return maxmind.open(config.GEOIP_MMDB_PATH);
  }
  if (config.GEOIP_AUTO_DOWNLOAD === '0') return null;

  const percorso = await scaricaDbIp();
  const db = await maxmind.open(percorso);
  console.log('[geoip] database DB-IP Lite pronto');
  return db;
}

/**
 * Restituisce il reader se è pronto, altrimenti `null` subito — e avvia
 * l'apertura in background la prima volta. Il redirect non deve mai
 * aspettare un download di 60 MB per rispondere a una scansione.
 */
function getReader(): Reader | null {
  if (reader !== undefined) return reader;
  if (!apertura) {
    apertura = apri()
      .then((db) => {
        reader = db;
        return db;
      })
      .catch((error) => {
        console.warn('[geoip] database non disponibile:', (error as Error).message);
        reader = null;
        return null;
      });
  }
  return null;
}

/** Da chiamare all'avvio: fa partire il download senza aspettarlo. */
export function preparaGeoIp(): void {
  getReader();
}

export async function lookupGeo(ip: string): Promise<GeoResult> {
  const db = getReader();
  if (!db || isPrivateIp(ip)) return EMPTY;

  try {
    const record = db.get(ip) as {
      country?: { iso_code?: string; names?: { it?: string; en?: string } };
      subdivisions?: { names?: { it?: string; en?: string } }[];
      city?: { names?: { it?: string; en?: string } };
      location?: { latitude?: number; longitude?: number };
    } | null;

    if (!record) return EMPTY;

    return {
      country: record.country?.iso_code ?? null,
      countryName: record.country?.names?.it ?? record.country?.names?.en ?? null,
      region: record.subdivisions?.[0]?.names?.it ?? record.subdivisions?.[0]?.names?.en ?? null,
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
    ip.startsWith('::ffff:127.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}
