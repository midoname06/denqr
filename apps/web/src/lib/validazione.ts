/**
 * Controllo del formato dei campi del builder (link ed email).
 *
 * Un campo vuoto qui è sempre valido: se è obbligatorio ci pensa il controllo
 * "campo obbligatorio". Questo risponde solo alla domanda "quello che c'è
 * scritto ha la forma giusta?".
 */

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Link web completo: `http(s)://` + dominio con almeno un punto, senza spazi. */
export function linkValido(valore: string): boolean {
  const v = valore.trim();
  if (!v || /\s/.test(v)) return false;
  if (!/^https?:\/\//i.test(v)) return false;
  try {
    const { hostname } = new URL(v);
    return hostname === 'localhost' || /^[^.\s]+(\.[^.\s]+)+$/.test(hostname);
  } catch {
    return false;
  }
}

/**
 * Aggiunge `https://` a un indirizzo scritto senza (es. `www.esempio.it`),
 * come lo scrive quasi chiunque. Tocca solo valori che sembrano un dominio:
 * niente spazi, almeno un punto e nessuno schema già presente.
 */
export function normalizzaLink(valore: string): string {
  const v = valore.trim();
  if (!v || /\s/.test(v) || /^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  const senzaBarre = v.replace(/^\/\//, '');
  return /^[^/.]+\.[^/]+/.test(senzaBarre) ? `https://${senzaBarre}` : v;
}

export function emailValida(valore: string): boolean {
  return EMAIL.test(valore.trim());
}

/**
 * Messaggio d'errore per un valore del tipo di campo dato, o `undefined` se
 * va bene (o se il campo è vuoto, o di un tipo che non controlliamo).
 */
export function erroreFormato(kind: string, valore: unknown): string | undefined {
  if (typeof valore !== 'string' || valore.trim() === '') return undefined;
  if (kind === 'url' && !linkValido(normalizzaLink(valore))) {
    return 'Inserisci un link valido, che inizi con https:// (es. https://www.esempio.it)';
  }
  if (kind === 'email' && !emailValida(valore)) {
    return 'Inserisci un’email valida (es. nome@esempio.it)';
  }
  return undefined;
}
