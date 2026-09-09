import { buildMatrix, encodeQrContent } from '@qrv/core';
import { REDIRECT_URL } from '@/lib/api';
import type { QrCodeRecord } from '@/types/qr';

/**
 * Ricostruisce il contenuto reale codificato in un QR salvato, a partire dai
 * campi restituiti dall'API (`backendType`, `payload`, `shortCode`). Usa lo
 * stesso encoder del server: l'anteprima nella dashboard è quindi identica
 * al codice realmente stampato, non un placeholder.
 */
export function buildQrPreview(record: QrCodeRecord): { matrix: boolean[][] } | null {
  if (!record.backendType) return null;
  try {
    const content = encodeQrContent({
      typeId: record.backendType,
      mode: record.mode,
      payload: record.payload ?? {},
      shortCode: record.shortCode ?? undefined,
      redirectBaseUrl: REDIRECT_URL,
    });
    return { matrix: buildMatrix(content, 'medium').cells };
  } catch {
    return null;
  }
}
