import { escapeHtml } from './layout.js';

/** Durata della pagina prima del salto alla destinazione. */
const ATTESA_MS = 2000;

/** Marchio DenQr: stesso disegno di `apps/web/src/components/site/Logo.tsx`. */
const MARCHIO_SVG = `<svg viewBox="0 0 32 32" width="64" height="64" fill="#FDB312" aria-hidden="true">
<path d="M2 2h11v11H2V2zm2.5 2.5v6h6v-6h-6z"/><rect x="6" y="6" width="3" height="3"/>
<path d="M19 2h11v11H19V2zm2.5 2.5v6h6v-6h-6z"/><rect x="23" y="6" width="3" height="3"/>
<path d="M2 19h11v11H2V19zm2.5 2.5v6h6v-6h-6z"/><rect x="6" y="23" width="3" height="3"/>
<rect x="16" y="16" width="3" height="3"/><rect x="21" y="16" width="3" height="3"/><rect x="27" y="16" width="3" height="3"/>
<rect x="16" y="21" width="3" height="3"/><rect x="24" y="21" width="3" height="3"/>
<rect x="19" y="24" width="3" height="3"/><rect x="27" y="24" width="3" height="3"/>
<rect x="16" y="27" width="3" height="3"/><rect x="23" y="27" width="3" height="3"/>
</svg>`;

/**
 * Pagina di passaggio con il marchio DenQr, per i QR dinamici del piano Free.
 *
 * Due secondi di logo prima della destinazione: è il "prezzo" del piano
 * gratuito e insieme un canale di scoperta (chi scansiona vede chi ha fatto
 * il codice). I piani a pagamento saltano dritti alla destinazione.
 *
 * Il salto avviene in tre modi, dal più al meno affidabile: JavaScript,
 * `meta refresh` se JS è spento, e un link cliccabile se anche quello
 * fallisce. Nessuno resta mai bloccato su questa pagina.
 */
export function brandingPage(destinazione: string, appUrl: string): string {
  const url = escapeHtml(destinazione);
  // Dentro <script> l'HTML non protegge: un "</script>" nell'URL chiuderebbe
  // il blocco. Il "<" diventa \u003c, che per JS è lo stesso carattere.
  const urlJs = JSON.stringify(destinazione).replace(/</g, '\\u003c');
  const secondi = Math.round(ATTESA_MS / 1000);
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<meta http-equiv="refresh" content="${secondi};url=${url}" />
<title>Reindirizzamento… — DenQr</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 28px;
    background: #fff; color: #0C1B29; padding: 32px 24px; text-align: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  .sopra { font-size: 13px; color: #64748B; margin: 0; letter-spacing: .01em; }
  .marchio {
    display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit;
    animation: entra .5s ease-out both;
  }
  .marchio svg { width: 64px; height: 64px; flex: none; }
  .marchio span { font-size: 52px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
  .marchio b { color: #FDB312; font-weight: 800; }
  .stato { font-size: 13px; color: #64748B; margin: 0; display: flex; align-items: center; gap: 8px; }
  .punti { display: inline-flex; gap: 4px; }
  .punti i { width: 6px; height: 6px; border-radius: 999px; background: #FDB312; animation: pulsa 1s infinite ease-in-out; }
  .punti i:nth-child(2) { animation-delay: .15s; }
  .punti i:nth-child(3) { animation-delay: .3s; }
  .vai { font-size: 12.5px; color: #64748B; margin: 0; }
  .vai a { color: #0C1B29; font-weight: 600; word-break: break-all; }
  @keyframes pulsa { 0%, 80%, 100% { opacity: .25; transform: scale(.8); } 40% { opacity: 1; transform: scale(1); } }
  @keyframes entra { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @media (max-width: 480px) { .marchio span { font-size: 40px; } .marchio svg { width: 50px; height: 50px; } }
  @media (prefers-reduced-motion: reduce) { .marchio, .punti i { animation: none; } }
</style>
</head>
<body>
  <p class="sopra">QR Code offerto da</p>
  <a class="marchio" href="${escapeHtml(appUrl)}" rel="noopener">${MARCHIO_SVG}<span>Den<b>Qr</b></span></a>
  <p class="stato">Reindirizzamento <span class="punti"><i></i><i></i><i></i></span></p>
  <p class="vai">Se non succede nulla, <a href="${url}" rel="noopener">continua qui</a>.</p>
  <script>setTimeout(function(){ location.replace(${urlJs}); }, ${ATTESA_MS});</script>
</body>
</html>`;
}
