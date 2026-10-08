/**
 * QR di esempio del builder, come quello dei generatori di riferimento:
 * prima che l'utente scriva qualcosa l'anteprima mostra un codice vero che
 * apre www.denqr.com, con la "D" del marchio al centro. Appena il contenuto
 * obbligatorio è compilato, al suo posto compare il QR dell'utente.
 */
export const QR_ESEMPIO_URL = 'https://www.denqr.com';

/* "D" del marchio: cerchio lime, lettera verde scuro a tratto pieno. In SVG
   (data URI) per restare nitida a ogni dimensione e non dipendere da un file. */
const LOGO_D_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
  '<circle cx="50" cy="50" r="50" fill="#9FE870"/>' +
  '<path d="M35 27h13.5C62.5 27 72 36.2 72 50s-9.5 23-23.5 23H35z" fill="none" stroke="#163300" stroke-width="11" stroke-linejoin="round"/>' +
  '</svg>';

export const LOGO_D = `data:image/svg+xml;base64,${typeof btoa === 'function' ? btoa(LOGO_D_SVG) : Buffer.from(LOGO_D_SVG).toString('base64')}`;
