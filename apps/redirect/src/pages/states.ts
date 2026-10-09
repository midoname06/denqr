import { asset, escapeHtml, pageLayout } from './layout.js';

/** Icona 3D dello stato (generata con Higgsfield, in `apps/web/public/redirect/`). */
function icona(nome: string): string {
  return `<img class="icona" src="${asset(`redirect/${nome}.webp`)}" width="112" height="112" alt="" />`;
}

export function passwordPage(shortCode: string, error?: string): string {
  return pageLayout({
    title: 'Protetto da password',
    body: `
      ${icona('password')}
      <h1 class="titolo">Contenuto protetto</h1>
      <p>Inserisci la password per continuare.</p>
      <form method="POST" action="/${escapeHtml(shortCode)}">
        ${error ? `<p class="error">${escapeHtml(error)}</p>` : ''}
        <label for="password">Password</label>
        <input type="password" id="password" name="password" autofocus required />
        <button type="submit">Continua</button>
      </form>`,
  });
}

export function expiredPage(): string {
  return pageLayout({
    title: 'QR Code scaduto',
    body: `
      ${icona('scaduto')}
      <h1 class="titolo">Questo QR&nbsp;Code è scaduto</h1>
      <p>Il contenuto collegato a questo codice non è più disponibile. Contatta chi te lo ha condiviso per un link aggiornato.</p>`,
  });
}

export function notStartedPage(): string {
  return pageLayout({
    title: 'Non ancora attivo',
    body: `
      ${icona('non-attivo')}
      <h1 class="titolo">Non ancora disponibile</h1>
      <p>Questo QR&nbsp;Code non è ancora attivo. Riprova più tardi.</p>`,
  });
}

export function pausedPage(): string {
  return pageLayout({
    title: 'Temporaneamente non disponibile',
    body: `
      ${icona('pausa')}
      <h1 class="titolo">Contenuto in pausa</h1>
      <p>Chi ha creato questo QR&nbsp;Code lo ha temporaneamente disattivato.</p>`,
  });
}

export function notFoundPage(): string {
  return pageLayout({
    title: 'QR Code non trovato',
    body: `
      ${icona('non-trovato')}
      <h1 class="titolo">QR&nbsp;Code non trovato</h1>
      <p>Il codice scansionato non corrisponde a nessun QR&nbsp;Code attivo su DenQr.</p>`,
  });
}

export function scanLimitPage(): string {
  return pageLayout({
    title: 'Limite di scansioni raggiunto',
    body: `
      ${icona('limite')}
      <h1 class="titolo">Limite raggiunto</h1>
      <p>Questo QR&nbsp;Code ha raggiunto il numero massimo di scansioni previsto da chi lo ha creato.</p>`,
  });
}

/** Il file collegato al QR è stato eliminato (scadenza del piano Free). */
export function fileNonDisponibilePage(): string {
  return pageLayout({
    title: 'File non più disponibile',
    body: `
      ${icona('scaduto')}
      <h1 class="titolo">File non più disponibile</h1>
      <p>Il file collegato a questo QR&nbsp;Code è stato rimosso. Contatta chi te lo ha condiviso per una versione aggiornata.</p>`,
  });
}
