import { API_URL, ApiError, api } from '@/lib/api';
import type { MenuTranslation } from '@qrv/core';

/** Strumenti del menu digitale: lettura AI, traduzioni, foto stock (`/api/v1/menu`). */

export interface StrumentiMenu {
  ai: boolean;
  stock: boolean;
  lingue: Record<string, string>;
}

export function strumentiMenu(): Promise<StrumentiMenu> {
  return api<StrumentiMenu>('/api/v1/menu/strumenti');
}

export interface MenuLetto {
  venue: string;
  description: string;
  currency: string;
  sections: { name: string; note: string; items: { name: string; price: string; description: string; tags: string[] }[] }[];
}

/** Foto o PDF del menu cartaceo → sezioni e piatti (multipart, quindi niente `api()`). */
export async function scansionaMenu(file: File): Promise<MenuLetto> {
  const corpo = new FormData();
  corpo.append('file', file);
  const res = await fetch(new URL('api/v1/menu/scan', `${API_URL}/`).toString(), {
    method: 'POST',
    credentials: 'include',
    body: corpo,
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: { code: string; message: string } } | null;
    throw new ApiError(payload?.error?.code ?? 'NETWORK_ERROR', payload?.error?.message ?? 'Lettura non riuscita.', res.status);
  }
  return (await res.json()) as MenuLetto;
}

export interface TestiMenu {
  description: string;
  heroTitle?: string;
  heroSubtitle?: string;
  sections: Record<string, { name: string; note: string }>;
  items: Record<string, { name: string; description: string }>;
}

export async function traduciMenu(testi: TestiMenu, lingue: string[]): Promise<Record<string, MenuTranslation>> {
  const r = await api<{ traduzioni: Record<string, MenuTranslation> }>('/api/v1/menu/traduci', { method: 'POST', body: { testi, lingue } });
  return r.traduzioni;
}

export interface FotoStock {
  id: string;
  alt: string;
  anteprima: string;
  url: string;
  autore: string;
  autoreUrl: string;
  download: string;
}

export async function cercaFotoStock(q: string): Promise<FotoStock[]> {
  const r = await api<{ foto: FotoStock[] }>('/api/v1/menu/stock', { query: { q } });
  return r.foto;
}

/** Unsplash chiede di segnalare l'uso di una foto: non blocca nulla se fallisce. */
export function segnalaFotoStock(download: string): void {
  void api('/api/v1/menu/stock/scelta', { method: 'POST', body: { download } }).catch(() => undefined);
}
