/**
 * Client HTTP verso `apps/api`.
 *
 * Un solo punto di contatto con il backend: invia sempre il cookie di
 * sessione (`credentials: 'include'`), interpreta il formato d'errore
 * uniforme dell'API (`{ error: { code, message, details } }`) e lo rilancia
 * come `ApiError`, tipizzato sul codice — così i chiamanti possono reagire
 * a `QUOTA_EXCEEDED`, `UNAUTHENTICATED` ecc. senza fare string-matching sul
 * messaggio.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
export const REDIRECT_URL = process.env.NEXT_PUBLIC_REDIRECT_URL ?? 'http://localhost:4001';

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Il corpo grezzo della risposta va restituito così com'è (es. export file). */
  raw?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: ApiOptions['query']): string {
  const url = new URL(path.replace(/^\//, ''), `${API_URL}/`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

/** Chiamata JSON generica. Lancia `ApiError` su risposta non-2xx. */
export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const res = await fetch(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    credentials: 'include',
    signal: options.signal,
    headers: options.body ? { 'content-type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 204) return undefined as T;

  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!res.ok) {
    if (isJson) {
      const payload = (await res.json().catch(() => null)) as
        | { error?: { code: string; message: string; details?: unknown } }
        | null;
      if (payload?.error) {
        throw new ApiError(payload.error.code, payload.error.message, res.status, payload.error.details);
      }
    }
    throw new ApiError('NETWORK_ERROR', `Richiesta non riuscita (${res.status})`, res.status);
  }

  if (!isJson) return undefined as T;
  return (await res.json()) as T;
}

/** Scarica un file binario dall'API (export QR, fatture…) come Blob. */
export async function apiBlob(
  path: string,
  options: Omit<ApiOptions, 'raw'> = {},
): Promise<{ blob: Blob; fileName: string | null }> {
  const res = await fetch(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined,
    headers: options.body ? { 'content-type': 'application/json' } : undefined,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as
      | { error?: { code: string; message: string } }
      | null;
    throw new ApiError(
      payload?.error?.code ?? 'NETWORK_ERROR',
      payload?.error?.message ?? `Richiesta non riuscita (${res.status})`,
      res.status,
    );
  }

  const disposition = res.headers.get('content-disposition') ?? '';
  const match = /filename="([^"]+)"/.exec(disposition);

  return { blob: await res.blob(), fileName: match?.[1] ?? null };
}

/** Avvia il download di un Blob nel browser, senza aprire una nuova scheda. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Messaggi in italiano per i codici d'errore più comuni dell'API. */
export function friendlyError(error: unknown, fallback = 'Si è verificato un errore. Riprova.'): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'UNAUTHENTICATED':
        return 'Devi effettuare l’accesso per continuare.';
      case 'EMAIL_NOT_VERIFIED':
        return 'Conferma il tuo indirizzo email per continuare.';
      case 'INVALID_CREDENTIALS':
        return 'Email o password non corretti.';
      case 'EMAIL_TAKEN':
        return 'Esiste già un account con questa email.';
      case 'QUOTA_EXCEEDED':
        return error.message;
      case 'FEATURE_NOT_AVAILABLE':
        return error.message;
      case 'RATE_LIMITED':
        return 'Troppe richieste: riprova fra qualche istante.';
      case 'MAINTENANCE':
        return error.message || 'Il sito è in manutenzione: riprova tra poco.';
      default:
        return error.message || fallback;
    }
  }
  return fallback;
}
