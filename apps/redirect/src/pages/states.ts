import { escapeHtml, pageLayout } from './layout.js';

export function passwordPage(shortCode: string, error?: string): string {
  return pageLayout({
    title: 'Protetto da password',
    body: `
      <div class="icon" style="background:#EAEEFF">🔒</div>
      <h1>Questo contenuto è protetto</h1>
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
      <div class="icon" style="background:#FFECEC">⏱️</div>
      <h1>Questo QR Code è scaduto</h1>
      <p>Il contenuto collegato a questo codice non è più disponibile. Contatta chi te lo ha condiviso per un link aggiornato.</p>`,
  });
}

export function notStartedPage(): string {
  return pageLayout({
    title: 'Non ancora attivo',
    body: `
      <div class="icon" style="background:#FFF6E0">🕒</div>
      <h1>Non ancora disponibile</h1>
      <p>Questo QR Code non è ancora attivo. Riprova più tardi.</p>`,
  });
}

export function pausedPage(): string {
  return pageLayout({
    title: 'Temporaneamente non disponibile',
    body: `
      <div class="icon" style="background:#EAEEFF">⏸️</div>
      <h1>Contenuto in pausa</h1>
      <p>Chi ha creato questo QR Code lo ha temporaneamente disattivato.</p>`,
  });
}

export function notFoundPage(): string {
  return pageLayout({
    title: 'QR Code non trovato',
    body: `
      <div class="icon" style="background:#FFECEC">❓</div>
      <h1>QR Code non trovato</h1>
      <p>Il codice scansionato non corrisponde a nessun QR Code attivo su DenQr.</p>`,
  });
}

export function scanLimitPage(): string {
  return pageLayout({
    title: 'Limite di scansioni raggiunto',
    body: `
      <div class="icon" style="background:#FFECEC">🚫</div>
      <h1>Limite raggiunto</h1>
      <p>Questo QR Code ha raggiunto il numero massimo di scansioni previsto da chi lo ha creato.</p>`,
  });
}
