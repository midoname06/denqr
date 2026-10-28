/* Tipi condivisi tra componenti, mock e services. */

export type PatternStyle =
  | 'square'
  | 'dots'
  | 'rounded'
  | 'classy'
  | 'bars'
  | 'stars'
  | 'pixel'
  | 'maze'
  | 'floral'
  | 'diamond';
export type EyeStyle =
  | 'square'
  | 'rounded'
  | 'circle'
  | 'leaf'
  | 'square-dot'
  | 'rounded-dot'
  | 'rounded-lg'
  | 'rounded-lg-dot'
  | 'rounded-lg-square'
  | 'circle-square'
  | 'leaf-mirror'
  | 'leaf-dot'
  | 'drop'
  | 'star'
  | 'dotted';
export type FrameStyle =
  | 'none'
  | 'scan'
  | 'bottom'
  | 'badge'
  | 'top'
  | 'bottom-arrow'
  | 'outline'
  | 'outline-bottom'
  | 'card'
  | 'ribbon'
  | 'circle'
  | 'circle-solid'
  | 'circle-ring'
  | 'circle-dotted'
  | 'card-top'
  | 'blob';

export type FrameFont =
  | 'Inter'
  | 'Arial'
  | 'Arial Black'
  | 'Courier New'
  | 'Georgia'
  | 'Impact'
  | 'Tahoma'
  | 'Times New Roman'
  | 'Verdana';

export interface QrDesign {
  /** Colore dei moduli. */
  foreground: string;
  background: string;
  /** Secondo colore per il gradiente (null = tinta unita). */
  gradient: string | null;
  gradientDirection: 'linear' | 'radial';
  pattern: PatternStyle;
  eyeStyle: EyeStyle;
  /** Colore degli occhi; null = eredita `foreground`. */
  eyeColor: string | null;
  logo: string | null;
  frame: FrameStyle;
  frameText: string;
  frameColor: string;
  /** Secondo colore della cornice; null = tinta unita. */
  frameGradient: string | null;
  /** Colore dell'etichetta per le cornici che la disegnano a parte. */
  frameSecondary: string | null;
  /** Famiglia di caratteri del testo nella cornice. */
  frameFont: FrameFont;
  /** Colore della scritta della cornice; null = automatico. */
  frameTextColor: string | null;
  /** Grandezza della scritta della cornice, 1 = normale (0.7 – 1.3). */
  frameTextSize: number;
  /** Correzione d'errore, come nel pannello "Correzione errori". */
  errorCorrection: 'low' | 'medium' | 'high';
}

export const DEFAULT_DESIGN: QrDesign = {
  foreground: '#0C1B29',
  background: '#FFFFFF',
  gradient: null,
  gradientDirection: 'linear',
  pattern: 'square',
  eyeStyle: 'square',
  eyeColor: null,
  logo: null,
  frame: 'none',
  frameText: 'SCANSIONA QUI',
  frameColor: '#0C1B29',
  frameGradient: null,
  frameSecondary: null,
  frameFont: 'Inter',
  frameTextColor: null,
  frameTextSize: 1,
  errorCorrection: 'medium',
};

export type QrStatus = 'active' | 'paused' | 'expired';

export interface QrCodeRecord {
  id: string;
  name: string;
  typeId: string;
  mode: 'static' | 'dynamic';
  status: QrStatus;
  target: string;
  shortUrl: string;
  /** DenQr Page: nome e link `denqr.com/p/<nome>`, se scelto. */
  pageSlug?: string | null;
  pageUrl?: string | null;
  scans: number;
  uniqueScans: number;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  design: QrDesign;
  /**
   * Presenti solo quando il record arriva dall'API reale (`qrCodesService`):
   * bastano a ricostruire un'anteprima accurata con `@qrv/core`, senza dover
   * rifare una chiamata di rete solo per un'anteprima.
   */
  backendType?: string;
  payload?: unknown;
  /** Regole Smart URL della destinazione attiva (vuoto = link semplice). */
  rules?: unknown[] | null;
  shortCode?: string | null;
  /** Protezione con password attiva (l'hash resta sul server). */
  hasPassword?: boolean;
  /** Scadenza impostata dall'utente (ISO), o null. */
  expiresAt?: string | null;
  /** Piano Free: data (ISO) in cui il QR dinamico smette di funzionare, o null. */
  planExpiresAt?: string | null;
  /** Nel cestino da questa data; si elimina per sempre dopo 30 giorni. */
  archivedAt?: string | null;
}
