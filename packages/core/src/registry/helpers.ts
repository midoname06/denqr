/** Utility di codifica condivise fra i plugin. */

/** Escape per i formati MECARD/WIFI, dove `\ ; , :` vanno protetti. */
export function escapeMecard(value: string): string {
  return value.replace(/([\;,:"])/g, '\\$1');
}

/** Escape per i campi vCard / iCalendar. */
export function escapeVcard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Numero in formato E.164 senza separatori: richiesto da wa.me e tel:. */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const plus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return plus ? `+${digits}` : digits;
}

/** Aggiunge https:// quando l'utente scrive solo il dominio. */
export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Righe iCalendar/vCard piegate a 75 ottetti come da specifica. */
export function foldLines(lines: string[]): string {
  return lines
    .map((line) => {
      if (line.length <= 75) return line;
      const chunks: string[] = [line.slice(0, 75)];
      let rest = line.slice(75);
      while (rest.length > 74) {
        chunks.push(` ${rest.slice(0, 74)}`);
        rest = rest.slice(74);
      }
      if (rest) chunks.push(` ${rest}`);
      return chunks.join('\r\n');
    })
    .join('\r\n');
}

/** Data in formato iCalendar UTC: 20261012T100000Z */
export function toICalDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return `${date.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
}

/** URL della pagina pubblica ospitata per un QR dinamico. */
export function hostedUrl(appUrl: string, shortCode: string): string {
  return `${appUrl.replace(/\/$/, '')}/q/${shortCode}`;
}
