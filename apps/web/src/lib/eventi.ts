/**
 * Eventi DOM con cui le pagine della dashboard avvisano la shell.
 *
 * `QR_CAMBIATI`: un QR è stato creato, spostato nel cestino, ripristinato o
 * eliminato. La sidebar lo ascolta per ricaricare i conteggi per tipo senza
 * doverseli far passare a mano da ogni pagina.
 */
export const QR_CAMBIATI = 'denqr:qr-cambiati';

export function segnalaQrCambiati(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(QR_CAMBIATI));
}
