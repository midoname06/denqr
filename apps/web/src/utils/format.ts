/** Formattatori condivisi — locale it-IT come nei mockup (24.532 → "24,532"). */

/** I mockup usano la virgola come separatore delle migliaia. */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDelta(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Dimensione di un file in unità leggibili (1536 → "1.5 KB"). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const unita = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(unita.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const valore = bytes / 1024 ** i;
  return `${i === 0 ? valore.toFixed(0) : valore.toFixed(valore < 10 ? 1 : 0)} ${unita[i]}`;
}
