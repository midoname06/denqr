import { prisma } from '@qrv/db';
import { storage } from '../adapters/storage.js';
import type { RequestContext } from '../lib/context.js';

/** Indirizzo pubblico di un file caricato: `…/api/v1/files/<id>`. */
const RE_URL_FILE = /\/api\/v1\/files\/([a-z0-9]{20,32})/g;
/** Campi del payload che contengono l'id di un file, non l'indirizzo. */
const CAMPI_ID = new Set(['fileId', 'logoFileId']);
const GIORNO_MS = 24 * 60 * 60 * 1000;

function raccogli(valore: unknown, ids: Set<string>, chiave?: string): void {
  if (typeof valore === 'string') {
    if (chiave && CAMPI_ID.has(chiave) && valore) ids.add(valore);
    for (const m of valore.matchAll(RE_URL_FILE)) ids.add(m[1]!);
  } else if (Array.isArray(valore)) {
    for (const v of valore) raccogli(v, ids);
  } else if (valore && typeof valore === 'object') {
    for (const [k, v] of Object.entries(valore)) raccogli(v, ids, k);
  }
}

function sostituisci(valore: unknown, mappa: Map<string, string>, chiave?: string): unknown {
  if (typeof valore === 'string') {
    if (chiave && CAMPI_ID.has(chiave) && mappa.has(valore)) return mappa.get(valore);
    return valore.replace(RE_URL_FILE, (tutto, id: string) => (mappa.has(id) ? tutto.replace(id, mappa.get(id)!) : tutto));
  }
  if (Array.isArray(valore)) return valore.map((v) => sostituisci(v, mappa));
  if (valore && typeof valore === 'object') {
    return Object.fromEntries(Object.entries(valore).map(([k, v]) => [k, sostituisci(v, mappa, k)]));
  }
  return valore;
}

/**
 * Un QR può usare file caricati da un'altra organizzazione (es. bozza del
 * builder iniziata con un account e salvata con un altro). Se quell'account
 * viene eliminato, i suoi file spariscono e il QR mostra immagini rotte.
 * Al salvataggio copiamo quei file nell'organizzazione di chi salva e
 * aggiorniamo i riferimenti: da lì in poi il QR dipende solo da lei.
 * I file della stessa organizzazione e quelli non trovati restano come sono.
 */
export async function adottaFileEsterni<T>(context: RequestContext, valore: T): Promise<T> {
  const ids = new Set<string>();
  raccogli(valore, ids);
  if (ids.size === 0) return valore;

  const esterni = await prisma.uploadedFile.findMany({
    where: { id: { in: [...ids] }, orgId: { not: context.orgId } },
  });
  if (esterni.length === 0) return valore;

  const giorni = context.entitlements.features.file_retention_days;
  const mappa = new Map<string, string>();
  for (const f of esterni) {
    try {
      const body = await storage.get(f.key);
      const salvato = await storage.put({ body, contentType: f.mimeType, originalName: f.originalName, orgId: context.orgId });
      const copia = await prisma.uploadedFile.create({
        data: {
          orgId: context.orgId,
          key: salvato.key,
          originalName: f.originalName,
          mimeType: f.mimeType,
          size: salvato.size,
          checksum: salvato.checksum,
          scanStatus: f.scanStatus,
          uploadedBy: context.userId,
          expiresAt: giorni ? new Date(Date.now() + giorni * GIORNO_MS) : null,
        },
      });
      mappa.set(f.id, copia.id);
    } catch (error) {
      // Il salvataggio del QR non deve fallire per una copia non riuscita.
      console.warn('[file esterni] copia non riuscita:', f.id, (error as Error).message);
    }
  }
  return mappa.size ? (sostituisci(valore, mappa) as T) : valore;
}
