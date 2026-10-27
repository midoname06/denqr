import type { Lingua } from '../lingua.js';
import { traduttore } from '../lingua.js';
import { asset, escapeHtml, pageLayout } from './layout.js';

/** Icona 3D dello stato (generata con Higgsfield, in `apps/web/public/redirect/`). */
function icona(nome: string): string {
  return `<img class="icona" src="${asset(`redirect/${nome}.webp`)}" width="112" height="112" alt="" />`;
}

/* Ogni pagina riceve la lingua: quella del proprietario del QR, o del browser
   quando il QR non esiste. `QR&nbsp;Code` non si spezza a fine riga. */
const nbsp = (s: string) => escapeHtml(s).replace(/QR Code/g, 'QR&nbsp;Code');

export function passwordPage(shortCode: string, error?: string, l: Lingua = 'it'): string {
  const t = traduttore(l);
  return pageLayout({
    lingua: l,
    title: t('Protetto da password'),
    body: `
      ${icona('password')}
      <h1 class="titolo">${escapeHtml(t('Contenuto protetto'))}</h1>
      <p>${escapeHtml(t('Inserisci la password per continuare.'))}</p>
      <form method="POST" action="/${escapeHtml(shortCode)}">
        ${error ? `<p class="error">${escapeHtml(t(error))}</p>` : ''}
        <label for="password">${escapeHtml(t('Password'))}</label>
        <input type="password" id="password" name="password" autofocus required />
        <button type="submit">${escapeHtml(t('Continua'))}</button>
      </form>`,
  });
}

function stato(l: Lingua, nomeIcona: string, titolo: string, h1: string, testo: string): string {
  const t = traduttore(l);
  return pageLayout({
    lingua: l,
    title: t(titolo),
    body: `
      ${icona(nomeIcona)}
      <h1 class="titolo">${nbsp(t(h1))}</h1>
      <p>${nbsp(t(testo))}</p>`,
  });
}

export function expiredPage(l: Lingua = 'it'): string {
  return stato(l, 'scaduto', 'QR Code scaduto', 'Questo QR Code è scaduto', 'Il contenuto collegato a questo codice non è più disponibile. Contatta chi te lo ha condiviso per un link aggiornato.');
}

export function notStartedPage(l: Lingua = 'it'): string {
  return stato(l, 'non-attivo', 'Non ancora attivo', 'Non ancora disponibile', 'Questo QR Code non è ancora attivo. Riprova più tardi.');
}

export function pausedPage(l: Lingua = 'it'): string {
  return stato(l, 'pausa', 'Temporaneamente non disponibile', 'Contenuto in pausa', 'Chi ha creato questo QR Code lo ha temporaneamente disattivato.');
}

/** Indirizzo del sito nella lingua data: l'italiano è la radice, le altre hanno il prefisso. */
export function sitoNellaLingua(appUrl: string, l: Lingua): string {
  const base = appUrl.replace(/\/$/, '');
  return l === 'it' ? `${base}/` : `${base}/${l}`;
}

/**
 * QR eliminato (o nel cestino): lo diciamo chiaramente e dopo qualche secondo
 * portiamo su DenQr nella lingua giusta (`/`, `/en`, `/fr`…). Il pulsante
 * serve a chi non vuole aspettare; senza JavaScript basta il meta refresh.
 */
export function eliminatoPage(appUrl: string, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const dest = escapeHtml(sitoNellaLingua(appUrl, l));
  return pageLayout({
    lingua: l,
    title: t('QR Code eliminato'),
    body: `
      ${icona('non-trovato')}
      <h1 class="titolo">${nbsp(t('QR Code eliminato'))}</h1>
      <p>${nbsp(t('Questo QR Code non è più attivo'))}. ${nbsp(t('Chi lo ha creato lo ha eliminato. Tra qualche secondo ti portiamo su DenQr.'))}</p>
      <a class="vai" href="${dest}">${escapeHtml(t('Vai a DenQr'))}</a>
      <noscript><meta http-equiv="refresh" content="6;url=${dest}"></noscript>
      <script>setTimeout(function(){location.replace(${JSON.stringify(sitoNellaLingua(appUrl, l))})},6000)</script>
      <style>.vai{display:flex;align-items:center;justify-content:center;height:50px;margin-top:22px;border-radius:999px;background:var(--lime);color:var(--ink);font-weight:700;font-size:16px;text-decoration:none}.vai:focus-visible{outline:3px solid var(--ink-deep);outline-offset:2px}</style>`,
  });
}

export function notFoundPage(l: Lingua = 'it'): string {
  return stato(l, 'non-trovato', 'QR Code non trovato', 'QR Code non trovato', 'Il codice scansionato non corrisponde a nessun QR Code attivo su DenQr.');
}

export function scanLimitPage(l: Lingua = 'it'): string {
  return stato(l, 'limite', 'Limite di scansioni raggiunto', 'Limite raggiunto', 'Questo QR Code ha raggiunto il numero massimo di scansioni previsto da chi lo ha creato.');
}

/** Il file collegato al QR è stato eliminato (scadenza del piano Free). */
export function fileNonDisponibilePage(l: Lingua = 'it'): string {
  return stato(l, 'scaduto', 'File non più disponibile', 'File non più disponibile', 'Il file collegato a questo QR Code è stato rimosso. Contatta chi te lo ha condiviso per una versione aggiornata.');
}
