/**
 * Cestino: un QR spostato qui resta ripristinabile per CESTINO_GIORNI
 * giorni, poi si elimina per sempre in automatico (job dell'API). Il conto
 * parte da `archivedAt`, la data in cui l'utente l'ha spostato nel cestino.
 */
export const CESTINO_GIORNI = 30;

/** Quando un QR nel cestino verrà eliminato per sempre. */
export function eliminazioneDalCestino(archiviatoIl: Date | string): Date {
  return new Date(new Date(archiviatoIl).getTime() + CESTINO_GIORNI * 24 * 60 * 60 * 1000);
}
