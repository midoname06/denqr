import QRCode from 'qrcode';
import type { ErrorCorrectionLevel } from './design.js';

const EC_MAP: Record<ErrorCorrectionLevel, 'L' | 'M' | 'Q' | 'H'> = {
  low: 'L',
  medium: 'M',
  quartile: 'Q',
  high: 'H',
};

export interface QrMatrix {
  /** `true` = modulo scuro. */
  cells: boolean[][];
  size: number;
  version: number;
}

/**
 * Codifica reale del payload in una matrice QR (ISO/IEC 18004).
 * Sostituisce il mock deterministico della FASE 1: da qui in poi i codici
 * generati sono realmente scansionabili.
 */
export function buildMatrix(
  payload: string,
  errorCorrection: ErrorCorrectionLevel = 'medium',
): QrMatrix {
  if (!payload) throw new Error('Payload vuoto: impossibile generare il QR Code');

  const qr = QRCode.create(payload, {
    errorCorrectionLevel: EC_MAP[errorCorrection],
  });

  const size = qr.modules.size;
  const data = qr.modules.data;
  const cells: boolean[][] = [];

  for (let row = 0; row < size; row++) {
    const line: boolean[] = new Array(size);
    for (let col = 0; col < size; col++) {
      line[col] = Boolean(data[row * size + col]);
    }
    cells.push(line);
  }

  return { cells, size, version: qr.version };
}

/** Vero se la cella appartiene a uno dei tre finder pattern (gli "occhi"). */
export function isEyeCell(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}
