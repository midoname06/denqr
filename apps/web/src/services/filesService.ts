import { API_URL, ApiError, api } from '@/lib/api';

export interface FileCaricato {
  id: string;
  /** URL assoluto, pronto da mettere in un `src`. */
  url: string;
  mimeType: string;
  size: number;
}

/**
 * Carica un file all'unico endpoint di upload e restituisce l'indirizzo con
 * cui rileggerlo.
 *
 * Non passa da `api()` perché il corpo è `multipart/form-data`: quel
 * client imposta sempre `content-type: application/json` e serializza in
 * JSON, che qui romperebbe la richiesta. Il browser deve poter scrivere da
 * sé il boundary del multipart.
 */
async function caricaFile(file: File): Promise<FileCaricato> {
  const corpo = new FormData();
  corpo.append('file', file);

  const res = await fetch(new URL('api/v1/files', `${API_URL}/`).toString(), {
    method: 'POST',
    credentials: 'include',
    body: corpo,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as
      | { error?: { code: string; message: string } }
      | null;
    throw new ApiError(
      payload?.error?.code ?? 'NETWORK_ERROR',
      payload?.error?.message ?? 'Caricamento non riuscito.',
      res.status,
    );
  }

  const { file: salvato } = (await res.json()) as { file: Omit<FileCaricato, 'url'> & { url: string } };
  return { ...salvato, url: new URL(salvato.url.replace(/^\//, ''), `${API_URL}/`).toString() };
}

/** Foto della vCard: stesso endpoint, nome che riflette l'uso reale. */
export const uploadImmagine = caricaFile;

/** Documento del QR "File" (PDF, immagine, Word, Excel…): stesso endpoint. */
export const uploadDocumento = caricaFile;

/* ------------------------------------------------------------ I miei file -- */

export interface QuotaFile {
  limit: number | null;
  used: number;
  remaining: number | null;
  exceeded: boolean;
}

export interface MioFile {
  id: string;
  nome: string;
  mimeType: string;
  size: number;
  createdAt: string;
  /** Data in cui il file viene eliminato (piano Free); `null` = resta per sempre. */
  expiresAt: string | null;
  /** URL assoluto del file. */
  url: string;
  /** QR (non nel cestino) la cui destinazione usa questo file. */
  usatoDa: { id: string; name: string }[];
}

export async function listMieiFile(): Promise<{ file: MioFile[]; quota: { file: QuotaFile; spazio: QuotaFile } }> {
  const r = await api<{ file: MioFile[]; quota: { file: QuotaFile; spazio: QuotaFile } }>('/api/v1/files');
  return { ...r, file: r.file.map((f) => ({ ...f, url: new URL(f.url.replace(/^\//, ''), `${API_URL}/`).toString() })) };
}

export function eliminaFile(id: string): Promise<void> {
  return api(`/api/v1/files/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
