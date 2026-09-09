import type { z } from 'zod';

export type QrCategory = 'base' | 'social' | 'business' | 'media';

/** Contesto passato al resolver di destinazione dei QR dinamici. */
export interface ResolveContext {
  /** URL base delle pagine pubbliche ospitate (es. https://app.denqr.it). */
  appUrl: string;
  /** Codice breve del QR, per costruire l'URL della pagina ospitata. */
  shortCode: string;
}

/**
 * Un tipo di QR Code è un plugin: schema dei dati, codifica statica e
 * risoluzione della destinazione dinamica. Aggiungere un tipo significa
 * aggiungere un file qui — API, dashboard e builder si adattano da soli.
 */
export interface QrTypePlugin<TData = unknown> {
  id: string;
  /** Segmento URL del builder pubblico: /genera/<slug>. */
  slug: string;
  name: string;
  category: QrCategory;
  supportsStatic: boolean;
  supportsDynamic: boolean;
  /** Schema Zod del payload salvato in `qr_destinations.payload`. */
  schema: z.ZodType<TData>;
  /**
   * Contenuto codificato dentro il QR statico. Per i tipi che esistono solo
   * in versione dinamica restituisce null.
   */
  encodeStatic: ((data: TData) => string) | null;
  /**
   * Destinazione del redirect dinamico. Se restituisce null, il redirect
   * serve la pagina pubblica ospitata da noi (vCard, file, link in bio…).
   */
  resolveDestination: ((data: TData, ctx: ResolveContext) => string | null) | null;
  /** Il dinamico serve una pagina generata dalla piattaforma. */
  hostedPage: boolean;
}

export type AnyQrTypePlugin = QrTypePlugin<any>;
